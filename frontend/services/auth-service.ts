import { api } from "./api";
import type {
  ForgotPasswordPayload,
  ForgotPasswordResponse,
  LoginPayload,
  ResetPasswordPayload,
  ResetPasswordResponse,
  SignupPayload,
  TokenResponse,
  User,
} from "@/types/user";

export const authService = {
  signup: (payload: SignupPayload) =>
    api.post<TokenResponse>("/auth/signup", payload),

  login: (payload: LoginPayload) =>
    api.post<TokenResponse>("/auth/login", payload),

  demo: () => api.post<TokenResponse>("/auth/demo"),

  me: () => api.get<User>("/auth/me"),

  forgotPassword: (payload: ForgotPasswordPayload) =>
    api.post<ForgotPasswordResponse>("/auth/forgot-password", payload),

  resetPassword: (payload: ResetPasswordPayload) =>
    api.post<ResetPasswordResponse>("/auth/reset-password", payload),
};
