import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
  randomUUID,
} from 'node:crypto';

import { createUserRepository } from './repositories/user.repo.js';
import { createSessionRepository } from './repositories/session.repo.js';

export function createAuth(
  userRepository = createUserRepository(),
  sessionRepository = createSessionRepository(),
) {
  function register(input) {
    const { name, email, password } = input ?? {};

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== 'string' ||
      password.length < 8 ||
      password.length > 128
    ) {
      throw new AuthError('Invalid registration data', 400);
    }

    const key = email.trim().toLowerCase();

    if (userRepository.findByEmail(key)) {
      throw new AuthError('Email already registered', 409);
    }

    const salt = randomBytes(16).toString('hex');

    const user = {
      id: randomUUID(),
      name: name.trim(),
      email: key,
    };

    userRepository.create(key, {
      user,
      salt,
      hash: scryptSync(password, salt, 64),
    });

    return user;
  }

  function login(input) {
    const { email, password } = input ?? {};

    const record =
      typeof email === 'string'
        ? userRepository.findByEmail(email.trim().toLowerCase())
        : undefined;

    if (
      !record ||
      typeof password !== 'string' ||
      password.length > 128 ||
      !timingSafeEqual(record.hash, scryptSync(password, record.salt, 64))
    ) {
      throw new AuthError('Invalid credentials', 401);
    }

    const token = randomBytes(32).toString('hex');

    sessionRepository.create(token, {
      user: record.user,
      expiresAt: Date.now() + 7 * 86400000,
    });

    return { token, user: record.user };
  }

  function authenticate(token) {
    const session = sessionRepository.findByToken(token);

    if (!session || session.expiresAt <= Date.now()) {
      sessionRepository.remove(token);
      throw new AuthError('Unauthorized', 401);
    }

    return session.user;
  }

  function logout(token) {
    authenticate(token);
    sessionRepository.remove(token);
  }

  return { register, login, authenticate, logout };
}

export class AuthError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}
