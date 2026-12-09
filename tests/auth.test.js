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
