import React, { useState } from 'react';
import DropZone from './components/DropZone';

const App = () => {
  // Form field values, selected file, submission response, error message, and loading state
  const [formData, setFormData] = useState({ name: '', message: '' });
  const [file, setFile] = useState(null);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Keep formData in sync with whichever input changed
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // POST form data and file to the backend as multipart/form-data.
  // Content-Type is intentionally omitted — the browser sets it automatically
  // with the correct multipart boundary when using FormData.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setResponse(null);
    setIsLoading(true);
    try {
      const body = new FormData();
      body.append('name', formData.name);
      body.append('message', formData.message);
      if (file) body.append('file', file);

      const res = await fetch('/api/submit', { method: 'POST', body });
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
              aria-required="true"
              // Link input to the error message so screen readers announce it on focus
              aria-describedby={error ? 'form-error' : undefined}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm transition-shadow duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-400"
              placeholder="Your name"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="message" className="text-sm font-medium text-gray-600">Message</label>
            <input
              type="text"
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              aria-required="true"
              aria-describedby={error ? 'form-error' : undefined}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm transition-shadow duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-400"
              placeholder="Your message"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-gray-600">File</span>
            <DropZone file={file} onFileSelect={setFile} />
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

        {/* role="alert" causes screen readers to announce the error immediately */}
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
