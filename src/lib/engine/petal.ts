import { canvas } from "./paint";

/** One petal, pale at its foot and darker at the rim. */
export const petal = (color: string, deep: string) => {
  const [c, x] = canvas(128, 128);
  const g = x.createRadialGradient(64, 116, 4, 64, 56, 78);
  g.addColorStop(0, "#f3d3b8");
  g.addColorStop(0.35, color);
  g.addColorStop(1, deep);
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(64, 124);
  x.bezierCurveTo(-8, 88, 4, 2, 52, 7);
  x.quadraticCurveTo(64, 14, 76, 7);
  x.bezierCurveTo(124, 2, 136, 88, 64, 124);
  x.fill();
  x.clip();
  x.strokeStyle = "rgb(70 0 25 / .12)";
  for (let i = -7; i <= 7; i++) { x.beginPath(); x.moveTo(64, 122); x.quadraticCurveTo(64 + i * 7, 70, 64 + i * 8, 4); x.stroke(); }
  return c;
};
