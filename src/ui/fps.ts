const WINDOW = 0.5;

/** Quadros divididos pelo tempo, em janelas de meio segundo. A média de 1/dt infla o resultado. */
export function createFpsMeter(): (frameDt: number) => number {
  let frames = 0;
  let elapsed = 0;
  let fps = 0;
  return (frameDt) => {
    frames++;
    elapsed += frameDt;
    if (elapsed >= WINDOW) {
      fps = frames / elapsed;
      frames = 0;
      elapsed = 0;
    }
    return fps;
  };
}
