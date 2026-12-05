
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL } from "./config";

export type UserRole = "ADMIN" | "EMPLOYEE" | "SELLER";

export interface LoginResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  employeeId: string;
  fullName: string;
  role: UserRole;
  mustChangePassword: boolean;
}

export async function loginUser(
  employeeId: string,
  password: string,
): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ employeeId, password }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.detail ||
        data?.message ||
        "Login failed. Please check your credentials.",
    );
  }

  const result = data as LoginResponse;

  await SecureStore.setItemAsync("officecoins_token", result.token);

  return result;
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const token = await SecureStore.getItemAsync("officecoins_token");

  const response = await fetch(
    `${API_BASE_URL}/api/auth/change-password`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    },
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.detail || data?.message || "Password change failed.",
    );
  }
}

export async function logoutUser(): Promise<void> {
  await SecureStore.deleteItemAsync("officecoins_token");
}
