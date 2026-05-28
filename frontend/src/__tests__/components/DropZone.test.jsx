// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import {
  describe, expect, it, vi,
} from 'vitest';
import DropZone from '../../components/DropZone.jsx';

const mockFile = (name = 'test.txt', type = 'text/plain') => new File(['content'], name, { type });

describe('DropZone', () => {
  describe('rendering', () => {
    it('shows placeholder text when no file is selected', () => {
      render(<DropZone onFileSelect={vi.fn()} />);
      expect(screen.getByText('Drop a file here or click to browse')).toBeInTheDocument();
    });

    it('shows the filename when a file is provided', () => {
      render(<DropZone file={mockFile('photo.jpg')} onFileSelect={vi.fn()} />);
      expect(screen.getByText('photo.jpg')).toBeInTheDocument();
    });
  });

  describe('styling states', () => {
    it('applies error styling when hasError is true', () => {
      render(<DropZone onFileSelect={vi.fn()} hasError />);
      expect(screen.getByRole('button').className).toContain('border-red-400');
    });

    it('applies success styling when a file is selected', () => {
      render(<DropZone file={mockFile()} onFileSelect={vi.fn()} />);
      expect(screen.getByRole('button').className).toContain('border-green-400');
    });

    it('applies drag styling and changes text on dragover', () => {
      render(<DropZone onFileSelect={vi.fn()} />);
      const dropZone = screen.getByRole('button');

      fireEvent.dragOver(dropZone);

      expect(screen.getByText('Drop to upload')).toBeInTheDocument();
      expect(dropZone.className).toContain('border-blue-400');
    });

    it('restores default styling on dragleave', () => {
      render(<DropZone onFileSelect={vi.fn()} />);
      const dropZone = screen.getByRole('button');

      fireEvent.dragOver(dropZone);
      fireEvent.dragLeave(dropZone);

      expect(screen.getByText('Drop a file here or click to browse')).toBeInTheDocument();
    });
  });

  describe('file selection', () => {
    it('calls onFileSelect when a file is dropped', () => {
      const onFileSelect = vi.fn();
      render(<DropZone onFileSelect={onFileSelect} />);
      const file = mockFile('dropped.pdf', 'application/pdf');

      fireEvent.drop(screen.getByRole('button'), {
        dataTransfer: { files: [file] },
      });

      expect(onFileSelect).toHaveBeenCalledWith(file);
    });

    it('calls onFileSelect when a file is selected via the hidden input', () => {
      const onFileSelect = vi.fn();
      render(<DropZone onFileSelect={onFileSelect} />);
      const file = mockFile('selected.png', 'image/png');
      const input = document.querySelector('input[type="file"]');

      fireEvent.change(input, { target: { files: [file] } });

      expect(onFileSelect).toHaveBeenCalledWith(file);
    });

    it('does not call onFileSelect when dropped with no file', () => {
      const onFileSelect = vi.fn();
      render(<DropZone onFileSelect={onFileSelect} />);

      fireEvent.drop(screen.getByRole('button'), {
        dataTransfer: { files: [] },
      });

      expect(onFileSelect).not.toHaveBeenCalled();
    });
  });
});
