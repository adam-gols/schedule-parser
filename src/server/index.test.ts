import { describe, expect, it, beforeEach } from 'vitest';
import { buildApp } from './index.js';

describe('API smoke', () => {
  beforeEach(() => {
    process.env.DATABASE_PATH = ':memory:';
  });

  it('returns health status', async () => {
    const { app } = await buildApp();

    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);

    const body = response.json();
    expect(body.status).toBe('ok');
    expect(body.app).toBe('schedule-scout');
  });
});
