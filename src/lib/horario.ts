const HORA = 3_600_000

export const APERTURA = 9
export const CIERRE = 18

/** Estado de atencion segun la hora de Bolivia: lunes a viernes, sin contar feriados. */
export function atencion(ahora: Date) {
  // Bolivia es UTC-4 todo el año; se resta y se lee en UTC para no depender de la zona del visitante
  const local = new Date(ahora.getTime() - 4 * HORA)
  const dia = local.getUTCDay()
  const hora = local.getUTCHours()
  const laborable = dia >= 1 && dia <= 5
  const abierto = laborable && hora >= APERTURA && hora < CIERRE

  let texto = `Abrimos mañana a las ${APERTURA}:00`
  if (abierto) texto = `Atendemos hasta las ${CIERRE}:00`
  else if (laborable && hora < APERTURA) texto = `Abrimos hoy a las ${APERTURA}:00`
  else if (dia === 5 || dia === 6) texto = `Abrimos el lunes a las ${APERTURA}:00`

  return {
    hora,
    hh: String(hora).padStart(2, "0"),
    mm: String(local.getUTCMinutes()).padStart(2, "0"),
    laborable,
    abierto,
    texto,
  }
}
