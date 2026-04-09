import { User } from "../types";

const SESSION_KEY = "lingxiu_session";
const API_BASE_URL = "http://localhost:3001/api";

export const loginUser = async (username: string, password: string): Promise<User | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    if (data.token) {
      localStorage.setItem("lingxiu_token", data.token);
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(data.user));
    return data.user as User;
  } catch (error) {
    console.error("Login error:", error);
    return null;
  }
};

export const registerUser = async (username: string, password: string, email: string): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password, email })
    });

    return response.ok;
  } catch (error) {
    console.error("Registration error:", error);
    return false;
  }
};

export const logoutUser = () => {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem("lingxiu_token");
};

export const getCurrentUser = (): User | null => {
  const session = localStorage.getItem(SESSION_KEY);
  return session ? JSON.parse(session) : null;
};

export const getAllUsers = async (): Promise<User[]> => {
  try {
    const token = localStorage.getItem("lingxiu_token");
    const response = await fetch(`${API_BASE_URL}/auth/users`, {
      headers: {
        "x-auth-token": token || ""
      }
    });

    if (!response.ok) {
      return [];
    }

    return await response.json();
  } catch (error) {
    console.error("Get users error:", error);
    return [];
  }
};

export const deleteUser = async (id: string): Promise<boolean> => {
  try {
    const token = localStorage.getItem("lingxiu_token");
    const response = await fetch(`${API_BASE_URL}/auth/users/${id}`, {
      method: "DELETE",
      headers: {
        "x-auth-token": token || ""
      }
    });

    return response.ok;
  } catch (error) {
    console.error("Delete user error:", error);
    return false;
  }
};