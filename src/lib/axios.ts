import { URL_API } from "@/config";
import axios from "axios";
import { CustomToast } from "@/lib/handleToast";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Se repite sola: si falla no muestra un aviso cada vez. */
    quiet?: boolean;
  }
}

export const SESSION_EXPIRED_EVENT = "session-expired";

const instance = axios.create({
  baseURL: URL_API,
  timeout: 6000,
});

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

// Fallos internos del servidor que llegan sin traducir (red, certificados, almacenamiento de imágenes).
const TECHNICAL = /\b(ECONN\w+|ENOTFOUND|ETIMEDOUT|EPROTO|EPIPE|EAI_AGAIN|getaddrinfo|SSL routines|socket hang up)\b/;

const messageOf = (data: unknown) =>
  typeof data === "object" && data !== null && "message" in data && typeof data.message === "string"
    ? data.message
    : null;

instance.interceptors.response.use(
  (response) => {
    if (response.status === 201) {
      CustomToast.success(messageOf(response.data) ?? "Se creó con éxito");
    }

    return response;
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      // Con un token que ya no sirve se cierra la sesión una sola vez.
      if (status === 401 && localStorage.getItem("token")) {
        localStorage.removeItem("token");
        CustomToast.error("Tu sesión expiró. Inicia sesión de nuevo");
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      } else if (status >= 400 && !error.config?.quiet) {
        const message = messageOf(data);
        CustomToast.error(message && !TECHNICAL.test(message) ? message : "El servidor no pudo completar la acción. Inténtalo de nuevo");
      }
    } else if (!error.config?.quiet) {
      // Axios da "Network Error" o "timeout of …ms exceeded" en inglés: se explica en palabras simples.
      const slow = error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";
      CustomToast.error(
        slow
          ? "El servidor tardó demasiado en responder. Inténtalo de nuevo"
          : "No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo",
      );
    }
    return Promise.reject(error);
  }
);

export default instance;
