// Ordered shelf-browse grid, 5 per row on desktop (V1 arrangement).
// `file` is the tile image in public/shelf-screenshots/. Shelf tiles are A1
// captures made by scripts/capture-shelf-tiles.mjs; the promo image is artwork.
// shelfId: null = non-clickable (no product data yet).
// Plain module (no Vite APIs) so the capture script can import it from Node.
export const PROMO_FILE = 'Adelaide University.png'

export const SCREENS = [
  { file: 'Adelaide University.png',  label: 'Adelaide University',  shelfId: null },
  { file: 'Cold and Flu 1.png',       label: 'Cold & Flu 1',         shelfId: 'cold-and-flu-1' },
  { file: 'Cold and Flu 2.png',       label: 'Cold & Flu 2',         shelfId: 'cold-and-flu-2' },
  { file: 'ENT.png',                  label: 'Ear, Nose & Throat',   shelfId: 'ent' },
  { file: 'Eyes.png',                 label: 'Eyes',                 shelfId: 'eyes' },
  { file: 'Gastrointestinal.png',     label: 'Gastrointestinal 1',   shelfId: 'gastrointestinal-1' },
  { file: 'Gastrointestinal 2.png',   label: 'Gastrointestinal 2',   shelfId: 'gastrointestinal-2' },
  { file: 'Gastrointestinal 3.png',   label: 'Gastrointestinal 3',   shelfId: 'gastrointestinal-3' },
  { file: 'Hayfever.png',             label: 'Hayfever',             shelfId: 'hayfever' },
  { file: 'Pain Management.png',      label: 'Pain Management 1',    shelfId: 'pain-management-1' },
  { file: 'Pain Management 2.png',    label: 'Pain Management 2',    shelfId: 'pain-management-2' },
  { file: 'Skin 1.png',               label: 'Skin 1',               shelfId: 'skin-1' },
  { file: 'Skin 2.png',               label: 'Skin 2',               shelfId: 'skin-2' },
  { file: 'Skin 3.png',               label: 'Skin 3',               shelfId: null },
  { file: 'Smoking Cessation.png',    label: 'Smoking Cessation',    shelfId: 'smoking-cessation' },
  { file: 'Urinary.png',              label: 'Urinary',              shelfId: null },
  { file: 'S3 - Fridge.png',          label: 'S3 — Fridge',          shelfId: 'fridge' },
  { file: 'S3 - b.png',               label: 'S3 — B',               shelfId: 's3-a' },
  { file: 'S3 - c.png',               label: 'S3 — C',               shelfId: 's3-b' },
  { file: 'S3 - d.png',               label: 'S3 — D',               shelfId: 's3-c' },
  { file: 'S3 - e.png',               label: 'S3 — E',               shelfId: 's3-d' },
]
