import { classics, type Card } from './classics';
import { spanish } from './spanish';

export type DeckInfo = {
  id: string;
  nameKey: 'deck.classics' | 'deck.horror' | 'deck.animation' | 'deck.spanish';
  shortKey: 'deck.classicsShort' | 'deck.horror' | 'deck.animation' | 'deck.spanish';
  cards: Card[];
  locked: boolean;
};

export const decks: DeckInfo[] = [
  { id: 'classics', nameKey: 'deck.classics', shortKey: 'deck.classicsShort', cards: classics, locked: false },
  { id: 'horror', nameKey: 'deck.horror', shortKey: 'deck.horror', cards: [], locked: true },
  { id: 'animation', nameKey: 'deck.animation', shortKey: 'deck.animation', cards: [], locked: true },
  { id: 'spanish', nameKey: 'deck.spanish', shortKey: 'deck.spanish', cards: spanish, locked: false },
];

/** The deck a card belongs to (the first, if it is in several). */
export function deckOfCard(cardId: string): DeckInfo | undefined {
  return decks.find((d) => d.cards.some((c) => c.id === cardId));
}

export const cardsById: Record<string, Card> = Object.fromEntries(
  decks.flatMap((d) => d.cards).map((c) => [c.id, c]),
);
