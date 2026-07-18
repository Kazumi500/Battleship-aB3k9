import Gameboard from './gameboard';

const Player = (type) => {
  const gameboard = Gameboard();
  let huntQueue = [];

  const attack = (opponent, coords) => {
    const board = opponent.gameboard;
    if (type === 'computer') return computerAttack(board);
    return board.receiveAttack(coords);
  };

  const computerAttack = (board) => {
    let coord = null;
    while (huntQueue.length > 0) {
      const c = huntQueue.shift();
      if (isLegal(c, board)) { coord = c; break; }
    }
    if (!coord) {
      do {
        coord = [Math.floor(Math.random() * 10), Math.floor(Math.random() * 10)];
      } while (!isLegal(coord, board));
    }

    const result = board.receiveAttack(coord);

    if (result === 'hit') {
      const [r, c] = coord;
      for (const [ar, ac] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]]) {
        if (ar >= 0 && ar < 10 && ac >= 0 && ac < 10 && isLegal([ar, ac], board)) {
          huntQueue.push([ar, ac]);
        }
      }
    }

    return result;
  };

  const isLegal = (coord, board) =>
    !board.hits.some(([r, c]) => r === coord[0] && c === coord[1]) &&
    !board.missedShots.some(([r, c]) => r === coord[0] && c === coord[1]);

  const resetAI = () => { huntQueue = []; };

  return { type, gameboard, attack, resetAI };
};

export default Player;
