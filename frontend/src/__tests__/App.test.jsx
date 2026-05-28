// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  beforeEach, describe, expect, it, vi,
} from 'vitest';
import App from '../App.jsx';

beforeEach(() => {
  // Fresh fetch mock before every test
  global.fetch = vi.fn();
});

describe('App', () => {
  describe('rendering', () => {
    it('renders the name, message, and file inputs', () => {
      render(<App />);
      expect(screen.getByLabelText('Name')).toBeInTheDocument();
      expect(screen.getByLabelText('Message')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /click or drag/i })).toBeInTheDocument();
    });

    it('renders the submit button', () => {
      render(<App />);
      expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();
    });
  });

  describe('client-side validation', () => {
    it('shows required errors when submitting an empty form', async () => {
      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole('button', { name: 'Submit' }));

      expect(screen.getByText('Name is required')).toBeInTheDocument();
      expect(screen.getByText('Message is required')).toBeInTheDocument();
    });

    it('shows a min-length error when name is too short', async () => {
      const user = userEvent.setup();
      render(<App />);

      await user.type(screen.getByLabelText('Name'), 'A');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
    });

    it('shows a min-length error when message is too short', async () => {
      const user = userEvent.setup();
      render(<App />);

      await user.type(screen.getByLabelText('Message'), 'Hi');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      expect(screen.getByText('Message must be at least 5 characters')).toBeInTheDocument();
    });

    it('clears the name error as soon as the user starts typing', async () => {
      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole('button', { name: 'Submit' }));
      expect(screen.getByText('Name is required')).toBeInTheDocument();

      await user.type(screen.getByLabelText('Name'), 'J');
      expect(screen.queryByText('Name is required')).not.toBeInTheDocument();
    });

    it('shows an inline error on blur when name is too short', async () => {
      const user = userEvent.setup();
      render(<App />);

      await user.type(screen.getByLabelText('Name'), 'A');
      await user.tab(); // move focus away to trigger blur

      expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
    });

    it('does not call fetch when client-side validation fails', async () => {
      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole('button', { name: 'Submit' }));

      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  describe('form submission', () => {
    it('shows the response panel after a successful submission', async () => {
      const user = userEvent.setup();
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ name: 'John Doe', message: 'Hello world', filePath: null }),
      });
      render(<App />);

      await user.type(screen.getByLabelText('Name'), 'John Doe');
      await user.type(screen.getByLabelText('Message'), 'Hello world');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await waitFor(() => {
        expect(screen.getByText('Response')).toBeInTheDocument();
      });
    });

    it('maps per-field errors from a 422 response', async () => {
      const user = userEvent.setup();
      global.fetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          errors: [{ path: 'name', msg: 'Name is required' }],
        }),
      });
      render(<App />);

      await user.type(screen.getByLabelText('Name'), 'John Doe');
      await user.type(screen.getByLabelText('Message'), 'Hello world');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await waitFor(() => {
        expect(screen.getByText('Name is required')).toBeInTheDocument();
      });
    });

    it('shows a general error banner on a non-422 server error', async () => {
      const user = userEvent.setup();
      global.fetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Internal server error' }),
      });
      render(<App />);

      await user.type(screen.getByLabelText('Name'), 'John Doe');
      await user.type(screen.getByLabelText('Message'), 'Hello world');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await waitFor(() => {
        expect(screen.getByText('Internal server error')).toBeInTheDocument();
      });
    });

    it('shows a general error banner on a network failure', async () => {
      const user = userEvent.setup();
      global.fetch.mockRejectedValueOnce(new Error('Network error'));
      render(<App />);

      await user.type(screen.getByLabelText('Name'), 'John Doe');
      await user.type(screen.getByLabelText('Message'), 'Hello world');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      await waitFor(() => {
        expect(screen.getByText('Network error')).toBeInTheDocument();
      });
    });
  });
});
