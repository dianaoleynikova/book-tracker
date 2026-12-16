export function createSessionRepository() {
  const sessions = new Map();

  function findByToken(token) {
    return sessions.get(token);
  }

  function create(token, session) {
    sessions.set(token, session);
    return session;
  }

  function remove(token) {
    return sessions.delete(token);
  }

  return { findByToken, create, remove };
}
