import { addBook, getAllBooks } from '../repositories/book.repo.js';

export function createBook(book) {
  book = book ?? {};
  const title = book.title;

  if (typeof title !== 'string' || !title.trim()) {
    throw new ValidationError('Title is required');
  }

  const author = book.author;

  if (typeof author !== 'string' || !author.trim()) {
    throw new ValidationError('Author is required');
  }

  const totalPages = book.totalPages;

  if (!Number.isInteger(totalPages) || totalPages <= 0) {
    throw new ValidationError('Total pages must be a positive integer');
  }

  const currentPage = book.currentPage ?? 0;

  if (
    !Number.isInteger(currentPage) ||
    currentPage < 0 ||
    currentPage > totalPages
  ) {
    throw new ValidationError(
      'Current page must be a non-negative integer and cannot exceed total pages',
    );
  }

  const newBook = {
    totalPages,
    status: 'WANT_TO_READ',
    title: title.trim(),
    author: author.trim(),
    currentPage,
  };

  return addBook(newBook);
}
export function listBooks() {
  return getAllBooks();
}

export function getFirstBook() {
  return getAllBooks()[0];
}

export class ValidationError extends Error {}
