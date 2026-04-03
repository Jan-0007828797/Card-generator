import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { env } from '../config/env.js';
import type { CardDefinition } from '../types/index.js';

const WIDTH = 744;
const HEIGHT = 1039;
const TOP_BAR = 120;
const BOTTOM_BAR = 126;
const FRAME = 22;

const TYPE_META = {
  Industry: { color: '#165DFF', icon: 'industry.svg' },
  Mining: { color: '#7A4A22', icon: 'mining.svg' },
  Agriculture: { color: '#16803C', icon: 'agriculture.svg' }
} as const;

const CONTINENT_MAP = {
  'North America': 'north-america.svg',
  'South America': 'south-america.svg',
  Africa: 'africa.svg',
  Europe: 'europe.svg',
  Asia: 'asia.svg',
  Australia: 'australia.svg'
} as const;

function moneyLabel(value: number): string {
  return `+ ${value.toLocaleString('en-US').replace(/,/g, ' ')} USD`;
}

async function loadSvg(relativePath: string): Promise<Buffer> {
  return fs.readFile(path.join(env.assetsDir, relativePath));
}

export async function renderCard(card: CardDefinition, artworkPath: string, outputPath: string): Promise<string> {
  const typeMeta = TYPE_META[card.type];
  const mapName = CONTINENT_MAP[card.continent];
  const mapSvg = await loadSvg(`continents/${mapName}`);
  const iconSvg = await loadSvg(`icons/${typeMeta.icon}`);

  const background = {
    create: {
      width: WIDTH,
      height: HEIGHT,
      channels: 4,
      background: '#0f1115'
    }
  };

  const topBarSvg = Buffer.from(`
    <svg width="${WIDTH}" height="${TOP_BAR}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${WIDTH}" height="${TOP_BAR}" fill="${typeMeta.color}" />
      <text x="50%" y="72" text-anchor="middle" font-size="48" font-family="Arial, Helvetica, sans-serif" font-weight="800" fill="#f5d47a">${moneyLabel(card.value)}</text>
    </svg>
  `);

  const bottomBarSvg = Buffer.from(`
    <svg width="${WIDTH}" height="${BOTTOM_BAR}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${WIDTH}" height="${BOTTOM_BAR}" fill="${typeMeta.color}" />
      <rect x="0" y="0" width="${WIDTH}" height="4" fill="#f5d47a" opacity="0.8"/>
    </svg>
  `);

  const frameSvg = Buffer.from(`
    <svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <rect x="${FRAME / 2}" y="${FRAME / 2}" width="${WIDTH - FRAME}" height="${HEIGHT - FRAME}" rx="28" ry="28" fill="none" stroke="${typeMeta.color}" stroke-width="${FRAME}" />
    </svg>
  `);

  const artworkHeight = HEIGHT - TOP_BAR - BOTTOM_BAR;
  const artworkTop = TOP_BAR;

  await sharp(background)
    .composite([
      { input: await sharp(artworkPath).resize({ width: WIDTH, height: artworkHeight, fit: 'cover' }).toBuffer(), top: artworkTop, left: 0 },
      { input: topBarSvg, top: 0, left: 0 },
      { input: bottomBarSvg, top: HEIGHT - BOTTOM_BAR, left: 0 },
      { input: await sharp(mapSvg).resize({ width: 110, height: 80, fit: 'contain' }).png().toBuffer(), top: HEIGHT - 98, left: 28 },
      { input: await sharp(iconSvg).resize({ width: 90, height: 90, fit: 'contain' }).png().toBuffer(), top: HEIGHT - 104, left: WIDTH - 122 },
      { input: frameSvg, top: 0, left: 0 }
    ])
    .png()
    .toFile(outputPath);

  return outputPath;
}
