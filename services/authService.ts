import { User } from "../types";

const STORAGE_KEY = "lingxiu_users";
const SESSION_KEY = "lingxiu_session";

// Initialize with default admin if empty
const initUsers = () => {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    const defaultAdmin: User = {
      id: "usr_admin",
      username: "admin",
      role: "admin",
      email: "admin@lingxiu.finance",
      created_at: new Date().toISOString()
    };
    // Store password separately in a real app, here we mock it
    const users = [{ ...defaultAdmin, password: "admin123" }];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  }
};

export const loginUser = async (username: string, password: string): Promise<User | null> => {
  initUsers();
  // Simulate network delay
  await new Promise(r => setTimeout(r, 600));

  const users = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  const user = users.find((u: any) => u.username === username && u.password === password);

  if (user) {
    const { password, ...safeUser } = user;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return safeUser;
  }
  return null;
};

export const registerUser = async (username: string, password: string, email: string): Promise<boolean> => {
  initUsers();
  await new Promise(r => setTimeout(r, 600));

  const users = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  if (users.find((u: any) => u.username === username)) {
    return false; // User exists
  }

  const newUser = {
    id: `usr_${Date.now()}`,
    username,
    password,
    email,
    role: "user", // Default role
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
