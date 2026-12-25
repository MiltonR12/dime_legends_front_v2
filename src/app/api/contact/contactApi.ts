import axios from '@/lib/axios'
import type { ApiResponse } from '../response'
import type { PSendContact } from './contact'

export const sendContactApi = async (payload: PSendContact) => {
  // El correo sale por SMTP y puede pasar del limite general de 6 s
  await axios.post<ApiResponse>("/email/send", payload, { timeout: 20000 })
}
