import axios from '@/lib/axios'
import { PSendContact } from './contact';

export const sendContactApi = async (data: PSendContact) => {
  try {
    // El correo sale por SMTP y puede pasar del limite general de 6 s
    const res = await axios.post("/email/send", data, { timeout: 20000 });
    const body = res.data;

    if (res.status === 200) {
      return {
        success: true,
        message: body.message,
        status: body.status,
        data: body.data,
      };
    } else {
      return {
        success: false,
        message: body.message,
        status: body.status,
        data: null,
      };
    }
  } catch (err: any) {
    if (err.response) {
      return {
        success: false,
        message: err.response.data.message,
        status: err.response.data.status,
        data: null,
      };
    } else {
      return {
        success: false,
        message: err.message || "Opps! Algo salió mal, intente más tarde.",
        status: "error",
        data: null,
      };
    }
  }
}