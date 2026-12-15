import express from 'express';
import { getAllBooks } from './repositories/book.repo.js';
import { createBook, ValidationError } from './services/book.service.js';
import { createAuth, AuthError } from './auth.js';
import { getVersion } from './version.js';
export function createApp(auth = createAuth()) {
  const app = express();
  const version = getVersion();
  app.use(express.json());
  const token = (req) =>
    req.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.get('/version', (req, res) => res.json(version));
  app.get('/books', (req, res) => res.json(getAllBooks()));
  app.get('/books/first', (req, res) => res.json(getAllBooks()[0]));
  app.post('/books', (req, res) => res.status(201).json(createBook(req.body)));
  app.post('/auth/register', (req, res) =>
    res.status(201).json(auth.register(req.body)),
  );
  app.post('/auth/login', (req, res) => res.json(auth.login(req.body)));
  app.get('/auth/me', (req, res) => res.json(auth.authenticate(token(req))));
  app.post('/auth/logout', (req, res) => {
    auth.logout(token(req));
    res.sendStatus(204);
  });
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const status =
      err instanceof AuthError
        ? err.status
        : err instanceof ValidationError
          ? 400
          : err.type === 'entity.parse.failed'
            ? 400
            : 500;
    res.status(status).json({
      error:
        status === 500
          ? 'Internal Server Error'
          : err.type === 'entity.parse.failed'
            ? 'Invalid JSON'
            : err.message,
    });
  });
  return app;
}
