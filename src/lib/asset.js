// Adds a content hash to /css and /js links, so browsers fetch a file again as soon as it changes.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
export const asset = (p) => `${p}?v=${createHash('sha256').update(readFileSync(join(process.cwd(), 'public', p))).digest('hex').slice(0, 8)}`;
