(() => {
  const cast = document.getElementById("cast");
  const danceBtn = document.getElementById("danceBtn");
  const boostBtn = document.getElementById("boostBtn");
  const hint = document.getElementById("hint");
  const spinPivot = document.getElementById("spinPivot");
  const maxPop = document.getElementById("maxPop");
  const stars = document.getElementById("stars");
  const snowFar = document.getElementById("snowFar");
  const snowNear = document.getElementById("snowNear");
  const snowFront = document.getElementById("snowFront");
  const root = document.documentElement;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const LEVELS = {
    groove: {
      boost: 1,
      hop: 1,
      sway: 1,
      label: "Faster",
      pressed: false,
      max: false,
      hold: 0,
      hint: "Tap the Grinch — then MAX.",
      boostLabel: "Dance faster",
    },
    fast: {
      boost: 1.65,
      hop: 1.35,
      sway: 1.16,
      label: "MAX",
      pressed: true,
      max: false,
      hold: 4800,
      hint: "One more tap for MAX.",
      boostLabel: "Push the dance to max",
    },
    max: {
      boost: 2.2,
      hop: 1.62,
      sway: 1.28,
      label: "MAX",
      pressed: true,
      max: true,
      hold: 3400,
      hint: "MAX. Max can barely keep up.",
      boostLabel: "Max energy. Activate to keep it going.",
    },
  };

  let dancing = true;
  let level = "groove";
  let timer = 0;
  let remaining = 0;
  let stamp = 0;
  let spinToken = 0;

  function wantsMotion() {
    return !motionQuery.matches;
  }

  function setLabel(button, text) {
    button.querySelector(".cta-label").textContent = text;
  }

  function castLabel() {
    if (!dancing) return "The Grinch and Max, paused. Activate to dance.";
    if (level === "max") return "The Grinch and Max at max energy. Activate to keep MAX going.";
    if (level === "fast") return "The Grinch and Max dancing fast. Activate for MAX.";
    return "The Grinch and Max dancing. Activate to dance faster.";
  }

  function arm(ms) {
    clearTimeout(timer);
    timer = 0;
    remaining = ms || 0;
    if (!remaining || !dancing) return;
    stamp = performance.now();
    timer = setTimeout(stepDown, remaining);
  }

  function freeze() {
    if (!timer) return;
    remaining = Math.max(0, remaining - (performance.now() - stamp));
    clearTimeout(timer);
    timer = 0;
  }

  function thaw() {
    if (remaining > 50) arm(remaining);
  }

  function stepDown() {
    timer = 0;
    setLevel(level === "max" ? "fast" : "groove", false);
  }

  function setLevel(next, burst) {
    level = next;
    const cfg = LEVELS[next];
    root.style.setProperty("--boost", String(cfg.boost));
    root.style.setProperty("--hop", String(cfg.hop));
    root.style.setProperty("--sway", String(cfg.sway));
    document.body.dataset.energy = next;
    boostBtn.classList.toggle("is-max", cfg.max);
    boostBtn.setAttribute("aria-pressed", String(cfg.pressed));
    boostBtn.setAttribute("aria-label", cfg.boostLabel);
    setLabel(boostBtn, cfg.label);
    if (dancing) hint.textContent = cfg.hint;
    cast.setAttribute("aria-label", castLabel());
    if (burst) doBurst();
    arm(cfg.hold);
  }

  function doBurst() {
    if (!wantsMotion()) return;
    spinToken += 1;
    const token = spinToken;
    spinPivot.classList.remove("spinning");
    maxPop.classList.remove("popping");
    void spinPivot.getBoundingClientRect();
    spinPivot.classList.add("spinning");
    maxPop.classList.add("popping");
    const onEnd = (event) => {
      if (event.animationName !== "spin-burst" || token !== spinToken) return;
      spinPivot.classList.remove("spinning");
      spinPivot.removeEventListener("animationend", onEnd);
    };
    spinPivot.addEventListener("animationend", onEnd);
  }

  function setDancing(on) {
    if (dancing && !on) freeze();
    const was = dancing;
    dancing = on;
    cast.classList.toggle("paused", !on);
    document.body.classList.toggle("is-paused", !on);
    danceBtn.setAttribute("aria-pressed", on ? "true" : "false");
    danceBtn.setAttribute("aria-label", on ? "Pause the dance" : "Resume the dance");
    setLabel(danceBtn, on ? "Pause" : "Dance");
    hint.textContent = on ? LEVELS[level].hint : "Paused mid-scheme.";
    cast.setAttribute("aria-label", castLabel());
    if (on && !was) thaw();
  }

  function pushEnergy() {
    if (level === "groove") setLevel("fast", false);
    else setLevel("max", true);
  }

  function onCast() {
    if (!dancing) setDancing(true);
    else pushEnergy();
  }

  function onBoost() {
    if (!dancing) setDancing(true);
    pushEnergy();
  }

  danceBtn.addEventListener("click", () => setDancing(!dancing));
  boostBtn.addEventListener("click", onBoost);
  cast.addEventListener("click", onCast);
  cast.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onCast();
    }
  });

  function makeStar() {
    const star = document.createElement("span");
    star.className = "star";
    if (Math.random() < 0.16) star.classList.add("gold");
    const size = Math.random() < 0.12 ? 3.2 : 1.4 + Math.random() * 1.6;
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 52}%`;
    star.style.setProperty("--size", `${size}px`);
    star.style.setProperty("--twinkle", `${2.4 + Math.random() * 3.8}s`);
    star.style.setProperty("--delay", `${Math.random() * 3}s`);
    return star;
  }

  function makeFlake(layer, motion) {
    const flake = document.createElement("span");
    flake.className = "flake";
    const size = layer === "far" ? 1.6 + Math.random() * 2 : layer === "near" ? 2.6 + Math.random() * 3 : 3.5 + Math.random() * 4.5;
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.setProperty("--size", `${size}px`);
    flake.style.setProperty("--opacity", `${layer === "far" ? 0.28 + Math.random() * 0.3 : 0.45 + Math.random() * 0.45}`);
    if (motion) {
      const dur = layer === "far" ? 12 + Math.random() * 10 : layer === "near" ? 8 + Math.random() * 8 : 5.5 + Math.random() * 5;
      flake.classList.add("falling");
      flake.style.setProperty("--dur", `${dur}s`);
      flake.style.setProperty("--delay", `${-Math.random() * 14}s`);
      flake.style.setProperty("--drift", `${-46 + Math.random() * 92}px`);
    } else {
      flake.style.top = `${Math.random() * 100}%`;
    }
    return flake;
  }

  function fillLayer(node, count, factory) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) frag.appendChild(factory());
    node.replaceChildren(frag);
  }

  function fillSky() {
    const motion = wantsMotion();
    fillLayer(stars, motion ? 46 : 18, makeStar);
    fillLayer(snowFar, motion ? 26 : 8, () => makeFlake("far", motion));
    fillLayer(snowNear, motion ? 18 : 6, () => makeFlake("near", motion));
    fillLayer(snowFront, motion ? 12 : 5, () => makeFlake("front", motion));
  }

  motionQuery.addEventListener("change", fillSky);
  fillSky();
  setDancing(true);
  setLevel("groove", false);
})();
