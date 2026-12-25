import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');
const svg = readFileSync(resolve(root, 'public/brand/og-image.svg'));
await sharp(svg, { density: 144 }).png({ compressionLevel: 9 }).toFile(resolve(root, 'public/brand/og-image.png'));
console.log('Generated public/brand/og-image.png');
