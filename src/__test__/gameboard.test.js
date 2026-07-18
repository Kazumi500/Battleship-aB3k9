import Gameboard from '../modules/gameboard';

test('placeShip stores a ship at coordinates', () => {
  const gb = Gameboard();
  gb.placeShip(3, [0, 0], 'horizontal');
  expect(gb.missedShots).toEqual([]);
});

test('receiveAttack hits a ship', () => {
  const gb = Gameboard();
  gb.placeShip(3, [0, 0], 'horizontal');
  expect(gb.receiveAttack([0, 0])).toBe('hit');
});

test('receiveAttack misses', () => {
  const gb = Gameboard();
  gb.placeShip(3, [0, 0], 'horizontal');
  expect(gb.receiveAttack([5, 5])).toBe('miss');
  expect(gb.missedShots).toEqual([[5, 5]]);
});

test('allSunk false when ships remain', () => {
  const gb = Gameboard();
  gb.placeShip(2, [0, 0], 'horizontal');
  gb.placeShip(2, [2, 0], 'horizontal');
  gb.receiveAttack([0, 0]);
  expect(gb.allSunk()).toBe(false);
});

test('allSunk true when all ships hit', () => {
  const gb = Gameboard();
  gb.placeShip(1, [0, 0], 'horizontal');
  gb.placeShip(1, [1, 0], 'horizontal');
  gb.receiveAttack([0, 0]);
  gb.receiveAttack([1, 0]);
  expect(gb.allSunk()).toBe(true);
});
