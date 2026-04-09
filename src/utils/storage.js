const USERS_KEY = 'vte_users';

export function getUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : {};
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function registerUser(username, password) {
  const users = getUsers();
  if (users[username]) return { ok: false, error: 'Username already exists' };
  users[username] = { password };
  saveUsers(users);
  return { ok: true };
}

export function loginUser(username, password) {
  const users = getUsers();
  const user = users[username];
  if (!user) return { ok: false, error: 'User not found' };
  if (user.password !== password) return { ok: false, error: 'Wrong password' };
  return { ok: true };
}

function docKey(userId, docName) {
  return `user_${userId}_doc_${docName}`;
}

export function saveDocument(userId, docName, chars) {
  localStorage.setItem(docKey(userId, docName), JSON.stringify(chars));
}

export function loadDocument(userId, docName) {
  const raw = localStorage.getItem(docKey(userId, docName));
  return raw ? JSON.parse(raw) : null;
}

export function listDocuments(userId) {
  const prefix = `user_${userId}_doc_`;
  const docs = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith(prefix)) {
      docs.push(key.slice(prefix.length));
    }
  }
  return docs.sort();
}

export function deleteDocument(userId, docName) {
  localStorage.removeItem(docKey(userId, docName));
}
