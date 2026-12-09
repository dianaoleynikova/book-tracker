const books = [
  {
    id: 1,
    title: '1984',
    author: 'George Orwell',
    totalPages: 328,
    currentPage: 100,
    status: 'READING',
  },
  {
    id: 2,
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    totalPages: 310,
    currentPage: 0,
    status: 'WANT_TO_READ',
  },
];
let nextId = 3;

export function addBook(book) {
  const newBook = { ...book, id: nextId++ };
  books.push(newBook);
  return newBook;
}
export function getAllBooks() {
  return books;
}
