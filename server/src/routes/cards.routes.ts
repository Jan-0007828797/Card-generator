import { Router } from 'express';
import { listCards } from '../services/cards.service.js';

export const cardsRouter = Router();

cardsRouter.get('/', (_req, res) => {
  res.json({ cards: listCards() });
});
