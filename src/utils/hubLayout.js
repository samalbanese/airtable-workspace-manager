// Center the busiest base. Keep related neighbors together around the perimeter
// so their links follow short chords instead of crossing the center of the map.
export function hubPositions(bases, relationships) {
  const links = new Map(bases.map(({ id }) => [id, new Set()]));
  for (const { sourceBaseId: from, targetBaseId: to } of relationships) {
    links.get(from).add(to);
    links.get(to).add(from);
  }
  const byDegree = (a, b) => links.get(b).size - links.get(a).size;
  const [hub, ...rest] = [...links.keys()].sort(byDegree);
  // Start each branch at a leaf, so sibling bases land on either side of their parent.
  for (const id of rest) links.get(id).delete(hub);
  rest.sort((a, b) => (links.get(a).size || Infinity) - (links.get(b).size || Infinity));
  const pending = new Set(rest);
  const perimeter = [];
  for (const id of rest) {
    const stack = [id];
    while (stack.length) {
      const current = stack.pop();
      if (!pending.delete(current)) continue;
      perimeter.push(current);
      for (const next of links.get(current)) {
        if (pending.has(next)) stack.push(next);
      }
    }
  }

  const positions = { [hub]: { x: 0, y: 0 } };
  // Distribute by arc length so the short ends of the ellipse do not crowd labels.
  const scale = Math.max(0.65, perimeter.length / 14);
  const radiusX = 380 * scale;
  const radiusY = 205 * scale;
  const step = (2 * Math.PI) / 360;
  const arc = [0];
  for (let i = 1; i <= 360; i++) {
    const t = (i - 0.5) * step;
    arc.push(arc[i - 1] + Math.hypot(radiusX * Math.sin(t), radiusY * Math.cos(t)));
  }
  perimeter.forEach((id, i) => {
    const angle = step * arc.findIndex((length) => length >= (arc[360] * i) / perimeter.length);
    positions[id] = { x: radiusX * Math.cos(angle), y: radiusY * Math.sin(angle) };
  });
  return positions;
}
