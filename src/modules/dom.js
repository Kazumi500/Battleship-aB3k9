const createBoard = (container, label, id) => {
  const colLabels = Array(10).fill(0).map((_, i) =>
    `<span>${i + 1}</span>`
  ).join('');
  const rowLabels = 'ABCDEFGHIJ'.split('').map(l =>
    `<span>${l}</span>`
  ).join('');
  const cells = Array(100).fill(0).map((_, i) =>
    `<div class="grid-cell" data-r="${Math.floor(i / 10)}" data-c="${i % 10}"></div>`
  ).join('');

  const div = document.createElement('div');
  div.className = 'board-wrap';
  div.id = id;
  div.innerHTML = `
    <div class="board-header">
      <span class="board-label">${label}</span>
      <span class="board-meta">SEC: A1-J10</span>
    </div>
    <div class="grid-outer">
      <div class="grid-col-labels">${colLabels}</div>
      <div class="grid-row-labels">${rowLabels}</div>
      <div class="grid-square">
        <div class="grid" id="${id}Grid">${cells}</div>
      </div>
    </div>
    <div class="radar-sweep-board"></div>
  `;
  container.appendChild(div);
  return div.querySelector('.grid');
};

const render = (grid, gameboard, showShips) => {
  grid.querySelectorAll(':scope > div').forEach((cell) => {
    const r = +cell.dataset.r;
    const c = +cell.dataset.c;
    cell.className = 'grid-cell';
    if (gameboard.hits.some(([hr, hc]) => hr === r && hc === c))
      cell.classList.add('hit');
    else if (gameboard.missedShots.some(([mr, mc]) => mr === r && mc === c))
      cell.classList.add('miss');
    if (showShips && gameboard.allShipCoords().some(([sr, sc]) => sr === r && sc === c))
      cell.classList.add('ship-part');
  });
};

const renderFleet = (container, lengths, dir) => {
  const names = ['HEAVY CARRIER', 'DREADNOUGHT', 'FRIGATE', 'ABYSSAL SUB', 'SCOUT VESSEL'];
  container.innerHTML = `
    <h3>FLEET COMMAND</h3>
    <div style="margin-bottom:12px; display:flex; align-items:center; gap:8px;">
      <span style="font-size:10px; color:var(--label); letter-spacing:0.06em;">ORIENTATION:</span>
      <button id="dirBtn" class="btn" style="padding:4px 12px; font-size:10px;">&#8594; HORIZONTAL</button>
    </div>
    <div id="fleetShips" style="display:flex; flex-direction:column; gap:12px;"></div>
  `;
  const dirBtn = container.querySelector('#dirBtn');
  dirBtn.addEventListener('click', () => {
    dir.value = dir.value === 'horizontal' ? 'vertical' : 'horizontal';
    dirBtn.textContent = dir.value === 'horizontal' ? '\u2192 HORIZONTAL' : '\u2193 VERTICAL';
  });

  const fleetShips = container.querySelector('#fleetShips');
  lengths.forEach((len, i) => {
    const div = document.createElement('div');
    div.className = 'ship-drag';
    div.draggable = true;
    div.dataset.length = len;
    div.innerHTML = `
      <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
        <span style="font-size:11px; color:#E8E4D8;">${names[i]}</span>
        <span style="font-size:9px; color:var(--label);">L:${len}</span>
      </div>
      <div style="display:flex; gap:2px; width:${len * 28}px;">
        ${Array(len).fill(0).map(() => '<div style="height:24px; flex:1; background:var(--phosphor); box-shadow:0 0 6px rgba(255,170,51,0.4);"></div>').join('')}
      </div>
    `;
    div.addEventListener('dragstart', (e) => {
      div.classList.add('dragging');
      const data = JSON.stringify({ length: len, dir: dir.value });
      window.__dragData = data;
      e.dataTransfer.setData('text/plain', data);
      const img = new Image();
      img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      e.dataTransfer.setDragImage(img, 0, 0);
    });
    div.addEventListener('dragend', () => {
      div.classList.remove('dragging');
      window.__dragData = null;
    });
    fleetShips.appendChild(div);
  });
};

const setupPreview = (grid, gameboard) => {
  let ghost = null;

  const clear = () => {
    grid.querySelectorAll('.preview-valid, .preview-invalid').forEach(el =>
      el.classList.remove('preview-valid', 'preview-invalid')
    );
    if (ghost) { ghost.remove(); ghost = null; }
  };

  document.addEventListener('dragend', clear);

  grid.addEventListener('dragover', (e) => {
    e.preventDefault();
    clear();
    const cell = e.target.closest('[data-r]');
    if (!cell || !window.__dragData) return;
    try {
      const data = JSON.parse(window.__dragData);
      const r = +cell.dataset.r, c = +cell.dataset.c;
      const valid = gameboard.canPlace(data.length, [r, c], data.dir);

      for (let i = 0; i < data.length; i++) {
        const pr = data.dir === 'horizontal' ? r : r + i;
        const pc = data.dir === 'horizontal' ? c + i : c;
        if (pr > 9 || pc > 9) continue;
        const el = grid.querySelector(`[data-r="${pr}"][data-c="${pc}"]`);
        if (el) el.classList.add(valid ? 'preview-valid' : 'preview-invalid');
      }

      if (!ghost) {
        ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        document.body.appendChild(ghost);
      }
      ghost.style.display = 'flex';
      ghost.style.flexDirection = data.dir === 'horizontal' ? 'row' : 'column';
      ghost.style.gap = '2px';
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY}px`;
      ghost.innerHTML = Array(data.length).fill('<div></div>').join('');

    } catch {}
  });

  grid.addEventListener('dragleave', (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) clear();
  });

  return clear;
};

export { createBoard, render, renderFleet, setupPreview };
