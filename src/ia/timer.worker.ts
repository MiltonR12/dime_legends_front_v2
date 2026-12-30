/** Un reloj aparte: el navegador frena los de la página cuando OBS la tapa. */
self.onmessage = ({ data }: MessageEvent<{ id: number; ms: number }>) => {
  setTimeout(() => self.postMessage(data.id), data.ms)
}
