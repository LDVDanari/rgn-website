// Planets on the holotable map. x/y are positions on the galactic disc
// (-1..1, core at 0,0). Add or move planets freely; the map is stylized.
export type Planet = { key: string; name: string; region: string; x: number; y: number; color: string };

export const planets: Planet[] = [
  { key: 'coruscant', name: 'Coruscant', region: 'Core Worlds', x: 0.05, y: -0.08, color: '#f5c76b' },
  { key: 'kamino', name: 'Kamino', region: 'Wild Space', x: 0.78, y: 0.3, color: '#6fb3d9' },
  { key: 'geonosis', name: 'Geonosis', region: 'Outer Rim', x: 0.55, y: 0.62, color: '#d0874a' },
  { key: 'ryloth', name: 'Ryloth', region: 'Outer Rim', x: 0.62, y: 0.12, color: '#c9a36a' },
  { key: 'christophsis', name: 'Christophsis', region: 'Outer Rim', x: 0.7, y: -0.32, color: '#9fe0f0' },
  { key: 'umbara', name: 'Umbara', region: 'Expansion Region', x: -0.42, y: -0.48, color: '#5b4f8f' },
  { key: 'mandalore', name: 'Mandalore', region: 'Outer Rim', x: -0.58, y: 0.08, color: '#a8b3a0' },
  { key: 'felucia', name: 'Felucia', region: 'Outer Rim', x: 0.42, y: -0.6, color: '#8fd06a' },
  { key: 'utapau', name: 'Utapau', region: 'Outer Rim', x: 0.3, y: 0.78, color: '#c7b38a' },
  { key: 'kashyyyk', name: 'Kashyyyk', region: 'Mid Rim', x: -0.3, y: 0.42, color: '#4f9a5a' },
  { key: 'mygeeto', name: 'Mygeeto', region: 'Outer Rim', x: -0.72, y: -0.22, color: '#d9eef7' },
  { key: 'saleucami', name: 'Saleucami', region: 'Outer Rim', x: 0.18, y: 0.5, color: '#b98d6a' },
];

export const planetByKey = Object.fromEntries(planets.map((p) => [p.key, p]));
