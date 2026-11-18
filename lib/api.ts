import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import type { Envelope } from "./types";

export const API_BASE_URL = `${(process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "").replace(/\/api\/v1$/, "")}/api/v1`;
const options = {
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 20000,
  headers: { "X-Client": "web" },
};
export const api = axios.create(options);
const sessionClient = axios.create(options);
let accessToken: string | null = null;
let refreshPromise: Promise<string> | null = null;
let sessionVersion = 0;

export function setAccessToken(token: string | null) {
  accessToken = token;
}
export function getAccessToken() {
  return accessToken;
}
export function clearSession() {
  sessionVersion++;
  accessToken = null;
}
async function withSessionLock<T>(operation: () => Promise<T>): Promise<T> {
  return typeof navigator !== "undefined" && navigator.locks
    ? await navigator.locks.request("tallero-session-refresh", operation)
    : await operation();
}
export function postSession<T>(path: string, body: unknown) {
  return withSessionLock(() => api.post<T>(path, body));
}
export async function refreshSession(): Promise<string> {
  if (!refreshPromise) {
    const version = sessionVersion;
    const rotate = async () => {
      const response = await sessionClient.post<
        Envelope<{ accessToken: string }>
      >("/auth/refresh", {});
      if (version !== sessionVersion) throw new Error("Sesi telah berakhir");
      setAccessToken(response.data.data.accessToken);
      return response.data.data.accessToken;
    };
    refreshPromise = withSessionLock(rotate).finally(() => {
      refreshPromise = null;
    });
  }
  return await refreshPromise!;
}
api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as
      (InternalAxiosRequestConfig & { retried?: boolean }) | undefined;
    const authRequest =
      config?.url?.startsWith("/auth/") && !config.url.startsWith("/auth/me");
    if (
      error.response?.status !== 401 ||
      !config ||
      config.retried ||
      authRequest
    )
      throw error;
    config.retried = true;
    try {
      config.headers.Authorization = `Bearer ${await refreshSession()}`;
    } catch (refreshError) {
      if (
        axios.isAxiosError(refreshError) &&
        [401, 403].includes(refreshError.response?.status || 0)
      ) {
        clearSession();
        if (typeof window !== "undefined")
          window.dispatchEvent(new Event("tallero-session-expired"));
      }
      throw refreshError;
    }
    return api(config);
  },
);
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data?.error;
    const detail = Array.isArray(payload?.details)
      ? payload.details
          .map((d: { message?: string }) => d.message)
          .filter(Boolean)
          .join(". ")
      : "";
    return (
      detail ||
      payload?.message ||
      (error.response
        ? "Permintaan belum berhasil. Silakan coba lagi."
        : "Server belum dapat dihubungi. Periksa koneksi Anda.")
    );
  }
  return error instanceof Error
    ? error.message
    : "Terjadi kesalahan. Silakan coba kembali.";
}
export async function downloadFile(path: string, fallback: string) {
  const response = await api.get(path, { responseType: "blob" });
  const match = /filename="?([^";]+)"?/.exec(
    response.headers["content-disposition"] || "",
  );
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = match?.[1] || fallback;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
