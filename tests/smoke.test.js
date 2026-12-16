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
test('HTTP book flow', async () => {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');

  const base = `http://127.0.0.1:${server.address().port}`;

  const post = (body) =>
    fetch(base + '/books', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

  try {
    const listResponse = await fetch(base + '/books');

    assert.equal(listResponse.status, 200);

    const initialBooks = await listResponse.json();

    assert.ok(Array.isArray(initialBooks));
    assert.ok(initialBooks.length > 0);

    const firstResponse = await fetch(base + '/books/first');

    assert.equal(firstResponse.status, 200);
    assert.deepEqual(await firstResponse.json(), initialBooks[0]);

    const data = {
      title: 'Dune',
      author: 'Frank Herbert',
      totalPages: 412,
    };

    const createResponse = await post(data);

    assert.equal(createResponse.status, 201);

    const createdBook = await createResponse.json();

    assert.equal(createdBook.title, data.title);
    assert.equal(createdBook.author, data.author);
    assert.equal(createdBook.totalPages, data.totalPages);
    assert.equal(createdBook.currentPage, 0);
    assert.equal(createdBook.status, 'WANT_TO_READ');
    assert.ok(Number.isInteger(createdBook.id));

    const updatedResponse = await fetch(base + '/books');

    assert.equal(updatedResponse.status, 200);

    const updatedBooks = await updatedResponse.json();

    assert.equal(updatedBooks.length, initialBooks.length + 1);

    assert.deepEqual(
      updatedBooks.find((book) => book.id === createdBook.id),
      createdBook,
    );

    const invalidBooks = [
      { ...data, title: ' ' },
      { ...data, author: ' ' },
      { ...data, totalPages: 0 },
      { ...data, totalPages: 1.5 },
      { ...data, currentPage: -1 },
      { ...data, currentPage: 413 },
      { ...data, currentPage: 1.5 },
    ];

    for (const invalidBook of invalidBooks) {
      const response = await post(invalidBook);

      assert.equal(response.status, 400);
    }

    const finalResponse = await fetch(base + '/books');

    assert.equal(finalResponse.status, 200);
    assert.deepEqual(await finalResponse.json(), updatedBooks);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
