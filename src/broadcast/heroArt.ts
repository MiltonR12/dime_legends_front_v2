import type { HeroCard } from "./types"

/** Personajes con imagen propia en public/heroes/v1. Los que falten siguen saliendo de su dirección original. */
const OWN = new Set(
  `
  aamon akai aldous alice alpha alucard angela argus arlott atlas aulus aurora badang balmond bane barats baxia
  beatrix belerick benedetta brody bruno carmilla cecilion chang-e chip chou cici claude clint cyclops diggie
  dori dyrroth edith esmeralda estes eudora fanny faramis floryn franco fredrinn freya gatotkaca gloo gord
  granger grock guinevere gusion hanabi hanzo harith harley hayabusa helcurt hilda hirara hylos irithel ixia
  jawhead johnson joy julian kadita kagura kaja kalea karina karrie khaleed khufra kimmy lancelot lapu-lapu
  layla leomord lesley ling lolita lukas lunox luo-yi lylia marcel martis masha mathilda melissa minotaur
  minsitthar miya moskov nana natalia natan nolan novaria obsidia odette paquito pharsa phoveus popol-and-kupa
  rafaela roger ruby saber selena silvanna sora sun suyou terizla thamuz tigreal uranus vale valentina valir
  vexana wanwan x-borg xavier yi-sun-shin yin yu-zhong yve zetian zhask zhuxin zilong
  `.trim().split(/\s+/),
)

const FOLDER = "/heroes/v1"

/**
 * Cambia las direcciones por las copias del sitio, que llegan por la red de Cloudflare y quedan en caché.
 * Si se reemplaza una imagen, va en una carpeta nueva (v2): las de v1 se guardan un año.
 */
export const withOwnArt = (hero: HeroCard): HeroCard =>
  OWN.has(hero.slug)
    ? { ...hero, iconUrl: `${FOLDER}/icono/${hero.slug}.webp`, portraitUrl: `${FOLDER}/retrato/${hero.slug}.webp`, artUrl: `${FOLDER}/arte/${hero.slug}.webp` }
    : hero
