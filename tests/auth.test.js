import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAuth } from '../src/auth.js';
const data = {
  name: 'Diana',
  email: 'diana@example.com',
  password: 'example123',
};
test('registration, duplicate, login and logout', () => {
  const auth = createAuth();
  const user = auth.register(data);
  assert.equal(user.email, data.email);
  assert.equal(user.password, undefined);
  assert.throws(() => auth.register(data), { status: 409 });
  assert.throws(() => auth.login({ ...data, password: 'wrong' }), {
    status: 401,
  });
  const { token } = auth.login(data);
  assert.equal(auth.authenticate(token).id, user.id);
  auth.logout(token);
  assert.throws(() => auth.authenticate(token), { status: 401 });
});
test('invalid registration', () => {
  const auth = createAuth();
  assert.throws(() => auth.register({ ...data, password: 'short' }), {
    status: 400,
  });
  assert.throws(() => auth.register({ ...data, name: ' ' }), { status: 400 });
});
test('session expires after 7 days', (t) => {
  t.mock.method(Date, 'now', () => 0);

  const auth = createAuth();
  auth.register(data);

  const { token } = auth.login(data);
  const ttl = 7 * 24 * 60 * 60 * 1000;

  Date.now.mock.mockImplementation(() => ttl - 1);

  assert.equal(auth.authenticate(token).email, data.email);

  Date.now.mock.mockImplementation(() => ttl);

  assert.throws(() => auth.authenticate(token), {
    status: 401,
  });
});
test('invalid email and password length', () => {
  const auth = createAuth();

  assert.throws(() => auth.register({ ...data, email: 'invalid-email' }), {
    status: 400,
  });

  assert.throws(() => auth.register({ ...data, password: 'a'.repeat(129) }), {
    status: 400,
  });
});

test('duplicate email is case insensitive', () => {
  const auth = createAuth();

  auth.register(data);

  assert.throws(
    () =>
      auth.register({
        ...data,
        email: data.email.toUpperCase(),
      }),
    { status: 409 },
  );
});
