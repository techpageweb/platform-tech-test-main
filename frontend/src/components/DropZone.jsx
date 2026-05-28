import React, { useRef, useState } from 'react';
import PropTypes from 'prop-types';

// Accepts a single file via click-to-browse or drag and drop.
const DropZone = ({
  file,
  onFileSelect,
  accept,
  hasError,
}) => {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) onFileSelect(dropped);
  };

  const handleChange = (e) => {
    const selected = e.target.files[0];
    if (selected) onFileSelect(selected);
  };

  // Border and background colour depends on drag state, error state, and whether a file is selected
  const stateClasses = (() => {
    if (hasError) return 'border-red-400 bg-red-50 text-red-600';
    if (isDragging) return 'border-blue-400 bg-blue-50 text-blue-600';
    if (file) return 'border-green-400 bg-green-50 text-green-700';
    return 'border-gray-300 bg-gray-50 text-gray-500 hover:border-gray-400 hover:bg-gray-100';
  })();

  const ariaLabel = file
    ? `Selected file: ${file.name}. Press Enter to change.`
    : 'Click or drag and drop a file to upload';

  return (
    <div
      onClick={() => inputRef.current.click()}
      onDragOver={handleDragOver}
      onDragEnter={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      // Keyboard support so the drop zone is reachable without a mouse
      onKeyDown={(e) => e.key === 'Enter' && inputRef.current.click()}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-describedby="file-error"
      className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-sm cursor-pointer select-none transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${stateClasses}`}
    >
      {/* Hidden input — click is forwarded from the visible div */}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* Upload icon */}
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16v2a2 2 0 002 2h14a2 2 0 002-2v-2M12 4v12m-4-4l4-4 4 4" />
      </svg>

      {file ? (
        <span className="font-medium truncate max-w-full px-2">{file.name}</span>
      ) : (
        <span>{isDragging ? 'Drop to upload' : 'Drop a file here or click to browse'}</span>
      )}
    </div>
  );
};

DropZone.propTypes = {
  file: PropTypes.instanceOf(File),
  onFileSelect: PropTypes.func.isRequired,
  accept: PropTypes.string,
  hasError: PropTypes.bool,
};

DropZone.defaultProps = {
  file: null,
  accept: undefined,
  hasError: false,
};

export default DropZone;
