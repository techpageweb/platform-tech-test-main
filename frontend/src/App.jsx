import React, { useState } from 'react';
import DropZone from './components/DropZone';

// Must match backend allowlist
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'text/plain',
];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

// Validate all fields and return an errors object (empty = valid)
const validateFields = (formData, file) => {
  const errors = {};
  if (!formData.name.trim()) {
    errors.name = 'Name is required';
  } else if (formData.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters';
  } else if (formData.name.length > 100) {
    errors.name = 'Name must be 100 characters or fewer';
  }
  if (!formData.message.trim()) {
    errors.message = 'Message is required';
  } else if (formData.message.trim().length < 5) {
    errors.message = 'Message must be at least 5 characters';
  } else if (formData.message.length > 500) {
    errors.message = 'Message must be 500 characters or fewer';
  }
  if (file) {
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      errors.file = 'File type not allowed. Accepted: images, PDF, plain text.';
    } else if (file.size > MAX_FILE_SIZE_BYTES) {
      errors.file = 'File must be 5MB or smaller';
    }
  }
  return errors;
};

const App = () => {
  // Form field values, selected file, submission response, error message, and loading state
  const [formData, setFormData] = useState({ name: '', message: '' });
  const [file, setFile] = useState(null);
  const [response, setResponse] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Keep formData in sync with whichever input changed, and clear its field error
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // Validate a single field on blur so the user gets feedback as they tab through the form
  const handleBlur = (e) => {
    const errs = validateFields(formData, file);
    if (errs[e.target.name]) {
      setFieldErrors((prev) => ({ ...prev, [e.target.name]: errs[e.target.name] }));
    }
  };

  const handleFileSelect = (selected) => {
    setFile(selected);
    // Validate the file immediately so the user knows before hitting submit
    const errs = validateFields(formData, selected);
    setFieldErrors((prev) => ({ ...prev, file: errs.file }));
  };

  // POST form data and file to the backend as multipart/form-data.
  // Content-Type is intentionally omitted — the browser sets it automatically
  // with the correct multipart boundary when using FormData.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setResponse(null);

    // Run full client-side validation before sending anything to the server
    const errs = validateFields(formData, file);
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      return;
    }

    setIsLoading(true);
    try {
      const body = new FormData();
      body.append('name', formData.name);
      body.append('message', formData.message);
      if (file) body.append('file', file);

      const res = await fetch('/api/submit', { method: 'POST', body });

      if (!res.ok) {
        const errData = await res.json();
        if (errData.errors) {
          // Map express-validator's array format ({ path, msg }) to our errors object
          const serverErrors = {};
          errData.errors.forEach(({ path: field, msg }) => { serverErrors[field] = msg; });
          setFieldErrors(serverErrors);
        } else {
          setError(errData.error || 'Submission failed');
        }
        return;
      }

      const data = await res.json();
      setResponse(data);
    } catch (err) {
      setError(err.message);
    } finally {
      // Always clear the loading state, whether the request succeeded or failed
      setIsLoading(false);
    }
  };

  return (
    // Full-height centred layout
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">

      {/* Card fades in on mount via custom animate-fade-in keyframe */}
      <div className="animate-fade-in bg-white rounded-2xl shadow-md w-full max-w-md p-8">
        <h1 className="text-2xl font-semibold text-gray-800 mb-6">Form Submission</h1>

        {/* noValidate disables browser-native validation so we control the UX ourselves */}
        <form onSubmit={handleSubmit} noValidate aria-label="Submission form" className="space-y-5">

          <div className="flex flex-col gap-1">
            <label htmlFor="name" className="text-sm font-medium text-gray-600">Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-required="true"
              aria-invalid={!!fieldErrors.name}
              // Link input to its own error message for screen readers
              aria-describedby={fieldErrors.name ? 'name-error' : undefined}
              className={`border rounded-lg px-3 py-2 text-sm transition-shadow duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-400 ${fieldErrors.name ? 'border-red-400' : 'border-gray-300'}`}
              placeholder="Your name"
            />
            {fieldErrors.name && (
              <p id="name-error" role="alert" className="text-xs text-red-600">{fieldErrors.name}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="message" className="text-sm font-medium text-gray-600">Message</label>
            <input
              type="text"
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-required="true"
              aria-invalid={!!fieldErrors.message}
              aria-describedby={fieldErrors.message ? 'message-error' : undefined}
              className={`border rounded-lg px-3 py-2 text-sm transition-shadow duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-400 ${fieldErrors.message ? 'border-red-400' : 'border-gray-300'}`}
              placeholder="Your message"
            />
            {fieldErrors.message && (
              <p id="message-error" role="alert" className="text-xs text-red-600">{fieldErrors.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-gray-600">File</span>
            <DropZone
              file={file}
              onFileSelect={handleFileSelect}
              accept={ALLOWED_MIME_TYPES.join(',')}
              hasError={!!fieldErrors.file}
            />
            {fieldErrors.file && (
              <p id="file-error" role="alert" className="text-xs text-red-600">{fieldErrors.file}</p>
            )}
          </div>

          {/* aria-busy signals to assistive technology that the action is in progress */}
          <button
            type="submit"
            disabled={isLoading}
            aria-busy={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium py-2 rounded-lg transition-all duration-150 cursor-pointer"
          >
            {/* Spinner is decorative — hidden from screen readers via aria-hidden */}
            {isLoading && (
              <svg
                className="animate-spin h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
            )}
            {isLoading ? 'Submitting…' : 'Submit'}
          </button>
        </form>

        {/* General network/server error — distinct from per-field errors above */}
        {error && (
          <p
            id="form-error"
            role="alert"
            className="animate-slide-up mt-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
          >
            {error}
          </p>
        )}

        {/* aria-live="polite" announces the response once the user is idle */}
        {response && (
          <div className="animate-slide-up mt-6" aria-live="polite" aria-label="Server response">
            <h2 className="text-sm font-medium text-gray-600 mb-2">Response</h2>
            <pre className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs text-gray-700 overflow-x-auto">
              {JSON.stringify(response, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
