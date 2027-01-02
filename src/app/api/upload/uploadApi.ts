import { isAxiosError } from "axios";
import axios from "@/lib/axios";
import { compressImage } from "@/lib/compressImage";
import { CustomToast } from "@/lib/handleToast";
import type { ApiResponse } from "../response";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const VIDEO_TYPES = ["video/mp4", "video/webm"];
const MAX_BYTES = 8 * 1024 * 1024;
const VIDEO_MAX_BYTES = 32 * 1024 * 1024;

export type UploadFolder = "tournament" | "team" | "page" | "voucher" | "broadcast" | "result";

/** Cómo se achica cada imagen antes de subirla. Las fotos de celular pesan varios MB. */
const COMPRESSION: Partial<Record<UploadFolder, Parameters<typeof compressImage>[1]>> = {
  // El afiche y la foto del organizador salen al compartir: tienen que pesar poco.
  tournament: {},
  page: {},
  // El logo se ve pequeño y puede tener fondo transparente.
  team: { maxSide: 512, targetBytes: 300 * 1024, keepAlpha: true },
  // El comprobante tiene que leerse bien.
  voucher: { maxSide: 2000, targetBytes: 1024 * 1024 },
};

const messageOf = (data: unknown) =>
  typeof data === "object" && data !== null && "message" in data && typeof data.message === "string"
    ? data.message
    : null;

/** Traduce el fallo a algo que la persona pueda resolver, en vez de "Network Error". */
const uploadError = (error: unknown, video: boolean) => {
  const what = video ? "el video" : "la imagen";
  if (isAxiosError(error)) {
    if (error.response) {
      if (error.response.status === 413) return video ? "El video supera 32 MB" : "La imagen supera 8 MB";
      return messageOf(error.response.data) ?? `No se pudo subir ${what}. Inténtalo de nuevo`;
    }
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return `Subir ${what} tardó demasiado. Revisa tu conexión o prueba con un archivo más liviano`;
    }
  }
  return `No se pudo subir ${what}. Revisa tu conexión o prueba con un archivo más liviano en JPG o PNG`;
};

/** Sube la imagen por la API y devuelve la URL pública. En broadcast también acepta video. */
export const uploadFile = async (
  file: File,
  folder: UploadFolder,
  options?: { video?: boolean },
) => {
  const video = options?.video === true && VIDEO_TYPES.includes(file.type);
  if (!IMAGE_TYPES.includes(file.type) && !video) {
    CustomToast.error(
      options?.video
        ? "Usa una imagen o un video MP4 o WEBM"
        : "Usa una imagen JPG, PNG, WEBP o GIF",
    );
    throw new Error("Formato no permitido");
  }
  // Una foto grande de celular se achica antes de medirla: así también pasa.
  const compression = video ? undefined : COMPRESSION[folder];
  const body = compression ? await compressImage(file, compression) : file;
  const max = video ? VIDEO_MAX_BYTES : MAX_BYTES;
  if (body.size > max) {
    const message = video ? "El video supera 32 MB" : "La imagen supera 8 MB";
    CustomToast.error(message);
    throw new Error(message);
  }

  try {
    const { data } = await axios.post<ApiResponse<{ url: string }>>(
      `/upload?folder=${folder}`,
      body,
      {
        headers: { "Content-Type": body.type },
        timeout: video ? 120000 : 60000,
        transformRequest: [(content) => content],
        // El aviso lo da uploadError, más claro que el genérico.
        quiet: true,
      },
    );
    return data.data.url;
  } catch (error) {
    const message = uploadError(error, video);
    CustomToast.error(message);
    throw new Error(message);
  }
};

export const uploadImageApi = (file: File) => uploadFile(file, "page");
