import Player from './modules/player';
import { createBoard, render, renderFleet, setupPreview } from './modules/dom';

const statusText = document.getElementById('statusText');
const app = document.getElementById('app');
const phaseH2 = document.querySelector('.phase-header h2');
const overlay = document.getElementById('passOverlay');
const passTitle = document.getElementById('passTitle');
const passDesc = document.getElementById('passDesc');
const passReadyBtn = document.getElementById('passReadyBtn');
const winModal = document.getElementById('winModal');
const loseModal = document.getElementById('loseModal');

let mode = null;

showModeSelect();

function showModeSelect() {
  phaseH2.textContent = 'SELECT MISSION';
  statusText.innerHTML = 'CHOOSE YOUR BATTLE <span class="terminal-cursor"></span>';
  document.getElementById('controls')?.remove();

  const btns = document.createElement('div');
  btns.className = 'mode-btns';
  btns.id = 'modeBtns';
  btns.innerHTML = `
    <div class="mode-btn">
      <span class="material-symbols-outlined">computer</span>
      <span class="mode-label">1 PLAYER</span>
      <span class="mode-sub">VS COMPUTER</span>
    </div>
    <div class="mode-btn">
      <span class="material-symbols-outlined">people</span>
      <span class="mode-label">2 PLAYERS</span>
      <span class="mode-sub">LOCAL &middot; PASS DEVICE</span>
    </div>
  `;
  app.appendChild(btns);

  btns.querySelectorAll('.mode-btn').forEach((btn, i) => {
    btn.addEventListener('click', () => {
      mode = i === 0 ? '1p' : '2p';
      btns.remove();
      startPlacementPhase();
    });
  });
}

function showOverlay(title, desc, cb) {
  passTitle.textContent = title;
  passDesc.textContent = desc;
  overlay.classList.remove('hidden');
  passReadyBtn.onclick = () => {
    overlay.classList.add('hidden');
    cb();
  };
}

function showWinModal() {
  document.getElementById('winModal').classList.remove('hidden');
}
function showLoseModal() {
  document.getElementById('loseModal').classList.remove('hidden');
}
function resetGame() {
  winModal.classList.add('hidden');
  loseModal.classList.add('hidden');
  document.querySelector('#winModal .win-title').textContent = 'MISSION COMPLETE';
  document.querySelector('#winModal p').textContent = 'All enemy vessels destroyed. The sea is ours.';
  document.getElementById('boards').innerHTML = '';
  document.getElementById('modeBtns')?.remove();
  document.getElementById('controls')?.remove();
  showModeSelect();
}

document.getElementById('winAgainBtn').addEventListener('click', resetGame);
document.getElementById('loseAgainBtn').addEventListener('click', resetGame);

function startPlacementPhase() {
  const boards = document.getElementById('boards');
  boards.innerHTML = '';
  phaseH2.textContent = 'PLACEMENT PHASE';
  statusText.innerHTML = 'PLACE YOUR FLEET <span class="terminal-cursor"></span>';

  if (mode === '2p') {
    twoPlayerSetup(boards);
  } else {
    onePlayerSetup(boards);
  }
}

function onePlayerSetup(boards) {
  const player = Player('real');
  const computer = Player('computer');
  const lengths = [4, 3, 3, 2, 2];
  const dir = { value: 'horizontal' };

  const myGrid = createBoard(boards, 'YOUR FLEET', 'myGrid');
  render(myGrid, player.gameboard, true);
  const clearPreview = setupPreview(myGrid, player.gameboard);

  const panel = document.createElement('div');
  panel.className = 'fleet-panel';
  renderFleet(panel, lengths, dir);
  boards.appendChild(panel);

  myGrid.addEventListener('drop', (e) => {
    e.preventDefault();
    clearPreview();
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    const cell = e.target.closest('[data-r]');
    if (!cell) return;
    const r = +cell.dataset.r, c = +cell.dataset.c;
    if (player.gameboard.canPlace(data.length, [r, c], data.dir)) {
      player.gameboard.placeShip(data.length, [r, c], data.dir);
      render(myGrid, player.gameboard, true);
      for (let i = 0; i < data.length; i++) {
        const pr = data.dir === 'horizontal' ? r : r + i;
        const pc = data.dir === 'horizontal' ? c + i : c;
        const el = myGrid.querySelector(`[data-r="${pr}"][data-c="${pc}"]`);
        if (el) el.classList.add('placed-flash');
      }
      const el = panel.querySelector(`[data-length="${data.length}"].ship-drag:not(.placed)`);
      if (el) el.classList.add('placed');
    }
  });

  const controls = document.createElement('div');
  controls.className = 'controls-row';
  controls.id = 'controls';

  const randBtn = document.createElement('button');
  randBtn.textContent = 'RANDOMIZE';
  randBtn.className = 'btn';
  randBtn.onclick = () => {
    player.gameboard.randomPlace();
    render(myGrid, player.gameboard, true);
    panel.querySelectorAll('.ship-drag').forEach(el => el.classList.add('placed'));
  };
  controls.appendChild(randBtn);

  const startBtn = document.createElement('button');
  startBtn.textContent = 'START MISSION';
  startBtn.className = 'btn btn-primary';
  startBtn.onclick = () => {
    controls.remove();
    panel.remove();
    computer.gameboard.randomPlace();
    computer.resetAI();
    statusText.innerHTML = 'SELECT TARGET <span class="terminal-cursor"></span>';
    phaseH2.textContent = 'COMBAT ENGAGED';
    onePlayerGame(myGrid, player, computer);
  };
  controls.appendChild(startBtn);
  boards.appendChild(controls);
}

