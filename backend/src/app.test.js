import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from './app.js';
import { openDatabase } from './db.js';

async function withApi(run) {
  const db = openDatabase(':memory:');
  const server = createApp(db).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    await run(base);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    db.close();
  }
}

async function send(base, path, options = {}) {
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  return { status: response.status, body };
}

test('creates, lists, updates, and deletes a task', async () => {
  await withApi(async (base) => {
    const created = await send(base, '/api/tasks', {
      method: 'POST',
      body: JSON.stringify({ title: '  Write the API  ', notes: 'CRUD for tasks' }),
    });
