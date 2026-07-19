<div align="center">

<img src="assets/logo.svg" alt="Battleship Logo" width="480" height="160" />

</div>


<div align="center">

# BattleShip

A browser-based Battleship game with a vintage CRT radar terminal aesthetic. Place your fleet, track enemy movements, and sink all five ships to win. This Project Helped By Ai

[![Node.js](https://img.shields.io/badge/Node.js->=18-3c873a?style=flat-square)](https://nodejs.org)
[![Webpack](https://img.shields.io/badge/Webpack-5-8DD6F9?style=flat-square&logo=webpack&logoColor=white)](https://webpack.js.org)
[![Jest](https://img.shields.io/badge/Jest-30-C21325?style=flat-square&logo=jest&logoColor=white)](https://jestjs.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

[Features](#features) · [Getting started](#getting-started) · [How to play](#how-to-play) · [Project structure](#project-structure)

</div>

## Features

- **1 Player vs Computer** — battle against an AI opponent with hunt-target strategy
- **2 Players (Local)** — pass-and-play on the same device with hidden board switching
- **Drag-and-drop placement** — position ships by dragging, or hit Randomize for auto-placement
- **CRT radar terminal UI** — scanlines, phosphor glow, and radar sweep animations
- **Responsive layout** — works on desktop and mobile

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later

### Install and run

```bash
# Clone the repository
git clone https://github.com/Kazumi500/Battleship-aB3k9.git
cd Battleship-aB3k9

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open `http://localhost:8080` in your browser.

### Build for production

```bash
npm run build
```

Output is written to the `dist/` folder.

### Run tests

```bash
npm test
```

## How to play

### Setup

1. Choose **1 Player** or **2 Players** mode
2. Drag ships from the fleet panel onto your grid, or click **Randomize**
3. Toggle orientation with the Horizontal/Vertical button
4. Click **Start Mission** (1P) or **Ready** (2P)

### Combat

1. Click cells on the **Enemy Waters** grid to fire
2. Hits display as red with an X, misses as dim dots
3. In 2P mode, pass the device between turns using the overlay prompt
4. Sink all 5 enemy ships to win

### Ships

| Ship | Length |
|------|--------|
| Heavy Carrier | 4 |
| Dreadnought | 3 |
| Frigate | 3 |
| Abyssal Sub | 2 |
| Scout Vessel | 2 |

## Project structure

```
src/
  index.html          # HTML template
  index.js            # Game controller and flow
  modules/
    ship.js           # Ship model (hit tracking, sunk detection)
    gameboard.js      # 10×10 grid, placement, attack resolution
    player.js         # Player model with AI hunt-target algorithm
    dom.js            # Board rendering, fleet panel, drag preview
  __test__/
    ship.test.js      # Ship unit tests
    gameboard.test.js # Gameboard unit tests
    player.test.js    # Player unit tests
```

## Tech stack

- **JavaScript** (ES6 modules) — no framework, vanilla DOM
- **Webpack 5** — bundling and dev server
- **Jest** — unit testing
- **Google Fonts** — Orbitron (display) + JetBrains Mono (monospace)
- **CSS** — custom properties, grid layout, keyframe animations

## License

[MIT](LICENSE)
