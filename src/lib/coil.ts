// The signature motif: nested hexagons, each turned a little more than the one
// around it. With no twist they are a rigid grid; twisted, they coil into a jalebi.
// Every line stays straight throughout.

const COS30 = Math.cos(Math.PI / 6);
const SHRINK = 0.925;
const COUNT = 38;

/** Path data for hexagons of circumradius 98, twisted by the given degrees per step. */
export function coil(twist: number) {
  const step = (twist * Math.PI) / 180;
  // Beyond a small twist, shrink just enough to keep each hexagon inside its parent.
  const scale = Math.min(SHRINK, COS30 / Math.cos(Math.PI / 6 - step));
  const rings = Array.from({ length: COUNT }, (_, i) =>
    Array.from({ length: 6 }, (_, k) => {
      const a = (k * Math.PI) / 3 + i * step;
      const r = 98 * scale ** i;
      return `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
    }));
  /** One of the six sides, filled from the rim to the centre. */
  const blade = (side: number) => rings.slice(1).map((ring, i) =>
    `M${rings[i][side]}L${rings[i][side + 1]}L${ring[side + 1]}L${ring[side]}Z`).join('');
  return {
    hexes: rings.map((ring) => `M${ring.join('L')}Z`).join(''),
    blades: blade(0) + blade(3), // two arms, as in the logo
  };
}
