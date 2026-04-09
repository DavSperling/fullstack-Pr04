const USERS_KEY = 'vte_users';

// Get all registered users from localStorage
export function getUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : {};
}

// Save users object to localStorage
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Register a new user if username is not taken
export function registerUser(username, password) {
  const users = getUsers();
  if (users[username]) return { ok: false, error: 'Username already exists' };
  users[username] = { password };
  saveUsers(users);
  return { ok: true };
}

// Authenticate a user with username and password
export function loginUser(username, password) {
  const users = getUsers();
  const user = users[username];
  if (!user) return { ok: false, error: 'User not found' };
  if (user.password !== password) return { ok: false, error: 'Wrong password' };
  return { ok: true };
}

// Generate a unique localStorage key for a user's document
function docKey(userId, docName) {
  return `user_${userId}_doc_${docName}`;
}

// Save a document's characters to localStorage
export function saveDocument(userId, docName, chars) {
  localStorage.setItem(docKey(userId, docName), JSON.stringify(chars));
}

// Load a document's characters from localStorage
export function loadDocument(userId, docName) {
  const raw = localStorage.getItem(docKey(userId, docName));
  return raw ? JSON.parse(raw) : null;
}

// List all saved document names for a user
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

// Delete a document from localStorage
export function deleteDocument(userId, docName) {
  localStorage.removeItem(docKey(userId, docName));
}
