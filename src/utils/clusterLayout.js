// Reserve a label-sized cell per base. Start the busiest bases near the center,
// then swap pairs whenever that shortens the links between related bases.
// Bound the search for large graphs, where the initial placement alone is used.
export function clusterPositions(bases, relationships) {
  const links = new Map(bases.map(({ id }) => [id, new Set()]));
  for (const { sourceBaseId, targetBaseId } of relationships) {
    links.get(sourceBaseId).add(targetBaseId);
    links.get(targetBaseId).add(sourceBaseId);
  }
  const ids = [...links.keys()].sort((a, b) => links.get(b).size - links.get(a).size);
  const columns = Math.ceil(Math.sqrt(ids.length * 1.55));
  const rows = Math.ceil(ids.length / columns);
  const cells = ids
    .map((_, i) => {
      const row = Math.floor(i / columns);
      const width = Math.min(columns, ids.length - row * columns);
      const x = (i % columns) - (width - 1) / 2;
      const y = row - (rows - 1) / 2;
      return { x, y };
    })
    .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
  let positions;
  function cost(id, point, skip) {
    let sum = 0;
    for (const neighbor of links.get(id)) {
      if (neighbor === skip) continue;
      const other = positions.get(neighbor);
      const dx = Math.abs(point.x - other.x);
      const dy = Math.abs(point.y - other.y);
      // A long line aligned with a row or column would pass through another base.
      sum +=
        dx * dx + dy * dy + ((dx === 0 && dy > 1) || (dy === 0 && dx > 1) || (dx === dy && dx > 1) ? 16 : 0);
    }
    return sum;
  }
  // Try a few starting points on small maps to avoid long, crossing links.
  let bestScore = Infinity;
  let best;
  const attempts = ids.length <= 48 && relationships.length <= 90 ? 10 : 1;
  for (let start = 0; start < attempts; start++) {
    positions = new Map(ids.map((id, i) => [id, cells[(i + start) % ids.length]]));
    if (ids.length <= 80 && relationships.length < 500) {
      for (let pass = 0; pass < 12; pass++) {
        let changed = false;
        for (let i = 0; i < ids.length; i++) {
          for (let j = i + 1; j < ids.length; j++) {
            const a = ids[i],
              b = ids[j];
            const p = positions.get(a),
              q = positions.get(b);
            if (cost(a, q, b) + cost(b, p, a) < cost(a, p, b) + cost(b, q, a)) {
              positions.set(a, q);
              positions.set(b, p);
              changed = true;
            }
          }
        }
        if (!changed) break;
      }
    }
    const score = ids.reduce((sum, id) => sum + cost(id, positions.get(id)), 0);
    if (score < bestScore) {
      bestScore = score;
      best = positions;
    }
  }
  return Object.fromEntries(
    ids.map((id) => {
      const { x, y } = best.get(id);
      return [id, { x: x * 130, y: y * 107 }];
    }),
  );
}
