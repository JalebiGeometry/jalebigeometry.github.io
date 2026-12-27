// The signature motif: nested hexagons, each turned a little more than the one
// around it. With no twist they are a rigid grid; twisted, they coil into a jalebi.

const COS30 = Math.cos(Math.PI / 6);

/** Path data for hexagons of circumradius 98, twisted by the given degrees per step. */
export function coil(twist: number, { shrink = 0.925, count = 38 } = {}) {
  const step = (twist * Math.PI) / 180;
  // Beyond a small twist, shrink just enough to keep each hexagon inside its parent.
  const scale = Math.min(shrink, COS30 / Math.cos(Math.PI / 6 - step));
  const arms: string[][] = Array.from({ length: 6 }, () => []);
  let hexes = '';
  for (let i = 0, r = 98; i < count; i++, r *= scale) {
    const points = arms.map((arm, k) => {
      const a = (k * Math.PI) / 3 + i * step;
      const p = `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
      arm.push(p);
      return p;
    });
    hexes += `M${points.join('L')}Z`;
  }
  // Two opposite arms, as in the logo.
  return { hexes, arms: [arms[0], arms[3]].map((arm) => `M${arm.join('L')}`).join('') };
}
