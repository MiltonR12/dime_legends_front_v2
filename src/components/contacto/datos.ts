/** Contenido de la pagina Contacto. Las redes estan en lib/comunidad y el horario en lib/horario. */

export const CORREO = "miltonaguilar142018@gmail.com"
export const UBICACION = "El Alto, La Paz, Bolivia"

export const PREGUNTAS = [
  {
    pregunta: "¿Cómo me inscribo?",
    respuesta: "Ve a la sección de torneos, selecciona el que te interese y sigue el proceso de inscripción.",
    enlace: { to: "/torneos", texto: "Ver torneos" },
  },
  {
    pregunta: "¿Hay torneos gratuitos?",
    respuesta: "Sí, organizamos tanto torneos gratuitos como de pago. Revisa la información de cada torneo.",
    enlace: { to: "/torneos?costo=gratis", texto: "Ver los gratuitos" },
  },
  {
    pregunta: "¿Qué juegos incluyen?",
    respuesta: "Principalmente Mobile Legends, pero también organizamos torneos de otros juegos populares.",
    enlace: { to: "/torneos", texto: "Buscar por juego" },
  },
]
