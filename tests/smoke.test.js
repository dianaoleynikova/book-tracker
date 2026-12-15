import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../src/app.js';
test('HTTP auth flow', async () => {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (path, body, token) =>
    fetch(base + path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
  try {
    assert.equal((await fetch(base + '/health')).status, 200);
    const versionResponse = await fetch(base + '/version');
    assert.equal(versionResponse.status, 200);

    const versionData = await versionResponse.json();
    assert.equal(versionData.version, '1.0.0');
    assert.match(versionData.sha, /^[a-f0-9]{40}$/);
    const data = {
      name: 'Diana',
      email: 'diana@example.com',
      password: 'example123',
    };
    assert.equal((await post('/auth/register', data)).status, 201);
    assert.equal((await post('/auth/register', data)).status, 409);
    assert.equal(
      (await post('/auth/login', { ...data, password: 'wrong' })).status,
      401,
    );
    const response = await post('/auth/login', data);
    assert.equal(response.status, 200);
    const { token } = await response.json();
    assert.equal(
      (
        await fetch(base + '/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        })
      ).status,
      200,
    );
    assert.equal((await post('/auth/logout', {}, token)).status, 204);
    assert.equal(
      (
        await fetch(base + '/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        })
      ).status,
      401,
    );
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
