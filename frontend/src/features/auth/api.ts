import { api } from "../../lib/apiClient";

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

export function login(email: string, password: string) {
  return api.post<{ accessToken: string; user: AuthUser }>("/auth/login", { email, password });
}

export function refresh() {
  return api.post<{ accessToken: string }>("/auth/refresh");
}

export function me() {
  return api.get<AuthUser>("/auth/me");
}

export function logout() {
  return api.post<null>("/auth/logout");
}
