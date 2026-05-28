import fs from 'fs';
import path from 'path';
import request from 'supertest';
import {
  afterEach, describe, expect, it,
} from 'vitest';
import { app, uploadsDir } from '../app.js';

// Remove any files uploaded during a test so they don't accumulate
afterEach(() => {
  fs.readdirSync(uploadsDir)
    .filter((f) => f !== '.gitkeep')
    .forEach((f) => fs.unlinkSync(path.join(uploadsDir, f)));
});

describe('POST /api/submit', () => {
  describe('valid submissions', () => {
    it('returns 200 with submitted fields when no file is attached', async () => {
      const res = await request(app)
        .post('/api/submit')
        .field('name', 'John Doe')
        .field('message', 'Hello world');

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('John Doe');
      expect(res.body.message).toBe('Hello world');
      expect(res.body.filePath).toBeNull();
    });

    it('returns the stored file path when a valid file is attached', async () => {
      const res = await request(app)
        .post('/api/submit')
        .field('name', 'John Doe')
        .field('message', 'Hello world')
        .attach('file', Buffer.from('test content'), {
          filename: 'test.txt',
          contentType: 'text/plain',
        });

      expect(res.status).toBe(200);
      expect(res.body.filePath).toMatch(/test\.txt$/);
    });

    it('trims whitespace from name and message before storing', async () => {
      const res = await request(app)
        .post('/api/submit')
        .field('name', '  John Doe  ')
        .field('message', '  Hello world  ');

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('John Doe');
      expect(res.body.message).toBe('Hello world');
    });
  });

  describe('name validation', () => {
    it('returns 422 when name is missing', async () => {
      const res = await request(app)
        .post('/api/submit')
        .field('message', 'Hello world');

      expect(res.status).toBe(422);
      expect(res.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ msg: 'Name is required' }),
        ]),
      );
    });

    it('returns 422 when name is too short', async () => {
      const res = await request(app)
        .post('/api/submit')
        .field('name', 'A')
        .field('message', 'Hello world');

      expect(res.status).toBe(422);
      expect(res.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ msg: 'Name must be at least 2 characters' }),
        ]),
      );
    });

    it('returns 422 when name exceeds 100 characters', async () => {
      const res = await request(app)
        .post('/api/submit')
        .field('name', 'A'.repeat(101))
        .field('message', 'Hello world');

      expect(res.status).toBe(422);
      expect(res.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ msg: 'Name must be 100 characters or fewer' }),
        ]),
      );
    });
  });

  describe('message validation', () => {
    it('returns 422 when message is missing', async () => {
      const res = await request(app)
        .post('/api/submit')
        .field('name', 'John Doe');

      expect(res.status).toBe(422);
      expect(res.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ msg: 'Message is required' }),
        ]),
      );
    });

    it('returns 422 when message is too short', async () => {
      const res = await request(app)
        .post('/api/submit')
        .field('name', 'John Doe')
        .field('message', 'Hi');

      expect(res.status).toBe(422);
      expect(res.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ msg: 'Message must be at least 5 characters' }),
        ]),
      );
    });

    it('returns 422 when message exceeds 500 characters', async () => {
      const res = await request(app)
        .post('/api/submit')
        .field('name', 'John Doe')
        .field('message', 'A'.repeat(501));

      expect(res.status).toBe(422);
      expect(res.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ msg: 'Message must be 500 characters or fewer' }),
        ]),
      );
    });
  });

  describe('file validation', () => {
    it('returns 400 when file type is not on the allowlist', async () => {
      const res = await request(app)
        .post('/api/submit')
        .field('name', 'John Doe')
        .field('message', 'Hello world')
        .attach('file', Buffer.from('<script>alert(1)</script>'), {
          filename: 'malicious.html',
          contentType: 'text/html',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/file type not allowed/i);
    });

    it('returns 400 when file exceeds the 5MB size limit', async () => {
      const res = await request(app)
        .post('/api/submit')
        .field('name', 'John Doe')
        .field('message', 'Hello world')
        .attach('file', Buffer.alloc(6 * 1024 * 1024), {
          filename: 'large.txt',
          contentType: 'text/plain',
        });

      expect(res.status).toBe(400);
    });
  });
});