function twoPlayerSetup(boards) {
  const p1 = Player('real');
  const p2 = Player('real');
  const lengths = [4, 3, 3, 2, 2];
  const dir = { value: 'horizontal' };

  function placeFor(player, label, next) {
    boards.innerHTML = '';
    phaseH2.textContent = `${label} \u2014 PLACEMENT`;
    statusText.innerHTML = `PLACE YOUR FLEET <span class="terminal-cursor"></span>`;

    const grid = createBoard(boards, label, 'myGrid');
    render(grid, player.gameboard, true);
    const clearPreview = setupPreview(grid, player.gameboard);

    const panel = document.createElement('div');
    panel.className = 'fleet-panel';
    renderFleet(panel, lengths, dir);
    boards.appendChild(panel);

    const controls = document.createElement('div');
    controls.className = 'controls-row';
    controls.id = 'controls';

    const randBtn = document.createElement('button');
    randBtn.textContent = 'RANDOMIZE';
    randBtn.className = 'btn';
    randBtn.onclick = () => {
      player.gameboard.randomPlace();
      render(grid, player.gameboard, true);
      panel.querySelectorAll('.ship-drag').forEach(el => el.classList.add('placed'));
    };
    controls.appendChild(randBtn);

    const readyBtn = document.createElement('button');
    readyBtn.textContent = 'READY';
    readyBtn.className = 'btn btn-primary';
    readyBtn.onclick = () => {
      controls.remove();
      panel.remove();
      next();
    };
    controls.appendChild(readyBtn);
    boards.appendChild(controls);

    grid.addEventListener('drop', (e) => {
      e.preventDefault();
      clearPreview();
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      const cell = e.target.closest('[data-r]');
      if (!cell) return;
      const r = +cell.dataset.r, c = +cell.dataset.c;
      if (player.gameboard.canPlace(data.length, [r, c], data.dir)) {
        player.gameboard.placeShip(data.length, [r, c], data.dir);
        render(grid, player.gameboard, true);
        const el = panel.querySelector(`[data-length="${data.length}"].ship-drag:not(.placed)`);
        if (el) el.classList.add('placed');
      }
    });
  }

  placeFor(p1, 'PLAYER 1', () => {
    showOverlay('PASS DEVICE', 'Hand the device to Player 2', () => {
      placeFor(p2, 'PLAYER 2', () => {
        showOverlay('PASS DEVICE', 'Hand the device back to Player 1', () => {
          statusText.innerHTML = 'ATTACK! <span class="terminal-cursor"></span>';
          phaseH2.textContent = 'COMBAT ENGAGED';
          twoPlayerGame(p1, p2);
        });
      });
    });
  });
}

function onePlayerGame(myGrid, player, computer) {
  const boards = document.getElementById('boards');
  const enemyGrid = createBoard(boards, 'ENEMY WATERS', 'enemyGrid');
  render(enemyGrid, computer.gameboard);
  let gameOver = false;

  enemyGrid.addEventListener('click', (e) => {
    if (gameOver) return;
    const cell = e.target.closest('[data-r]');
    if (!cell) return;
    const r = +cell.dataset.r, c = +cell.dataset.c;
    if (
      computer.gameboard.hits.some(([hr, hc]) => hr === r && hc === c) ||
      computer.gameboard.missedShots.some(([mr, mc]) => mr === r && mc === c)
    ) return;

    player.attack(computer, [r, c]);
    render(enemyGrid, computer.gameboard);

    if (computer.gameboard.allSunk()) { gameOver = true; showWinModal(); return; }

    setTimeout(() => {
      computer.attack(player);
      render(myGrid, player.gameboard, true);
      if (player.gameboard.allSunk()) { gameOver = true; showLoseModal(); }
    }, 400);
  });
}

function twoPlayerGame(p1, p2) {
  const boards = document.getElementById('boards');
  boards.innerHTML = '';

  const p1Grid = createBoard(boards, 'YOUR FLEET', 'p1Grid');
  const p2Grid = createBoard(boards, 'ENEMY WATERS', 'p2Grid');
  render(p1Grid, p1.gameboard, true);
  render(p2Grid, p2.gameboard, false);

  let current = 1;
  let gameOver = false;

  function handleAttack(grid, attacker, defender, enemyLabel, nextPlayer) {
    if (gameOver) return;

    render(p1Grid, p1.gameboard, current === 1);
    render(p2Grid, p2.gameboard, current === 2);

    grid.addEventListener('click', function onClick(e) {
      if (gameOver) return;
      const cell = e.target.closest('[data-r]');
      if (!cell) return;
      const r = +cell.dataset.r, c = +cell.dataset.c;
      if (
        defender.gameboard.hits.some(([hr, hc]) => hr === r && hc === c) ||
        defender.gameboard.missedShots.some(([mr, mc]) => mr === r && mc === c)
      ) return;

      attacker.attack(defender, [r, c]);
      render(grid, defender.gameboard, false);

      if (defender.gameboard.allSunk()) {
        gameOver = true;
        const winTitle = document.querySelector('#winModal .win-title');
        const winDesc = document.querySelector('#winModal p');
        winTitle.textContent = `PLAYER ${current} WINS`;
        winDesc.textContent = `Player ${current} has destroyed the enemy fleet.`;
        showWinModal();
        return;
      }

      grid.removeEventListener('click', onClick);

      showOverlay('PASS DEVICE', `Hand the device to Player ${nextPlayer}`, () => {
        current = nextPlayer;
        render(p1Grid, p1.gameboard, current === 1);
        render(p2Grid, p2.gameboard, current === 2);
        handleAttack(
          current === 1 ? p2Grid : p1Grid,
          current === 1 ? p1 : p2,
          current === 1 ? p2 : p1,
          'ENEMY WATERS',
          current === 1 ? 2 : 1
        );
      });
    });
  }

  handleAttack(p2Grid, p1, p2, 'ENEMY WATERS', 2);
}
