(() => {
  const playfield = document.getElementById("playfield");
  const lootLayer = document.getElementById("lootLayer");
  const player = document.getElementById("player");
  const maxAgent = document.getElementById("maxAgent");
  const hud = document.getElementById("hud");
  const controls = document.getElementById("controls");
  const scoreVal = document.getElementById("scoreVal");
  const comboVal = document.getElementById("comboVal");
  const heartsEl = document.getElementById("hearts");
  const maxFill = document.getElementById("maxFill");
  const maxBtn = document.getElementById("maxBtn");
  const leftBtn = document.getElementById("leftBtn");
  const rightBtn = document.getElementById("rightBtn");
  const maxDogSvg = player.querySelector(".max-dog");
  const startOverlay = document.getElementById("startOverlay");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const startBtn = document.getElementById("startBtn");
  const retryBtn = document.getElementById("retryBtn");
  const finalScore = document.getElementById("finalScore");
  const bestComboEl = document.getElementById("bestCombo");
  const floatHint = document.getElementById("floatHint");
  const hint = document.getElementById("hint");
  const stars = document.getElementById("stars");
  const snow = document.getElementById("snow");
  const startBoard = document.getElementById("startBoard");
  const startBoardEmpty = document.getElementById("startBoardEmpty");
  const overBoard = document.getElementById("overBoard");
  const overBoardEmpty = document.getElementById("overBoardEmpty");
  const scoreForm = document.getElementById("scoreForm");
  const playerName = document.getElementById("playerName");
  const scoreStatus = document.getElementById("scoreStatus");
  const saveScoreBtn = document.getElementById("saveScoreBtn");

  const LOOT = {
    present: { emoji: "🎁", points: 10, meter: 4 },
    candy: { emoji: "🍬", points: 15, meter: 5 },
    star: { emoji: "⭐", points: 25, meter: 18 },
    coal: { emoji: "🪨", points: 0, meter: 0, bad: true },
  };

  const BOARD_KEY = "grinch-steal-the-beat-board-v1";
  const NAME_KEY = "grinch-steal-the-beat-name";
  const BOARD_LIMIT = 10;

  const state = {
    running: false,
    score: 0,
    combo: 1,
    bestCombo: 1,
    lives: 3,
    meter: 0,
    maxActive: false,
    maxMission: null,
    x: 0.5,
    keys: { left: false, right: false },
    loot: [],
    spawnAcc: 0,
    last: 0,
    spawnEvery: 900,
    pendingSave: false,
    lastSavedId: null,
  };

  function clamp(n, a, b) {
    return Math.max(a, Math.min(b, n));
  }

  function loadBoard() {
    try {
      const raw = localStorage.getItem(BOARD_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveBoard(entries) {
    localStorage.setItem(BOARD_KEY, JSON.stringify(entries.slice(0, BOARD_LIMIT)));
  }

  function qualifies(score) {
    const board = loadBoard();
    return board.length < BOARD_LIMIT || score > (board[board.length - 1]?.score || 0);
  }

  function addScore(name, score, combo) {
    const clean = String(name || "Who")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 16) || "Who";
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: clean,
      score,
      combo,
      at: Date.now(),
    };
    const board = loadBoard();
    board.push(entry);
    board.sort((a, b) => b.score - a.score || b.combo - a.combo || a.at - b.at);
    saveBoard(board);
    localStorage.setItem(NAME_KEY, clean);
    return entry.id;
  }

  function renderBoard(listEl, emptyEl, highlightId) {
    const board = loadBoard();
    listEl.innerHTML = "";
    if (!board.length) {
      emptyEl.hidden = false;
      return;
    }
    emptyEl.hidden = true;
    board.forEach((entry, i) => {
      const li = document.createElement("li");
      if (entry.id === highlightId) li.className = "highlight";
      li.innerHTML = `
        <span class="board-rank">${i + 1}</span>
        <span class="board-name"></span>
        <span class="board-score">${entry.score}</span>
        <span class="board-combo">×${entry.combo}</span>
      `;
      li.querySelector(".board-name").textContent = entry.name;
      listEl.appendChild(li);
    });
  }

  function refreshBoards(highlightId) {
    renderBoard(startBoard, startBoardEmpty, highlightId);
    renderBoard(overBoard, overBoardEmpty, highlightId);
  }

  function showFloat(text) {
    floatHint.hidden = false;
    floatHint.textContent = text;
    floatHint.classList.remove("show");
    void floatHint.offsetWidth;
    floatHint.classList.add("show");
  }

  function updateHud() {
    scoreVal.textContent = String(state.score);
    comboVal.textContent = `×${state.combo}`;
    maxFill.style.width = `${state.meter}%`;
    const hearts = heartsEl.querySelectorAll(".heart");
    hearts.forEach((h, i) => h.classList.toggle("gone", i >= state.lives));
    const ready = state.meter >= 100 && !state.maxActive;
    maxBtn.disabled = !ready;
    maxBtn.classList.toggle("ready", ready);
  }

  function resetGame() {
    state.running = true;
    state.score = 0;
    state.combo = 1;
    state.bestCombo = 1;
    state.lives = 3;
    state.meter = 0;
    state.maxActive = false;
    state.maxMission = null;
    state.x = 0.5;
    state.loot = [];
    state.spawnAcc = 0;
    state.spawnEvery = 900;
    state.last = performance.now();
    lootLayer.innerHTML = "";
    endMaxMission(true);
    document.body.classList.remove("is-max");
    startOverlay.hidden = true;
    gameOverOverlay.hidden = true;
    hud.hidden = false;
    controls.hidden = false;
    updateHud();
    placePlayer();
    playfield.focus({ preventScroll: true });
    hint.textContent = "← → or A/D to move · MAX sends Max for every present on screen";
    requestAnimationFrame(tick);
  }

  function endGame() {
    state.running = false;
    endMaxMission(true);
    finalScore.textContent = String(state.score);
    bestComboEl.textContent = `×${state.bestCombo}`;
    state.pendingSave = qualifies(state.score) && state.score > 0;
    state.lastSavedId = null;
    scoreStatus.hidden = true;
    scoreForm.hidden = !state.pendingSave;
    playerName.value = localStorage.getItem(NAME_KEY) || "";
    refreshBoards();
    gameOverOverlay.hidden = false;
    hint.textContent = "The Whos heard that. Try another heist.";
    if (state.pendingSave) {
      setTimeout(() => playerName.focus({ preventScroll: true }), 50);
    }
  }

  function placePlayer() {
    const rect = playfield.getBoundingClientRect();
    const width = player.offsetWidth || 160;
    const pad = width / 2 + 8;
    const px = state.x * rect.width;
    const left = clamp(px, pad, rect.width - pad);
    player.style.left = `${left}px`;
  }

  function catchWidth() {
    return 0.14;
  }

  function spawnLoot() {
    const roll = Math.random();
    let type = "present";
    if (roll > 0.92) type = "star";
    else if (roll > 0.78) type = "candy";
    else if (roll > 0.66) type = "coal";

    const el = document.createElement("div");
    el.className = `loot ${type}`;
    el.textContent = LOOT[type].emoji;
    const x = 0.08 + Math.random() * 0.84;
    el.style.left = `${x * 100}%`;
    lootLayer.appendChild(el);

    const speed = 0.18 + Math.random() * 0.08 + Math.min(0.12, state.score / 4000);
    state.loot.push({ el, x, y: -0.05, speed, type, claimed: false });
  }

  function playerHome() {
    const field = playfield.getBoundingClientRect();
    const dog = maxDogSvg.getBoundingClientRect();
    return {
      x: ((dog.left + dog.width / 2) - field.left) / field.width,
      y: ((dog.top + dog.height / 2) - field.top) / field.height,
    };
  }

  function placeMaxAgent(nx, ny) {
    const field = playfield.getBoundingClientRect();
    const w = maxAgent.offsetWidth || 70;
    const h = maxAgent.offsetHeight || 90;
    const left = nx * field.width - w / 2;
    const top = ny * field.height - h / 2;
    maxAgent.style.transform = `translate(${left}px, ${top}px)`;
  }

  function endMaxMission(silent) {
    state.maxActive = false;
    state.maxMission = null;
    player.classList.remove("max-away");
    maxAgent.hidden = true;
    maxAgent.classList.remove("dashing");
    maxAgent.innerHTML = "";
    document.body.classList.remove("is-max");
    state.loot.forEach((item) => {
      item.claimed = false;
      item.el.classList.remove("max-claimed");
    });
    if (!silent) updateHud();
  }

  function activateMax() {
    if (state.meter < 100 || state.maxActive || !state.running) return;
    state.meter = 0;
    state.maxActive = true;
    document.body.classList.add("is-max");

    const targets = state.loot
      .filter((item) => !LOOT[item.type].bad)
      .sort((a, b) => a.y - b.y || a.x - state.x);

    targets.forEach((item) => {
      item.claimed = true;
      item.el.classList.add("max-claimed");
    });

    const home = playerHome();
    maxAgent.innerHTML = maxDogSvg.outerHTML;
    maxAgent.hidden = false;
    maxAgent.classList.add("dashing");
    player.classList.add("max-away");
    placeMaxAgent(home.x, home.y);

    state.maxMission = {
      targets,
      index: 0,
      x: home.x,
      y: home.y,
      homeX: home.x,
      homeY: home.y,
      phase: targets.length ? "hunt" : "return",
      collected: 0,
    };

    showFloat(targets.length ? "MAX GO!" : "MAX!");
    updateHud();
  }

  function advanceMaxMission(dt) {
    const mission = state.maxMission;
    if (!mission) return;

    const speed = mission.phase === "return" ? 0.0028 : 0.0034;
    let tx = mission.homeX;
    let ty = mission.homeY;

    if (mission.phase === "hunt") {
      const target = mission.targets[mission.index];
      if (!target || !target.el.isConnected) {
        mission.index += 1;
        if (mission.index >= mission.targets.length) mission.phase = "return";
        return;
      }
      tx = target.x;
      ty = Math.max(0.08, target.y + 0.06);
    }

    const dx = tx - mission.x;
    const dy = ty - mission.y;
    const dist = Math.hypot(dx, dy) || 0.0001;
    const step = Math.min(dist, speed * dt);
    mission.x += (dx / dist) * step;
    mission.y += (dy / dist) * step;
    placeMaxAgent(mission.x, mission.y);

    if (dist > 0.035) return;

    if (mission.phase === "hunt") {
      const target = mission.targets[mission.index];
      if (target && state.loot.includes(target)) {
        catchItem(target, { fromMax: true });
        state.loot.splice(state.loot.indexOf(target), 1);
        mission.collected += 1;
      }
      mission.index += 1;
      if (mission.index >= mission.targets.length) {
        mission.phase = "return";
        const home = playerHome();
        mission.homeX = home.x;
        mission.homeY = home.y;
      }
      return;
    }

    if (mission.collected > 0) showFloat(`MAX ×${mission.collected}`);
    endMaxMission();
  }

  function miss() {
    state.lives -= 1;
    state.combo = 1;
    updateHud();
    showFloat("Miss");
    if (state.lives <= 0) endGame();
  }

  function catchItem(item, opts = {}) {
    const def = LOOT[item.type];
    if (def.bad) {
      state.combo = 1;
      showFloat("Coal!");
    } else {
      const gained = Math.round(def.points * state.combo);
      state.score += gained;
      state.combo = Math.min(8, state.combo + 1);
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      if (!opts.fromMax) {
        state.meter = Math.min(100, state.meter + def.meter);
      }
      if (item.type === "star" && !opts.fromMax) showFloat("+STAR");
    }
    item.el.remove();
    updateHud();
  }

  function tick(now) {
    if (!state.running) return;
    const dt = Math.min(40, now - state.last || 16);
    state.last = now;

    const speed = (state.keys.left ? -1 : 0) + (state.keys.right ? 1 : 0);
    if (speed !== 0) {
      state.x = clamp(state.x + speed * dt * 0.00055, 0.08, 0.92);
      placePlayer();
    }

    if (state.maxMission) advanceMaxMission(dt);

    state.spawnAcc += dt;
    const rate = state.spawnEvery * Math.max(0.45, 1 - state.score / 5000);
    if (state.spawnAcc >= rate) {
      state.spawnAcc = 0;
      spawnLoot();
    }

    const catchR = catchWidth();
    for (let i = state.loot.length - 1; i >= 0; i -= 1) {
      const item = state.loot[i];
      if (!item.claimed) {
        item.y += item.speed * dt * 0.00115;
      } else {
        // Hover gently so Max can snag them
        item.y += item.speed * dt * 0.00025;
      }
      item.el.style.transform = `translate(-50%, ${item.y * playfield.clientHeight}px)`;

      if (!item.claimed && item.y > 0.72 && item.y < 0.92 && Math.abs(item.x - state.x) < catchR) {
        catchItem(item);
        state.loot.splice(i, 1);
        continue;
      }

      if (item.y > 1.05) {
        item.el.remove();
        state.loot.splice(i, 1);
        if (!LOOT[item.type].bad && !item.claimed) miss();
        if (!state.running) return;
      }
    }

    requestAnimationFrame(tick);
  }

  function bindHold(btn, dir) {
    const down = (e) => {
      e.preventDefault();
      state.keys[dir] = true;
    };
    const up = () => {
      state.keys[dir] = false;
    };
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointerleave", up);
    btn.addEventListener("pointercancel", up);
  }

  bindHold(leftBtn, "left");
  bindHold(rightBtn, "right");
  maxBtn.addEventListener("click", activateMax);
  startBtn.addEventListener("click", resetGame);
  retryBtn.addEventListener("click", resetGame);

  scoreForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.pendingSave) return;
    state.lastSavedId = addScore(playerName.value, state.score, state.bestCombo);
    state.pendingSave = false;
    scoreForm.hidden = true;
    scoreStatus.hidden = false;
    scoreStatus.textContent = "Saved to the Whoville board.";
    refreshBoards(state.lastSavedId);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") state.keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") state.keys.right = true;
    if (e.key === " " || e.key === "Enter") {
      if (document.activeElement === playerName || document.activeElement === saveScoreBtn) return;
      if (!state.running && !startOverlay.hidden) {
        e.preventDefault();
        resetGame();
        return;
      }
      if (!state.running && !gameOverOverlay.hidden) {
        e.preventDefault();
        resetGame();
        return;
      }
      e.preventDefault();
      activateMax();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") state.keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") state.keys.right = false;
  });

  let dragging = false;
  playfield.addEventListener("pointerdown", (e) => {
    if (!state.running) return;
    dragging = true;
    playfield.setPointerCapture(e.pointerId);
    const rect = playfield.getBoundingClientRect();
    state.x = clamp((e.clientX - rect.left) / rect.width, 0.08, 0.92);
    placePlayer();
  });
  playfield.addEventListener("pointermove", (e) => {
    if (!dragging || !state.running) return;
    const rect = playfield.getBoundingClientRect();
    state.x = clamp((e.clientX - rect.left) / rect.width, 0.08, 0.92);
    placePlayer();
  });
  playfield.addEventListener("pointerup", () => {
    dragging = false;
  });

  window.addEventListener("resize", () => {
    if (state.running) placePlayer();
  });

  function spawnStars(count) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const star = document.createElement("span");
      star.className = "star";
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 55}%`;
      star.style.setProperty("--twinkle", `${2 + Math.random() * 3.5}s`);
      frag.appendChild(star);
    }
    stars.appendChild(frag);
  }

  function spawnSnow(count) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const flake = document.createElement("span");
      flake.className = "flake";
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.setProperty("--size", `${2 + Math.random() * 4}px`);
      flake.style.setProperty("--dur", `${7 + Math.random() * 10}s`);
      flake.style.setProperty("--delay", `${-Math.random() * 12}s`);
      flake.style.setProperty("--drift", `${-50 + Math.random() * 100}px`);
      frag.appendChild(flake);
    }
    snow.appendChild(frag);
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  spawnStars(reduceMotion ? 12 : 40);
  spawnSnow(reduceMotion ? 10 : 50);
  updateHud();
  refreshBoards();
})();
