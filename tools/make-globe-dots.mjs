// Builds public/img/globe-dots.bin: one dot per H3 hexagon (resolution 3) over land.
// Run once with: node tools/make-globe-dots.mjs   (land data: Natural Earth via world-atlas, public domain)
// File format: Int16 pairs [lat*100, lng*100], little-endian.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { polygonToCells, cellToLatLng } from 'h3-js';
import { geoContains } from 'd3-geo';

const require = createRequire(import.meta.url);
const topo = require('world-atlas/land-110m.json');
const land = feature(topo, topo.objects.land);
const RES = 3;
const cells = new Set();
const polys = land.features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates));
for (const poly of polys) {
  // very wide polygons (Antarctica, Russia): test each H3 cell with a spherical point-in-polygon check
  const lngs = poly[0].map((p) => p[0]);
  const min = Math.min(...lngs), max = Math.max(...lngs);
  if (max - min < 170) { polygonToCells(poly, RES, true).forEach((c) => cells.add(c)); continue; }
  for (let a = -180; a < 180; a += 60) {
    for (const c of polygonToCells([[[a, -89.9], [a + 60, -89.9], [a + 60, 89.9], [a, 89.9], [a, -89.9]]], RES, true)) {
      const [lat, lng] = cellToLatLng(c);
      if (geoContains({ type: 'Polygon', coordinates: poly }, [lng, lat])) cells.add(c);
    }
  }
}
const out = new Int16Array(cells.size * 2);
let i = 0;
for (const c of cells) { const [lat, lng] = cellToLatLng(c); out[i++] = Math.round(lat * 100); out[i++] = Math.round(lng * 100); }
writeFileSync(new URL('../public/img/globe-dots.bin', import.meta.url), Buffer.from(out.buffer));
console.log(`${cells.size} dots, ${out.byteLength} bytes`);
