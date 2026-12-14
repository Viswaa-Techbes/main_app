import { apiClient } from "@/core/api/api-client";
import { AUTH_TOKEN_STORAGE_KEY } from "@/core/api/config";
import { sanitizeEmail, sanitizeText } from "@/core/utils/sanitize";
import { LoginPayload, LoginResponse, SessionResponse, SignupPayload } from "@/features/auth/types/auth";

function persistToken(token?: string) {
  if (typeof window !== "undefined" && token) {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  }
}

export const authService = {
  async login(payload: LoginPayload) {
    const raw = payload.email.trim();
    const digits = raw.replace(/\D/g, "");
    const isMobile = digits.length >= 10 && digits.length <= 15 && !raw.includes("@");

    const reqBody: any = {
      password: sanitizeText(payload.password),
      rememberMe: payload.rememberMe,
    };

    if (isMobile) {
      reqBody.mobileNumber = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
    } else {
      reqBody.email = sanitizeEmail(raw);
    }

    const response = await apiClient<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(reqBody),
    });
    persistToken(response.token);
    return response;
  },

  async sendOtp(identifier: string, _isMobileOverride?: boolean, purpose: string = "login") {
    const clean = sanitizeEmail(identifier);
    return apiClient<{ success: boolean; message: string; expiresInSeconds?: number; otp?: string }>("/api/auth/send-otp", {
      method: "POST",
      body: JSON.stringify({ email: clean, purpose }),
    });
  },

  async verifyOtp(identifier: string, otp: string, _isMobileOverride?: boolean, purpose: string = "login") {
    const clean = sanitizeEmail(identifier);
    const response = await apiClient<any>("/api/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({ email: clean, otp: sanitizeText(otp), purpose }),
    });
    if (response && response.token) {
      persistToken(response.token);
    }
    return response;
  },

  async forgotPassword(email: string) {
    return apiClient<{ success: boolean; message: string; token?: string; resetLink?: string }>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: sanitizeEmail(email) }),
    });
  },

  async resetPassword(payload: any) {
    return apiClient<{ success: boolean; message: string }>("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        email: sanitizeEmail(payload.email),
        token: sanitizeText(payload.token),
        password: sanitizeText(payload.password),
      }),
    });
  },

  async register(payload: SignupPayload) {
    const response = await apiClient<LoginResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: sanitizeText(payload.name),
        email: sanitizeEmail(payload.email),
        password: sanitizeText(payload.password),
        phone: sanitizeText(payload.phone),
        mobileNumber: sanitizeText(payload.phone),
        emailVerificationToken: payload.emailVerificationToken,
      }),
    });
    persistToken(response.token);
    return response;
  },

  async logout() {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
    return apiClient<{ success: true }>("/api/auth/logout", {
      method: "POST",
      body: JSON.stringify({}),
    });
  },

  async getSession() {
    const session = await apiClient<SessionResponse>("/api/auth/session", {
      method: "GET",
    });
    persistToken(session.user?.token);
    return session;
  },
};
