import { User } from "../types";

const STORAGE_KEY = "lingxiu_users";
const SESSION_KEY = "lingxiu_session";

// Helper for SHA-256 Hashing with HTTP Fallback
const hashPassword = async (password: string): Promise<string> => {
  // Check if running in a secure context (HTTPS/localhost)
  if (window.crypto && window.crypto.subtle) {
    try {
      const msgBuffer = new TextEncoder().encode(password);
      const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      console.warn("Crypto API failed, falling back to insecure hash for demo.");
    }
  }
  
  // Fallback for HTTP environments (Simulated Hash for Demo)
  // NOTE: This is for demonstration purposes on non-SSL servers.
  return btoa(password).split('').reverse().join(''); 
};

// Initialize with default admin if empty
const initUsers = async () => {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    const hashedPassword = await hashPassword("admin123");
    const defaultAdmin = {
      id: "usr_admin",
      username: "admin",
      password: hashedPassword, 
      role: "admin",
      email: "admin@lingxiu.finance",
      created_at: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify([defaultAdmin]));
  }
};

export const loginUser = async (username: string, password: string): Promise<User | null> => {
  await initUsers();
  await new Promise(r => setTimeout(r, 800)); // Sim delay

  const inputHash = await hashPassword(password);
  const users = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  
  const user = users.find((u: any) => u.username === username && u.password === inputHash);

  if (user) {
    const { password, ...safeUser } = user;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return safeUser as User;
  }
  return null;
};

export const registerUser = async (username: string, password: string, email: string): Promise<boolean> => {
  await initUsers();
  await new Promise(r => setTimeout(r, 800));

  const users = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  if (users.find((u: any) => u.username === username)) {
    return false;
  }

  const hashedPassword = await hashPassword(password);
  const newUser = {
    id: `usr_${Date.now()}`,
    username,
    password: hashedPassword,
    email,
    role: "user",
    created_at: new Date().toISOString()
  };

  users.push(newUser);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  return true;
};

export const logoutUser = () => {
  localStorage.removeItem(SESSION_KEY);
};

export const getCurrentUser = (): User | null => {
  const session = localStorage.getItem(SESSION_KEY);
  return session ? JSON.parse(session) : null;
};

export const getAllUsers = (): User[] => {
  const users = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  return users.map(({ password, ...u }: any) => u);
};

export const deleteUser = (id: string) => {
  const users = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  const newUsers = users.filter((u: any) => u.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newUsers));
};