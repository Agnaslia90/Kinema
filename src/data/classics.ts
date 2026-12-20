import type { Lang } from '@/i18n/strings';

export type Card = {
  id: string;
  year: number;
  difficulty: 'easy' | 'medium' | 'hard';
  title: Record<Lang, string>;
  forbidden: Record<Lang, [string, string, string, string]>;
  /** Its soundtrack or song is easy to recognise when hummed. */
  hum?: boolean;
};

// Titles are the ones used in Spain and in English-speaking countries.
export const classics: Card[] = [
  { id: 'back-to-the-future', hum: true, year: 1985, difficulty: 'easy', title: { es: 'Regreso al futuro', en: 'Back to the Future' }, forbidden: { es: ['DeLorean', 'Tiempo', 'Marty', 'Viaje'], en: ['DeLorean', 'Time', 'Marty', 'Travel'] } },
  { id: 'titanic', hum: true, year: 1997, difficulty: 'easy', title: { es: 'Titanic', en: 'Titanic' }, forbidden: { es: ['Barco', 'Iceberg', 'Hundir', 'Rose'], en: ['Ship', 'Iceberg', 'Sink', 'Rose'] } },
  { id: 'jurassic-park', hum: true, year: 1993, difficulty: 'easy', title: { es: 'Parque Jurásico', en: 'Jurassic Park' }, forbidden: { es: ['Dinosaurio', 'Isla', 'Mosquito', 'Parque'], en: ['Dinosaur', 'Island', 'Mosquito', 'Park'] } },
  { id: 'the-lion-king', hum: true, year: 1994, difficulty: 'easy', title: { es: 'El rey león', en: 'The Lion King' }, forbidden: { es: ['Simba', 'Sabana', 'Rey', 'Padre'], en: ['Simba', 'Savannah', 'King', 'Father'] } },
  { id: 'jaws', hum: true, year: 1975, difficulty: 'easy', title: { es: 'Tiburón', en: 'Jaws' }, forbidden: { es: ['Mar', 'Playa', 'Pez', 'Morder'], en: ['Sea', 'Beach', 'Fish', 'Bite'] } },
  { id: 'et', hum: true, year: 1982, difficulty: 'easy', title: { es: 'E.T., el extraterrestre', en: 'E.T. the Extra-Terrestrial' }, forbidden: { es: ['Bicicleta', 'Casa', 'Dedo', 'Luna'], en: ['Bike', 'Home', 'Finger', 'Moon'] } },
  { id: 'toy-story', hum: true, year: 1995, difficulty: 'easy', title: { es: 'Toy Story', en: 'Toy Story' }, forbidden: { es: ['Juguete', 'Woody', 'Buzz', 'Vaquero'], en: ['Toy', 'Woody', 'Buzz', 'Cowboy'] } },
  { id: 'star-wars', hum: true, year: 1977, difficulty: 'easy', title: { es: 'La guerra de las galaxias', en: 'Star Wars' }, forbidden: { es: ['Espada', 'Fuerza', 'Vader', 'Espacio'], en: ['Sword', 'Force', 'Vader', 'Space'] } },
  { id: 'home-alone', hum: true, year: 1990, difficulty: 'easy', title: { es: 'Solo en casa', en: 'Home Alone' }, forbidden: { es: ['Navidad', 'Niño', 'Ladrones', 'Trampas'], en: ['Christmas', 'Kid', 'Burglars', 'Traps'] } },
  { id: 'the-matrix', year: 1999, difficulty: 'medium', title: { es: 'Matrix', en: 'The Matrix' }, forbidden: { es: ['Pastilla', 'Neo', 'Gafas', 'Simulación'], en: ['Pill', 'Neo', 'Sunglasses', 'Simulation'] } },
  { id: 'ghostbusters', hum: true, year: 1984, difficulty: 'easy', title: { es: 'Los cazafantasmas', en: 'Ghostbusters' }, forbidden: { es: ['Fantasma', 'Cazar', 'Nueva York', 'Malvavisco'], en: ['Ghost', 'Bust', 'New York', 'Marshmallow'] } },
  { id: 'grease', hum: true, year: 1978, difficulty: 'easy', title: { es: 'Grease', en: 'Grease' }, forbidden: { es: ['Instituto', 'Bailar', 'Danny', 'Sandy'], en: ['High school', 'Dance', 'Danny', 'Sandy'] } },
  { id: 'forrest-gump', year: 1994, difficulty: 'medium', title: { es: 'Forrest Gump', en: 'Forrest Gump' }, forbidden: { es: ['Correr', 'Bombones', 'Banco', 'Jenny'], en: ['Run', 'Chocolates', 'Bench', 'Jenny'] } },
  { id: 'the-godfather', hum: true, year: 1972, difficulty: 'medium', title: { es: 'El padrino', en: 'The Godfather' }, forbidden: { es: ['Mafia', 'Familia', 'Corleone', 'Oferta'], en: ['Mafia', 'Family', 'Corleone', 'Offer'] } },
  { id: 'harry-potter', hum: true, year: 2001, difficulty: 'easy', title: { es: 'Harry Potter y la piedra filosofal', en: "Harry Potter and the Philosopher's Stone" }, forbidden: { es: ['Mago', 'Varita', 'Escuela', 'Gafas'], en: ['Wizard', 'Wand', 'School', 'Glasses'] } },
  { id: 'lord-of-the-rings', hum: true, year: 2001, difficulty: 'medium', title: { es: 'El señor de los anillos', en: 'The Lord of the Rings' }, forbidden: { es: ['Anillo', 'Hobbit', 'Frodo', 'Mago'], en: ['Ring', 'Hobbit', 'Frodo', 'Wizard'] } },
  { id: 'finding-nemo', year: 2003, difficulty: 'easy', title: { es: 'Buscando a Nemo', en: 'Finding Nemo' }, forbidden: { es: ['Pez', 'Payaso', 'Dory', 'Océano'], en: ['Fish', 'Clown', 'Dory', 'Ocean'] } },
  { id: 'shrek', hum: true, year: 2001, difficulty: 'easy', title: { es: 'Shrek', en: 'Shrek' }, forbidden: { es: ['Ogro', 'Verde', 'Asno', 'Princesa'], en: ['Ogre', 'Green', 'Donkey', 'Princess'] } },
  { id: 'pulp-fiction', hum: true, year: 1994, difficulty: 'hard', title: { es: 'Pulp Fiction', en: 'Pulp Fiction' }, forbidden: { es: ['Tarantino', 'Baile', 'Maletín', 'Hamburguesa'], en: ['Tarantino', 'Dance', 'Briefcase', 'Burger'] } },
  { id: 'the-shining', year: 1980, difficulty: 'medium', title: { es: 'El resplandor', en: 'The Shining' }, forbidden: { es: ['Hotel', 'Nieve', 'Hacha', 'Gemelas'], en: ['Hotel', 'Snow', 'Axe', 'Twins'] } },
  { id: 'pretty-woman', hum: true, year: 1990, difficulty: 'medium', title: { es: 'Pretty Woman', en: 'Pretty Woman' }, forbidden: { es: ['Compras', 'Hollywood', 'Millonario', 'Vestido'], en: ['Shopping', 'Hollywood', 'Millionaire', 'Dress'] } },
  { id: 'dirty-dancing', hum: true, year: 1987, difficulty: 'medium', title: { es: 'Dirty Dancing', en: 'Dirty Dancing' }, forbidden: { es: ['Bailar', 'Verano', 'Sandía', 'Baby'], en: ['Dance', 'Summer', 'Watermelon', 'Baby'] } },
  { id: 'indiana-jones', hum: true, year: 1981, difficulty: 'medium', title: { es: 'En busca del arca perdida', en: 'Raiders of the Lost Ark' }, forbidden: { es: ['Látigo', 'Sombrero', 'Arqueólogo', 'Serpientes'], en: ['Whip', 'Hat', 'Archaeologist', 'Snakes'] } },
  { id: 'the-terminator', hum: true, year: 1984, difficulty: 'medium', title: { es: 'Terminator', en: 'The Terminator' }, forbidden: { es: ['Robot', 'Futuro', 'Volveré', 'Sarah'], en: ['Robot', 'Future', "I'll be back", 'Sarah'] } },
  { id: 'frozen', hum: true, year: 2013, difficulty: 'easy', title: { es: 'Frozen', en: 'Frozen' }, forbidden: { es: ['Hielo', 'Hermanas', 'Olaf', 'Elsa'], en: ['Ice', 'Sisters', 'Olaf', 'Elsa'] } },
  { id: 'the-sixth-sense', year: 1999, difficulty: 'medium', title: { es: 'El sexto sentido', en: 'The Sixth Sense' }, forbidden: { es: ['Muertos', 'Niño', 'Psicólogo', 'Ver'], en: ['Dead', 'Boy', 'Psychologist', 'See'] } },
  { id: 'mrs-doubtfire', year: 1993, difficulty: 'medium', title: { es: 'Señora Doubtfire', en: 'Mrs. Doubtfire' }, forbidden: { es: ['Niñera', 'Disfraz', 'Padre', 'Divorcio'], en: ['Nanny', 'Disguise', 'Father', 'Divorce'] } },
  { id: 'the-wizard-of-oz', hum: true, year: 1939, difficulty: 'medium', title: { es: 'El mago de Oz', en: 'The Wizard of Oz' }, forbidden: { es: ['Dorothy', 'Zapatos', 'Camino', 'Bruja'], en: ['Dorothy', 'Shoes', 'Road', 'Witch'] } },
  { id: 'ratatouille', year: 2007, difficulty: 'easy', title: { es: 'Ratatouille', en: 'Ratatouille' }, forbidden: { es: ['Rata', 'Cocinero', 'París', 'Restaurante'], en: ['Rat', 'Chef', 'Paris', 'Restaurant'] } },
  { id: 'top-gun', hum: true, year: 1986, difficulty: 'medium', title: { es: 'Top Gun', en: 'Top Gun' }, forbidden: { es: ['Piloto', 'Avión', 'Tom Cruise', 'Maverick'], en: ['Pilot', 'Plane', 'Tom Cruise', 'Maverick'] } },
  { id: 'the-exorcist', hum: true, year: 1973, difficulty: 'medium', title: { es: 'El exorcista', en: 'The Exorcist' }, forbidden: { es: ['Demonio', 'Niña', 'Cura', 'Poseída'], en: ['Demon', 'Girl', 'Priest', 'Possessed'] } },
  { id: 'psycho', hum: true, year: 1960, difficulty: 'medium', title: { es: 'Psicosis', en: 'Psycho' }, forbidden: { es: ['Ducha', 'Motel', 'Madre', 'Hitchcock'], en: ['Shower', 'Motel', 'Mother', 'Hitchcock'] } },
  { id: 'the-silence-of-the-lambs', year: 1991, difficulty: 'medium', title: { es: 'El silencio de los corderos', en: 'The Silence of the Lambs' }, forbidden: { es: ['Hannibal', 'Caníbal', 'FBI', 'Clarice'], en: ['Hannibal', 'Cannibal', 'FBI', 'Clarice'] } },
  { id: 'alien', year: 1979, difficulty: 'medium', title: { es: 'Alien, el octavo pasajero', en: 'Alien' }, forbidden: { es: ['Nave', 'Espacio', 'Ripley', 'Monstruo'], en: ['Spaceship', 'Space', 'Ripley', 'Monster'] } },
  { id: 'rocky', hum: true, year: 1976, difficulty: 'easy', title: { es: 'Rocky', en: 'Rocky' }, forbidden: { es: ['Boxeo', 'Escaleras', 'Filadelfia', 'Adrian'], en: ['Boxing', 'Stairs', 'Philadelphia', 'Adrian'] } },
  { id: 'gladiator', hum: true, year: 2000, difficulty: 'easy', title: { es: 'Gladiator', en: 'Gladiator' }, forbidden: { es: ['Roma', 'Coliseo', 'Emperador', 'Máximo'], en: ['Rome', 'Colosseum', 'Emperor', 'Maximus'] } },
  { id: 'braveheart', year: 1995, difficulty: 'medium', title: { es: 'Braveheart', en: 'Braveheart' }, forbidden: { es: ['Escocia', 'Libertad', 'Falda', 'Wallace'], en: ['Scotland', 'Freedom', 'Kilt', 'Wallace'] } },
  { id: 'the-truman-show', year: 1998, difficulty: 'medium', title: { es: 'El show de Truman', en: 'The Truman Show' }, forbidden: { es: ['Cámaras', 'Televisión', 'Reality', 'Jim Carrey'], en: ['Cameras', 'TV', 'Reality show', 'Jim Carrey'] } },
  { id: 'the-mask', year: 1994, difficulty: 'easy', title: { es: 'La máscara', en: 'The Mask' }, forbidden: { es: ['Verde', 'Jim Carrey', 'Perro', 'Cara'], en: ['Green', 'Jim Carrey', 'Dog', 'Face'] } },
  { id: 'men-in-black', hum: true, year: 1997, difficulty: 'easy', title: { es: 'Men in Black', en: 'Men in Black' }, forbidden: { es: ['Alienígenas', 'Gafas de sol', 'Traje', 'Memoria'], en: ['Aliens', 'Sunglasses', 'Suit', 'Memory'] } },
  { id: 'independence-day', year: 1996, difficulty: 'medium', title: { es: 'Independence Day', en: 'Independence Day' }, forbidden: { es: ['Extraterrestres', '4 de julio', 'Presidente', 'Nave'], en: ['Aliens', 'Fourth of July', 'President', 'Spaceship'] } },
  { id: 'armageddon', hum: true, year: 1998, difficulty: 'medium', title: { es: 'Armageddon', en: 'Armageddon' }, forbidden: { es: ['Asteroide', 'Perforar', 'Bruce Willis', 'Fin del mundo'], en: ['Asteroid', 'Drill', 'Bruce Willis', 'End of the world'] } },
  { id: 'the-incredibles', year: 2004, difficulty: 'easy', title: { es: 'Los increíbles', en: 'The Incredibles' }, forbidden: { es: ['Superhéroes', 'Familia', 'Traje', 'Elástico'], en: ['Superheroes', 'Family', 'Suit', 'Stretchy'] } },
  { id: 'up', year: 2009, difficulty: 'easy', title: { es: 'Up', en: 'Up' }, forbidden: { es: ['Globos', 'Casa', 'Abuelo', 'Perro'], en: ['Balloons', 'House', 'Old man', 'Dog'] } },
  { id: 'monsters-inc', year: 2001, difficulty: 'easy', title: { es: 'Monstruos, S.A.', en: 'Monsters, Inc.' }, forbidden: { es: ['Monstruo', 'Puerta', 'Sustos', 'Niña'], en: ['Monster', 'Door', 'Scare', 'Girl'] } },
  { id: 'aladdin', hum: true, year: 1992, difficulty: 'easy', title: { es: 'Aladdín', en: 'Aladdin' }, forbidden: { es: ['Lámpara', 'Genio', 'Alfombra', 'Deseos'], en: ['Lamp', 'Genie', 'Carpet', 'Wishes'] } },
  { id: 'beauty-and-the-beast', hum: true, year: 1991, difficulty: 'easy', title: { es: 'La bella y la bestia', en: 'Beauty and the Beast' }, forbidden: { es: ['Rosa', 'Castillo', 'Bestia', 'Hechizo'], en: ['Rose', 'Castle', 'Beast', 'Spell'] } },
  { id: 'the-little-mermaid', hum: true, year: 1989, difficulty: 'easy', title: { es: 'La sirenita', en: 'The Little Mermaid' }, forbidden: { es: ['Sirena', 'Mar', 'Voz', 'Ariel'], en: ['Mermaid', 'Sea', 'Voice', 'Ariel'] } },
  { id: 'snow-white', hum: true, year: 1937, difficulty: 'easy', title: { es: 'Blancanieves y los siete enanitos', en: 'Snow White and the Seven Dwarfs' }, forbidden: { es: ['Manzana', 'Enanitos', 'Espejo', 'Bruja'], en: ['Apple', 'Dwarfs', 'Mirror', 'Witch'] } },
  { id: 'cinderella', year: 1950, difficulty: 'easy', title: { es: 'La Cenicienta', en: 'Cinderella' }, forbidden: { es: ['Zapato', 'Calabaza', 'Baile', 'Medianoche'], en: ['Shoe', 'Pumpkin', 'Ball', 'Midnight'] } },
  { id: 'the-jungle-book', hum: true, year: 1967, difficulty: 'easy', title: { es: 'El libro de la selva', en: 'The Jungle Book' }, forbidden: { es: ['Mowgli', 'Oso', 'Selva', 'Tigre'], en: ['Mowgli', 'Bear', 'Jungle', 'Tiger'] } },
  { id: 'coco', hum: true, year: 2017, difficulty: 'easy', title: { es: 'Coco', en: 'Coco' }, forbidden: { es: ['México', 'Muertos', 'Guitarra', 'Abuela'], en: ['Mexico', 'Dead', 'Guitar', 'Grandma'] } },
  { id: 'inside-out', year: 2015, difficulty: 'medium', title: { es: 'Del revés', en: 'Inside Out' }, forbidden: { es: ['Emociones', 'Alegría', 'Tristeza', 'Cabeza'], en: ['Emotions', 'Joy', 'Sadness', 'Head'] } },
  { id: 'despicable-me', year: 2010, difficulty: 'easy', title: { es: 'Gru, mi villano favorito', en: 'Despicable Me' }, forbidden: { es: ['Minions', 'Villano', 'Luna', 'Niñas'], en: ['Minions', 'Villain', 'Moon', 'Girls'] } },
  { id: 'ice-age', year: 2002, difficulty: 'easy', title: { es: 'Ice Age: La edad de hielo', en: 'Ice Age' }, forbidden: { es: ['Mamut', 'Ardilla', 'Bellota', 'Hielo'], en: ['Mammoth', 'Squirrel', 'Acorn', 'Ice'] } },
  { id: 'madagascar', hum: true, year: 2005, difficulty: 'easy', title: { es: 'Madagascar', en: 'Madagascar' }, forbidden: { es: ['Zoo', 'León', 'Cebra', 'Pingüinos'], en: ['Zoo', 'Lion', 'Zebra', 'Penguins'] } },
  { id: 'kung-fu-panda', hum: true, year: 2008, difficulty: 'easy', title: { es: 'Kung Fu Panda', en: 'Kung Fu Panda' }, forbidden: { es: ['Oso', 'Fideos', 'Maestro', 'Guerrero'], en: ['Bear', 'Noodles', 'Master', 'Warrior'] } },
  { id: 'wall-e', year: 2008, difficulty: 'medium', title: { es: 'WALL·E', en: 'WALL-E' }, forbidden: { es: ['Robot', 'Basura', 'Planta', 'Espacio'], en: ['Robot', 'Rubbish', 'Plant', 'Space'] } },
  { id: 'the-avengers', hum: true, year: 2012, difficulty: 'easy', title: { es: 'Los Vengadores', en: 'The Avengers' }, forbidden: { es: ['Superhéroes', 'Marvel', 'Hulk', 'Iron Man'], en: ['Superheroes', 'Marvel', 'Hulk', 'Iron Man'] } },
  { id: 'spider-man', hum: true, year: 2002, difficulty: 'easy', title: { es: 'Spider-Man', en: 'Spider-Man' }, forbidden: { es: ['Araña', 'Telaraña', 'Peter', 'Nueva York'], en: ['Spider', 'Web', 'Peter', 'New York'] } },
  { id: 'the-dark-knight', year: 2008, difficulty: 'medium', title: { es: 'El caballero oscuro', en: 'The Dark Knight' }, forbidden: { es: ['Batman', 'Joker', 'Gotham', 'Murciélago'], en: ['Batman', 'Joker', 'Gotham', 'Bat'] } },
  { id: 'superman', hum: true, year: 1978, difficulty: 'easy', title: { es: 'Superman', en: 'Superman' }, forbidden: { es: ['Capa', 'Volar', 'Kriptonita', 'Periodista'], en: ['Cape', 'Fly', 'Kryptonite', 'Reporter'] } },
  { id: 'pirates-of-the-caribbean', hum: true, year: 2003, difficulty: 'easy', title: { es: 'Piratas del Caribe', en: 'Pirates of the Caribbean' }, forbidden: { es: ['Barco', 'Jack Sparrow', 'Tesoro', 'Maldición'], en: ['Ship', 'Jack Sparrow', 'Treasure', 'Curse'] } },
  { id: 'mary-poppins', hum: true, year: 1964, difficulty: 'easy', title: { es: 'Mary Poppins', en: 'Mary Poppins' }, forbidden: { es: ['Niñera', 'Paraguas', 'Volar', 'Supercalifragilístico'], en: ['Nanny', 'Umbrella', 'Fly', 'Supercalifragilistic'] } },
  { id: 'the-sound-of-music', hum: true, year: 1965, difficulty: 'hard', title: { es: 'Sonrisas y lágrimas', en: 'The Sound of Music' }, forbidden: { es: ['Monja', 'Niños', 'Austria', 'Cantar'], en: ['Nun', 'Children', 'Austria', 'Sing'] } },
  { id: 'casablanca', hum: true, year: 1942, difficulty: 'hard', title: { es: 'Casablanca', en: 'Casablanca' }, forbidden: { es: ['Bar', 'Piano', 'Marruecos', 'Avión'], en: ['Bar', 'Piano', 'Morocco', 'Plane'] } },
  { id: 'gone-with-the-wind', hum: true, year: 1939, difficulty: 'hard', title: { es: 'Lo que el viento se llevó', en: 'Gone with the Wind' }, forbidden: { es: ['Scarlett', 'Guerra', 'Plantación', 'Mañana'], en: ['Scarlett', 'War', 'Plantation', 'Tomorrow'] } },
  { id: 'singin-in-the-rain', hum: true, year: 1952, difficulty: 'hard', title: { es: 'Cantando bajo la lluvia', en: "Singin' in the Rain" }, forbidden: { es: ['Lluvia', 'Paraguas', 'Bailar', 'Farola'], en: ['Rain', 'Umbrella', 'Dance', 'Lamppost'] } },
  { id: 'ghost', hum: true, year: 1990, difficulty: 'medium', title: { es: 'Ghost', en: 'Ghost' }, forbidden: { es: ['Fantasma', 'Cerámica', 'Patrick Swayze', 'Médium'], en: ['Ghost', 'Pottery', 'Patrick Swayze', 'Psychic'] } },
  { id: 'notting-hill', year: 1999, difficulty: 'medium', title: { es: 'Notting Hill', en: 'Notting Hill' }, forbidden: { es: ['Londres', 'Librería', 'Actriz', 'Hugh Grant'], en: ['London', 'Bookshop', 'Actress', 'Hugh Grant'] } },
  { id: 'love-actually', hum: true, year: 2003, difficulty: 'medium', title: { es: 'Love Actually', en: 'Love Actually' }, forbidden: { es: ['Navidad', 'Londres', 'Amor', 'Carteles'], en: ['Christmas', 'London', 'Love', 'Signs'] } },
  { id: 'mamma-mia', hum: true, year: 2008, difficulty: 'easy', title: { es: 'Mamma Mia!', en: 'Mamma Mia!' }, forbidden: { es: ['ABBA', 'Grecia', 'Boda', 'Padre'], en: ['ABBA', 'Greece', 'Wedding', 'Father'] } },
  { id: 'the-devil-wears-prada', year: 2006, difficulty: 'medium', title: { es: 'El diablo viste de Prada', en: 'The Devil Wears Prada' }, forbidden: { es: ['Moda', 'Revista', 'Jefa', 'Ropa'], en: ['Fashion', 'Magazine', 'Boss', 'Clothes'] } },
  { id: 'bridget-jones', hum: true, year: 2001, difficulty: 'medium', title: { es: 'El diario de Bridget Jones', en: "Bridget Jones's Diary" }, forbidden: { es: ['Diario', 'Soltera', 'Londres', 'Jersey'], en: ['Diary', 'Single', 'London', 'Jumper'] } },
  { id: 'jumanji', hum: true, year: 1995, difficulty: 'easy', title: { es: 'Jumanji', en: 'Jumanji' }, forbidden: { es: ['Juego', 'Dados', 'Selva', 'Tablero'], en: ['Game', 'Dice', 'Jungle', 'Board'] } },
  { id: 'the-goonies', year: 1985, difficulty: 'medium', title: { es: 'Los Goonies', en: 'The Goonies' }, forbidden: { es: ['Tesoro', 'Pirata', 'Mapa', 'Niños'], en: ['Treasure', 'Pirate', 'Map', 'Kids'] } },
  { id: 'gremlins', year: 1984, difficulty: 'medium', title: { es: 'Gremlins', en: 'Gremlins' }, forbidden: { es: ['Agua', 'Medianoche', 'Mogwai', 'Navidad'], en: ['Water', 'Midnight', 'Mogwai', 'Christmas'] } },
  { id: 'beetlejuice', hum: true, year: 1988, difficulty: 'hard', title: { es: 'Bitelchús', en: 'Beetlejuice' }, forbidden: { es: ['Fantasma', 'Casa', 'Tres veces', 'Muertos'], en: ['Ghost', 'House', 'Three times', 'Dead'] } },
  { id: 'edward-scissorhands', year: 1990, difficulty: 'medium', title: { es: 'Eduardo Manostijeras', en: 'Edward Scissorhands' }, forbidden: { es: ['Tijeras', 'Manos', 'Johnny Depp', 'Setos'], en: ['Scissors', 'Hands', 'Johnny Depp', 'Hedges'] } },
  { id: 'the-nightmare-before-christmas', hum: true, year: 1993, difficulty: 'medium', title: { es: 'Pesadilla antes de Navidad', en: 'The Nightmare Before Christmas' }, forbidden: { es: ['Jack', 'Halloween', 'Navidad', 'Esqueleto'], en: ['Jack', 'Halloween', 'Christmas', 'Skeleton'] } },
  { id: 'the-princess-bride', year: 1987, difficulty: 'hard', title: { es: 'La princesa prometida', en: 'The Princess Bride' }, forbidden: { es: ['Princesa', 'Espada', 'Gigante', 'Íñigo Montoya'], en: ['Princess', 'Sword', 'Giant', 'Inigo Montoya'] } },
  { id: 'big', hum: true, year: 1988, difficulty: 'hard', title: { es: 'Big', en: 'Big' }, forbidden: { es: ['Piano', 'Juguetes', 'Niño', 'Deseo'], en: ['Piano', 'Toys', 'Boy', 'Wish'] } },
  { id: 'groundhog-day', hum: true, year: 1993, difficulty: 'hard', title: { es: 'Atrapado en el tiempo', en: 'Groundhog Day' }, forbidden: { es: ['Marmota', 'Repetir', 'Día', 'Despertador'], en: ['Groundhog', 'Repeat', 'Day', 'Alarm clock'] } },
  { id: 'saving-private-ryan', year: 1998, difficulty: 'medium', title: { es: 'Salvar al soldado Ryan', en: 'Saving Private Ryan' }, forbidden: { es: ['Guerra', 'Soldado', 'Normandía', 'Rescate'], en: ['War', 'Soldier', 'Normandy', 'Rescue'] } },
  { id: 'schindlers-list', year: 1993, difficulty: 'hard', title: { es: 'La lista de Schindler', en: "Schindler's List" }, forbidden: { es: ['Lista', 'Nazis', 'Judíos', 'Fábrica'], en: ['List', 'Nazis', 'Jews', 'Factory'] } },
  { id: 'fight-club', year: 1999, difficulty: 'medium', title: { es: 'El club de la lucha', en: 'Fight Club' }, forbidden: { es: ['Pelea', 'Jabón', 'Reglas', 'Brad Pitt'], en: ['Fight', 'Soap', 'Rules', 'Brad Pitt'] } },
  { id: 'the-shawshank-redemption', year: 1994, difficulty: 'hard', title: { es: 'Cadena perpetua', en: 'The Shawshank Redemption' }, forbidden: { es: ['Cárcel', 'Túnel', 'Póster', 'Fuga'], en: ['Prison', 'Tunnel', 'Poster', 'Escape'] } },
  { id: 'the-green-mile', year: 1999, difficulty: 'medium', title: { es: 'La milla verde', en: 'The Green Mile' }, forbidden: { es: ['Cárcel', 'Ratón', 'Gigante', 'Milagro'], en: ['Prison', 'Mouse', 'Giant', 'Miracle'] } },
  { id: 'se7en', year: 1995, difficulty: 'hard', title: { es: 'Seven', en: 'Se7en' }, forbidden: { es: ['Pecados', 'Caja', 'Detective', 'Lluvia'], en: ['Sins', 'Box', 'Detective', 'Rain'] } },
  { id: 'inception', hum: true, year: 2010, difficulty: 'medium', title: { es: 'Origen', en: 'Inception' }, forbidden: { es: ['Sueños', 'Peonza', 'DiCaprio', 'Dormir'], en: ['Dreams', 'Spinning top', 'DiCaprio', 'Sleep'] } },
  { id: 'avatar', year: 2009, difficulty: 'easy', title: { es: 'Avatar', en: 'Avatar' }, forbidden: { es: ['Azul', 'Pandora', 'Árbol', 'Planeta'], en: ['Blue', 'Pandora', 'Tree', 'Planet'] } },
  { id: 'the-hunger-games', hum: true, year: 2012, difficulty: 'medium', title: { es: 'Los juegos del hambre', en: 'The Hunger Games' }, forbidden: { es: ['Arco', 'Katniss', 'Distrito', 'Sinsajo'], en: ['Bow', 'Katniss', 'District', 'Mockingjay'] } },
  { id: 'king-kong', year: 1933, difficulty: 'medium', title: { es: 'King Kong', en: 'King Kong' }, forbidden: { es: ['Gorila', 'Edificio', 'Nueva York', 'Rubia'], en: ['Gorilla', 'Building', 'New York', 'Blonde'] } },
  { id: 'the-wolf-of-wall-street', year: 2013, difficulty: 'medium', title: { es: 'El lobo de Wall Street', en: 'The Wolf of Wall Street' }, forbidden: { es: ['Bolsa', 'Dinero', 'DiCaprio', 'Acciones'], en: ['Stock market', 'Money', 'DiCaprio', 'Shares'] } },
  { id: 'la-la-land', hum: true, year: 2016, difficulty: 'medium', title: { es: 'La La Land', en: 'La La Land' }, forbidden: { es: ['Jazz', 'Los Ángeles', 'Bailar', 'Piano'], en: ['Jazz', 'Los Angeles', 'Dance', 'Piano'] } },
  { id: 'the-intouchables', year: 2011, difficulty: 'medium', title: { es: 'Intocable', en: 'The Intouchables' }, forbidden: { es: ['Silla de ruedas', 'Cuidador', 'París', 'Millonario'], en: ['Wheelchair', 'Carer', 'Paris', 'Millionaire'] } },
  { id: 'mission-impossible', hum: true, year: 1996, difficulty: 'easy', title: { es: 'Misión: Imposible', en: 'Mission: Impossible' }, forbidden: { es: ['Espía', 'Tom Cruise', 'Máscara', 'Autodestrucción'], en: ['Spy', 'Tom Cruise', 'Mask', 'Self-destruct'] } },
  { id: 'die-hard', year: 1988, difficulty: 'medium', title: { es: 'La jungla de cristal', en: 'Die Hard' }, forbidden: { es: ['Rascacielos', 'Navidad', 'Bruce Willis', 'Rehenes'], en: ['Skyscraper', 'Christmas', 'Bruce Willis', 'Hostages'] } },
  { id: 'the-fast-and-the-furious', year: 2001, difficulty: 'easy', title: { es: 'A todo gas', en: 'The Fast and the Furious' }, forbidden: { es: ['Coches', 'Carreras', 'Familia', 'Velocidad'], en: ['Cars', 'Racing', 'Family', 'Speed'] } },
  { id: 'rain-man', year: 1988, difficulty: 'hard', title: { es: 'Rain Man', en: 'Rain Man' }, forbidden: { es: ['Hermanos', 'Casino', 'Cartas', 'Dustin Hoffman'], en: ['Brothers', 'Casino', 'Cards', 'Dustin Hoffman'] } },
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
