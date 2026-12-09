import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBook, ValidationError } from '../src/services/book.service.js';
test('book defaults and validation', () => {
  const book = createBook({
    title: ' Dune ',
    author: ' Herbert ',
    totalPages: 412,
  });
  assert.equal(book.title, 'Dune');
  assert.equal(book.currentPage, 0);
  assert.equal(book.status, 'WANT_TO_READ');
  assert.throws(
    () => createBook({ title: ' ', author: 'Herbert', totalPages: 412 }),
    ValidationError,
  );
  assert.throws(
    () => createBook({ title: 'Dune', author: 'Herbert', totalPages: 0 }),
    ValidationError,
  );
});
