import api from "./axiosInstance";
import type { AuthUser } from "../types";

export const login = (username: string, password: string): Promise<AuthUser> =>
  api.post("/auth/login", { username, password }).then((r) => r.data);

export const logout = (): Promise<void> =>
  api.post("/auth/logout").then(() => undefined);

export const getMe = (): Promise<AuthUser> =>
  api.get("/auth/me").then((r) => r.data);
