import { tangle } from "@/lib/head";

/** The scribble from the hero, running out into one calm line. */
const path = (() => {
  const all: string[] = [], put = (x: number, y: number) => all.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  const N = 420; let x = 0, y = 0;
  for (let i = 0; i <= N; i++) { const u = i / N, k = 1 - Math.max(0, u - 0.6) * 1.9; [x, y] = tangle(u * 0.96, 0); x = 100 + x * k + Math.max(0, u - 0.6) * 170; y = 70 + y * k; put(x, y); }
  const x0 = x, y0 = y;
  for (let i = 1; i <= 120; i++) { const u = i / 120; put(x0 + u * (700 - x0), y0 + (70 - y0) * u + Math.sin(u * Math.PI * 5) * 13 * (1 - u)); }
  return `M${all.join("L")}`;
})();
export const Untangle = () => <svg className="untangle" viewBox="0 0 700 140" aria-hidden="true"><path d={path} pathLength={1} /></svg>;
