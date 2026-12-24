import campeon from "@/assets/imgs/arte/escena-general.webp"
import guardian from "@/assets/imgs/arte/escena-shooter.webp"
import hechicero from "@/assets/imgs/arte/escena-moba.webp"
import comunidad from "@/assets/imgs/arte/nosotros-comunidad.webp"
import deathlex from "@/assets/imgs/arte/deathlex.webp"
import logo from "@/assets/imgs/logos/logomandar.png"

/** Contenido de la pagina Nosotros. El diseño vive en los componentes de esta carpeta. */

export const HISTORIA = [
  "Nuestra misión es dar una plataforma accesible y emocionante para organizar y jugar torneos de videojuegos.",
  "Creemos en el poder de los videojuegos para unir a las personas y crear comunidades apasionadas.",
  "Desde principiantes hasta profesionales, todos tienen un lugar aquí.",
]

export const CIFRAS = [
  { valor: 2500, nombre: "participantes" },
  { valor: 25, nombre: "juegos" },
  { valor: 5000, nombre: "integrantes" },
  { valor: 50, nombre: "creadores" },
]

export const VALORES = [
  { titulo: "Competencia justa", texto: "Promovemos la competencia limpia y el juego justo en todos nuestros torneos.", imagen: campeon, foco: "68% 20%" },
  { titulo: "Comunidad unida", texto: "Construimos una comunidad inclusiva donde todos los gamers son bienvenidos.", imagen: comunidad, foco: "50% 25%" },
  { titulo: "Seguridad primero", texto: "Cuidamos un ambiente seguro y libre de toxicidad para todos.", imagen: guardian, foco: "78% 15%" },
  { titulo: "Innovación constante", texto: "Mejoramos la plataforma sin parar, con nuevas herramientas para jugar y organizar.", imagen: hechicero, foco: "76% 15%" },
]

export type Creador = { nombre: string; rol: string; texto: string; especialidad: string; experiencia: string; imagen?: string }

export const CREADORES: Creador[] = [
  { nombre: "Dime Legends", rol: "Fundador y CEO", texto: "Visionario detrás de la plataforma, apasionado por crear la mejor experiencia gaming en Bolivia.", especialidad: "Estrategia y liderazgo", experiencia: "5+ años", imagen: logo },
  { nombre: "Deathlex", rol: "Director de torneos", texto: "Experto en organización de eventos esports, con amplia experiencia en competencias internacionales.", especialidad: "Gestión de torneos", experiencia: "4+ años", imagen: deathlex },
  { nombre: "GameMaster Pro", rol: "Desarrollador principal", texto: "Arquitecto de la plataforma que hace posible la experiencia Dime Legends.", especialidad: "Desarrollo", experiencia: "6+ años" },
  { nombre: "eSports Queen", rol: "Community manager", texto: "Mantiene viva a la comunidad y crea conexiones entre gamers.", especialidad: "Comunidad y marketing", experiencia: "3+ años" },
  { nombre: "Pro Gamer X", rol: "Consultor de juegos", texto: "Jugador profesional que nos ayuda a entender lo que necesita la comunidad competitiva.", especialidad: "Consultoría gaming", experiencia: "7+ años" },
  { nombre: "Tech Wizard", rol: "Especialista en streaming", texto: "Experto en transmisiones en vivo y producción de contenido para nuestros eventos.", especialidad: "Streaming y producción", experiencia: "4+ años" },
]

export const TESTIMONIOS = [
  { nombre: "Carlos Rodríguez", rol: "Capitán de equipo", juego: "Mobile Legends", texto: "Dime Legends ha revolucionado la forma en que participamos en torneos. La plataforma es intuitiva y los premios son increíbles." },
  { nombre: "Ana Martínez", rol: "Streamer", juego: "Free Fire", texto: "Como creadora de contenido, valoro mucho la profesionalidad. Los torneos están bien organizados y siempre hay buena comunicación." },
  { nombre: "Miguel López", rol: "Jugador profesional", juego: "PUBG Mobile", texto: "La variedad de torneos y la calidad de la organización es excepcional. Es mi plataforma favorita para competir." },
  { nombre: "Sofia Vargas", rol: "Organizadora de equipos", juego: "Call of Duty", texto: "Gestionar mi equipo nunca fue tan fácil. Las herramientas nos permiten enfocarnos en lo que importa: ganar." },
  { nombre: "Diego Fernández", rol: "Jugador amateur", juego: "Clash Royale", texto: "Empecé como amateur y he mejorado muchísimo. La comunidad es increíble y siempre hay alguien dispuesto a ayudar." },
]
