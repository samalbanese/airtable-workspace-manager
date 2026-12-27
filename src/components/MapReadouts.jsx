import React from 'react';

// Each bar is a base, in sidebar order. Group large workspaces into at most 24 bins.
function Distribution({ bases, field }) {
  const count = Math.min(24, bases.length);
  const bins = Array.from({ length: count }, () => ({ value: 0, names: [] }));
  bases.forEach((base, index) => {
    const bin = bins[Math.floor((index * count) / bases.length)];
    bin.value += base[field] || 0;
    bin.names.push(base.name);
  });
  const peak = Math.max(1, ...bins.map((bin) => bin.value));
  return (
    <div className="distribution" aria-hidden="true">
      {bins.map(({ value, names }, i) => (
        <i
          key={i}
          title={`${names.length <= 3 ? names.join(' + ') : names.length + ' bases'} · ${value} ${field === 'tableCount' ? 'tables' : 'fields'}`}
          style={{ height: (100 * value) / peak + '%' }}
        />
      ))}
    </div>
  );
}

function Dial({ value, total }) {
  return (
    <svg className="dial" viewBox="0 0 48 48" fill="none" strokeWidth="5" aria-hidden="true">
      <circle cx="24" cy="24" r="18" stroke="#2c394a" />
      <circle
        cx="24"
        cy="24"
        r="18"
        pathLength="100"
        stroke="currentColor"
        strokeDasharray={`${total ? (100 * value) / total : 0} 100`}
        transform="rotate(-90 24 24)"
      />
      <circle cx="24" cy="24" r="11" stroke="currentColor" strokeWidth="2" strokeDasharray="1 3.32" />
    </svg>
  );
}

function Readout({ label, value, note, children }) {
  return (
    <div className="readout">
      <div>
        <dt>{label}</dt>
        <dd>
          <strong>{value.toLocaleString()}</strong>
          <span>{note}</span>
        </dd>
      </div>
      {children}
    </div>
  );
}

export const MapReadouts = React.memo(function MapReadouts({ bases, relationships }) {
  const connected = new Set();
  let confirmed = 0;
  for (const rel of relationships) {
    connected.add(rel.sourceBaseId);
    connected.add(rel.targetBaseId);
    if (rel.confidence === 'confirmed') confirmed++;
  }
  const tables = bases.reduce((total, base) => total + (base.tableCount || 0), 0);
  const fields = bases.reduce((total, base) => total + (base.fieldCount || 0), 0);
  return (
    <dl className="map-readouts" aria-label="Map totals">
      <Readout label="Bases" value={bases.length} note={`${connected.size} connected`}>
        <Dial value={connected.size} total={bases.length} />
      </Readout>
      <Readout
        label="Tables"
        value={tables}
        note={bases.length ? `${(tables / bases.length).toFixed(1)} per base` : ''}
      >
        <Distribution bases={bases} field="tableCount" />
      </Readout>
      <Readout label="Fields" value={fields} note={tables ? `${(fields / tables).toFixed(1)} per table` : ''}>
        <Distribution bases={bases} field="fieldCount" />
      </Readout>
      <Readout label="Connections" value={relationships.length} note={`${confirmed} confirmed`}>
        <Dial value={confirmed} total={relationships.length} />
      </Readout>
    </dl>
  );
});
