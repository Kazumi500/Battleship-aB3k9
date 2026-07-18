import Ship from '../modules/ship.js';

test('hit() increments hits', () => {
  const ship = Ship(3);
  ship.hit();
  expect(ship.isSunk()).toBe(false);
  ship.hit();
  ship.hit();
  expect(ship.isSunk()).toBe(true);
});

test('isSunk() false by default', () => {
  expect(Ship(5).isSunk()).toBe(false);
});

test('ship of length 1 sinks in 1 hit', () => {
  const ship = Ship(1);
  ship.hit();
  expect(ship.isSunk()).toBe(true);
});
