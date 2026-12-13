// The source and its inset share a single coordinate system. The two leader
// lines are common external tangents, so neither line crosses a circle.
export const lens = { x: 565, y: 170, r: 124 };

export function optics(x: number, y: number, zoom: number) {
  const { x: cx, y: cy, r: R } = lens;
  const dx = cx - x, dy = cy - y, r = R / zoom;
  const d = Math.hypot(dx, dy);
  const a = Math.atan2(dy, dx), b = Math.acos((r - R) / d);
  const line = (t: number) => {
    const u = Math.cos(t), v = Math.sin(t);
    return `M${x+r*u} ${y+r*v}L${cx+R*u} ${cy+R*v}`;
  };
  return {
    leaders: line(a+b) + line(a-b),
    ring: `translate(${x} ${y}) scale(${r})`,
    detail: `translate(${cx} ${cy}) scale(${zoom}) translate(${-x} ${-y})`,
  };
}
