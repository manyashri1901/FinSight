export interface User {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
  is_verified: boolean;
  /** The shared, read-only sample account */
  is_demo: boolean;
  currency: string;
  timezone: string;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface SignupPayload {
  username: string;
  email: string;
  password: string;
  turnstile_token: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  turnstile_token: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  new_password: string;
}

export interface ResetPasswordResponse {
  message: string;
}
