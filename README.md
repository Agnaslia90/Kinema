# Kinema

Juego de cine para jugar en grupo con un solo móvil. Por turnos, cada jugador describe una película sin decir cuatro palabras prohibidas y el resto intenta adivinarla. La app está en español e inglés.

## Cómo arrancarla

```sh
npm install
npx expo start
```

Expo SDK 58. Si tu versión de Expo Go aún no es la de SDK 58, crea una development build (`npx expo run:ios` / `npx expo run:android`, o `npx eas-cli@latest build --profile development`). También funciona en el navegador con `npx expo start --web`.

## Comprobaciones

```sh
npm run typecheck   # TypeScript
npm test            # reglas del juego (src/game/logic.test.ts)
npx expo lint
```

## Estructura

| Ruta | Qué hay |
| --- | --- |
| `src/app/` | Pantallas (expo-router): `index` jugadores, `deck` baraja y ajustes, `turn` le toca a…, `play` carta en juego, `turn-end` fin de turno, `ranking` |
| `src/game/logic.ts` | Reglas puras: turnos, cartas, puntos, ranking y premios |
| `src/store.ts` | Estado con Zustand; jugadores, idioma y ajustes se guardan en el móvil |
| `src/i18n/strings.ts` | Todos los textos en español e inglés. `{n\|uno\|varios}` elige singular o plural |
| `src/data/classics.ts` | Baraja de clásicos con títulos y palabras prohibidas en los dos idiomas |
| `src/theme.ts` | Colores (estilo años 90 con paleta neón), fuentes y bordes |
| `src/components/` | Botón, tarjeta, avatar y formas decorativas |
| `src/config.ts` | Nombre del juego |

## Reglas

- Cada ronda, todos los jugadores describen una vez, en un orden sorteado.
- Al acertar, se toca quién la adivinó: suman un punto quien describe y quien adivina.
- Si se dice una palabra prohibida, la carta se pasa.
- Mantener pulsado el temporizador termina el turno antes de tiempo.
