export function createUserRepository() {
  const users = new Map();

  function findByEmail(email) {
    return users.get(email);
  }

  function create(email, record) {
    users.set(email, record);
    return record;
  }

  return { findByEmail, create };
}
