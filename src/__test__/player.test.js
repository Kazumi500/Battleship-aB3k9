import Player from '../modules/player';

test('creates a real player with a gameboard', () => {
  const player = Player('real');
  expect(player.type).toBe('real');
  expect(player.gameboard).toBeDefined();
});

test('creates a computer player with a gameboard', () => {
  const player = Player('computer');
  expect(player.type).toBe('computer');
  expect(player.gameboard).toBeDefined();
});

test('each player has independent gameboard', () => {
  const p1 = Player('real');
  const p2 = Player('computer');
  p1.gameboard.placeShip(2, [0, 0], 'horizontal');
  expect(p2.gameboard.allSunk()).toBe(true); 
});
