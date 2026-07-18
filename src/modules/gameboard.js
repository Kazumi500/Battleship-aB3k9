import Ship from './ship';

const Gameboard = () => {
  const ships = [];
  const missedShots = [];
  const hits = [];

  const canPlace = (length, start, direction) => {
    const coords = [];
    for (let i = 0; i < length; i++) {
      const r = direction === 'horizontal' ? start[0] : start[0] + i;
      const c = direction === 'horizontal' ? start[1] + i : start[1];
      if (r > 9 || c > 9) return false;
      coords.push([r, c]);
    }
    return !ships.some((s) =>
      s.coords.some(([sr, sc]) =>
        coords.some(([cr, cc]) => sr === cr && sc === cc)
      )
    );
  };

  const placeShip = (length, start, direction) => {
    const ship = Ship(length);
    const coords = [];
    for (let i = 0; i < length; i++) {
      coords.push(
        direction === 'horizontal'
          ? [start[0], start[1] + i]
          : [start[0] + i, start[1]]
      );
    }
    ships.push({ ship, coords });
  };

  const randomPlace = () => {
    const lengths = [4, 3, 3, 2, 2];
    ships.length = 0;
    for (const len of lengths) {
      let placed = false;
      while (!placed) {
        const r = Math.floor(Math.random() * 10);
        const c = Math.floor(Math.random() * 10);
        const dir = Math.random() > 0.5 ? 'horizontal' : 'vertical';
        if (canPlace(len, [r, c], dir)) {
          placeShip(len, [r, c], dir);
          placed = true;
        }
      }
    }
  };

  const receiveAttack = (coord) => {
    for (const entry of ships) {
      if (entry.coords.some(([r, c]) => r === coord[0] && c === coord[1])) {
        entry.ship.hit();
        hits.push(coord);
        return 'hit';
      }
    }
    missedShots.push(coord);
    return 'miss';
  };

  const allSunk = () => ships.every((s) => s.ship.isSunk());
  const allShipCoords = () => ships.flatMap((s) => s.coords);

  return { placeShip, receiveAttack, allSunk, missedShots, hits, allShipCoords, randomPlace, canPlace };
};

export default Gameboard;
