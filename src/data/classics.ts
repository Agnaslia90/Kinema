import type { Lang } from '@/i18n/strings';

export type Card = {
  id: string;
  year: number;
  difficulty: 'easy' | 'medium' | 'hard';
  title: Record<Lang, string>;
  forbidden: Record<Lang, [string, string, string, string]>;
};

// Titles are the ones used in Spain and in English-speaking countries.
export const classics: Card[] = [
  { id: 'back-to-the-future', year: 1985, difficulty: 'easy', title: { es: 'Regreso al futuro', en: 'Back to the Future' }, forbidden: { es: ['DeLorean', 'Tiempo', 'Marty', 'Viaje'], en: ['DeLorean', 'Time', 'Marty', 'Travel'] } },
  { id: 'titanic', year: 1997, difficulty: 'easy', title: { es: 'Titanic', en: 'Titanic' }, forbidden: { es: ['Barco', 'Iceberg', 'Hundir', 'Rose'], en: ['Ship', 'Iceberg', 'Sink', 'Rose'] } },
  { id: 'jurassic-park', year: 1993, difficulty: 'easy', title: { es: 'Parque Jurásico', en: 'Jurassic Park' }, forbidden: { es: ['Dinosaurio', 'Isla', 'Mosquito', 'Parque'], en: ['Dinosaur', 'Island', 'Mosquito', 'Park'] } },
  { id: 'the-lion-king', year: 1994, difficulty: 'easy', title: { es: 'El rey león', en: 'The Lion King' }, forbidden: { es: ['Simba', 'Sabana', 'Rey', 'Padre'], en: ['Simba', 'Savannah', 'King', 'Father'] } },
  { id: 'jaws', year: 1975, difficulty: 'easy', title: { es: 'Tiburón', en: 'Jaws' }, forbidden: { es: ['Mar', 'Playa', 'Pez', 'Morder'], en: ['Sea', 'Beach', 'Fish', 'Bite'] } },
  { id: 'et', year: 1982, difficulty: 'easy', title: { es: 'E.T., el extraterrestre', en: 'E.T. the Extra-Terrestrial' }, forbidden: { es: ['Bicicleta', 'Casa', 'Dedo', 'Luna'], en: ['Bike', 'Home', 'Finger', 'Moon'] } },
  { id: 'toy-story', year: 1995, difficulty: 'easy', title: { es: 'Toy Story', en: 'Toy Story' }, forbidden: { es: ['Juguete', 'Woody', 'Buzz', 'Vaquero'], en: ['Toy', 'Woody', 'Buzz', 'Cowboy'] } },
  { id: 'star-wars', year: 1977, difficulty: 'easy', title: { es: 'La guerra de las galaxias', en: 'Star Wars' }, forbidden: { es: ['Espada', 'Fuerza', 'Vader', 'Espacio'], en: ['Sword', 'Force', 'Vader', 'Space'] } },
  { id: 'home-alone', year: 1990, difficulty: 'easy', title: { es: 'Solo en casa', en: 'Home Alone' }, forbidden: { es: ['Navidad', 'Niño', 'Ladrones', 'Trampas'], en: ['Christmas', 'Kid', 'Burglars', 'Traps'] } },
  { id: 'the-matrix', year: 1999, difficulty: 'medium', title: { es: 'Matrix', en: 'The Matrix' }, forbidden: { es: ['Pastilla', 'Neo', 'Gafas', 'Simulación'], en: ['Pill', 'Neo', 'Sunglasses', 'Simulation'] } },
  { id: 'ghostbusters', year: 1984, difficulty: 'easy', title: { es: 'Los cazafantasmas', en: 'Ghostbusters' }, forbidden: { es: ['Fantasma', 'Cazar', 'Nueva York', 'Malvavisco'], en: ['Ghost', 'Bust', 'New York', 'Marshmallow'] } },
  { id: 'grease', year: 1978, difficulty: 'easy', title: { es: 'Grease', en: 'Grease' }, forbidden: { es: ['Instituto', 'Bailar', 'Danny', 'Sandy'], en: ['High school', 'Dance', 'Danny', 'Sandy'] } },
  { id: 'forrest-gump', year: 1994, difficulty: 'medium', title: { es: 'Forrest Gump', en: 'Forrest Gump' }, forbidden: { es: ['Correr', 'Bombones', 'Banco', 'Jenny'], en: ['Run', 'Chocolates', 'Bench', 'Jenny'] } },
  { id: 'the-godfather', year: 1972, difficulty: 'medium', title: { es: 'El padrino', en: 'The Godfather' }, forbidden: { es: ['Mafia', 'Familia', 'Corleone', 'Oferta'], en: ['Mafia', 'Family', 'Corleone', 'Offer'] } },
  { id: 'harry-potter', year: 2001, difficulty: 'easy', title: { es: 'Harry Potter y la piedra filosofal', en: "Harry Potter and the Philosopher's Stone" }, forbidden: { es: ['Mago', 'Varita', 'Escuela', 'Gafas'], en: ['Wizard', 'Wand', 'School', 'Glasses'] } },
  { id: 'lord-of-the-rings', year: 2001, difficulty: 'medium', title: { es: 'El señor de los anillos', en: 'The Lord of the Rings' }, forbidden: { es: ['Anillo', 'Hobbit', 'Frodo', 'Mago'], en: ['Ring', 'Hobbit', 'Frodo', 'Wizard'] } },
  { id: 'finding-nemo', year: 2003, difficulty: 'easy', title: { es: 'Buscando a Nemo', en: 'Finding Nemo' }, forbidden: { es: ['Pez', 'Payaso', 'Dory', 'Océano'], en: ['Fish', 'Clown', 'Dory', 'Ocean'] } },
  { id: 'shrek', year: 2001, difficulty: 'easy', title: { es: 'Shrek', en: 'Shrek' }, forbidden: { es: ['Ogro', 'Verde', 'Asno', 'Princesa'], en: ['Ogre', 'Green', 'Donkey', 'Princess'] } },
  { id: 'pulp-fiction', year: 1994, difficulty: 'hard', title: { es: 'Pulp Fiction', en: 'Pulp Fiction' }, forbidden: { es: ['Tarantino', 'Baile', 'Maletín', 'Hamburguesa'], en: ['Tarantino', 'Dance', 'Briefcase', 'Burger'] } },
  { id: 'the-shining', year: 1980, difficulty: 'medium', title: { es: 'El resplandor', en: 'The Shining' }, forbidden: { es: ['Hotel', 'Nieve', 'Hacha', 'Gemelas'], en: ['Hotel', 'Snow', 'Axe', 'Twins'] } },
  { id: 'pretty-woman', year: 1990, difficulty: 'medium', title: { es: 'Pretty Woman', en: 'Pretty Woman' }, forbidden: { es: ['Compras', 'Hollywood', 'Millonario', 'Vestido'], en: ['Shopping', 'Hollywood', 'Millionaire', 'Dress'] } },
  { id: 'dirty-dancing', year: 1987, difficulty: 'medium', title: { es: 'Dirty Dancing', en: 'Dirty Dancing' }, forbidden: { es: ['Bailar', 'Verano', 'Sandía', 'Baby'], en: ['Dance', 'Summer', 'Watermelon', 'Baby'] } },
  { id: 'indiana-jones', year: 1981, difficulty: 'medium', title: { es: 'En busca del arca perdida', en: 'Raiders of the Lost Ark' }, forbidden: { es: ['Látigo', 'Sombrero', 'Arqueólogo', 'Serpientes'], en: ['Whip', 'Hat', 'Archaeologist', 'Snakes'] } },
  { id: 'the-terminator', year: 1984, difficulty: 'medium', title: { es: 'Terminator', en: 'The Terminator' }, forbidden: { es: ['Robot', 'Futuro', 'Volveré', 'Sarah'], en: ['Robot', 'Future', "I'll be back", 'Sarah'] } },
  { id: 'frozen', year: 2013, difficulty: 'easy', title: { es: 'Frozen', en: 'Frozen' }, forbidden: { es: ['Hielo', 'Hermanas', 'Olaf', 'Elsa'], en: ['Ice', 'Sisters', 'Olaf', 'Elsa'] } },
  { id: 'the-sixth-sense', year: 1999, difficulty: 'medium', title: { es: 'El sexto sentido', en: 'The Sixth Sense' }, forbidden: { es: ['Muertos', 'Niño', 'Psicólogo', 'Ver'], en: ['Dead', 'Boy', 'Psychologist', 'See'] } },
  { id: 'mrs-doubtfire', year: 1993, difficulty: 'medium', title: { es: 'Señora Doubtfire', en: 'Mrs. Doubtfire' }, forbidden: { es: ['Niñera', 'Disfraz', 'Padre', 'Divorcio'], en: ['Nanny', 'Disguise', 'Father', 'Divorce'] } },
  { id: 'the-wizard-of-oz', year: 1939, difficulty: 'medium', title: { es: 'El mago de Oz', en: 'The Wizard of Oz' }, forbidden: { es: ['Dorothy', 'Zapatos', 'Camino', 'Bruja'], en: ['Dorothy', 'Shoes', 'Road', 'Witch'] } },
  { id: 'ratatouille', year: 2007, difficulty: 'easy', title: { es: 'Ratatouille', en: 'Ratatouille' }, forbidden: { es: ['Rata', 'Cocinero', 'París', 'Restaurante'], en: ['Rat', 'Chef', 'Paris', 'Restaurant'] } },
  { id: 'top-gun', year: 1986, difficulty: 'medium', title: { es: 'Top Gun', en: 'Top Gun' }, forbidden: { es: ['Piloto', 'Avión', 'Tom Cruise', 'Maverick'], en: ['Pilot', 'Plane', 'Tom Cruise', 'Maverick'] } },
];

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
  { id: 'spanish', nameKey: 'deck.spanish', shortKey: 'deck.spanish', cards: [], locked: true },
];

/** The deck a card belongs to (the first, if it is in several). */
export function deckOfCard(cardId: string): DeckInfo | undefined {
  return decks.find((d) => d.cards.some((c) => c.id === cardId));
}

export const cardsById: Record<string, Card> = Object.fromEntries(
  decks.flatMap((d) => d.cards).map((c) => [c.id, c]),
);
