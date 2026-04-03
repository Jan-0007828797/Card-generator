import cards from '../data/cards.json' with { type: 'json' };
import type { CardDefinition } from '../types/index.js';

const allCards = cards as CardDefinition[];

export function listCards(): CardDefinition[] {
  return allCards;
}

export function getCard(cardId: string): CardDefinition {
  const card = allCards.find((item) => item.id === cardId);
  if (!card) {
    throw new Error(`Card not found: ${cardId}`);
  }
  return card;
}

export function getBatch(batchNumber: number, batchSize = 6): CardDefinition[] {
  const start = (batchNumber - 1) * batchSize;
  return allCards.slice(start, start + batchSize);
}
