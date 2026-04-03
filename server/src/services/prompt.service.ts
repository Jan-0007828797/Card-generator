import type { CardDefinition } from '../types/index.js';

export function getTier(value: number): 'S' | 'A' | 'B' | 'C' {
  if (value >= 12000) return 'S';
  if (value >= 8000) return 'A';
  if (value >= 5000) return 'B';
  return 'C';
}

export function buildPrompt(card: CardDefinition): string {
  const tier = getTier(card.value);

  const tierDescription = {
    S: 'world-class facility, ultra modern, large scale, cinematic lighting, high automation, perfect condition',
    A: 'modern, efficient, clean, partial automation, premium but not top-tier',
    B: 'average, functional, moderate wear, realistic mid-tier operation',
    C: 'outdated, inefficient, visible wear, lower quality, still realistic'
  }[tier];

  const typeDescription = {
    Industry: 'factory, production lines, robotics, clean structures, steel, automation, no cars, no transport focus',
    Mining: 'excavation, heavy machinery, raw materials, rough terrain, depth, mass',
    Agriculture: 'fields, crops, irrigation, farming systems, natural environment, organized land, drones only if value tier supports it'
  }[card.type];

  const shapeLanguage = {
    Industry: 'geometric, sharp, vertical, structured',
    Mining: 'irregular, heavy, deep, asymmetrical',
    Agriculture: 'organic, horizontal, open, natural'
  }[card.type];

  const color = {
    Industry: 'deep blue',
    Mining: 'dark brown',
    Agriculture: 'rich green'
  }[card.type];

  return [
    'Create only ONE standalone artwork image for a board game card.',
    'Do not create multiple cards. Do not create a grid. Do not include text, icons, or UI overlays.',
    `Continent: ${card.continent}.`,
    `Investment type: ${card.type}.`,
    `Card value: ${card.value} USD.`,
    `Visual quality tier: ${tierDescription}.`,
    `Scene requirements: ${typeDescription}.`,
    `Shape language: ${shapeLanguage}.`,
    `Dominant tint and lighting accents: ${color}.`,
    'Style: realistic, premium board game quality, cinematic lighting, clean composition, highly readable at small size.',
    'Important: this image will be placed inside a deterministic card layout later, so leave safe margins and keep the focal scene centered.'
  ].join(' ');
}
