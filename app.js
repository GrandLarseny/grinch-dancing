(() => {
  const dancer = document.getElementById("dancerWrap");
  const danceBtn = document.getElementById("danceBtn");
  const boostBtn = document.getElementById("boostBtn");
  const maxBtn = document.getElementById("maxBtn");
  const hint = document.getElementById("hint");
  const snow = document.getElementById("snow");
  const stars = document.getElementById("stars");
  const maxFlash = document.getElementById("maxFlash");
  const maxBadge = document.getElementById("maxBadge");
  const booBurst = document.getElementById("booBurst");

  let dancing = true;
  let boost = 1;
  let boostTimer = null;
  let maxTimer = null;

  const idleHint = "Tap the duo, mash Faster, or hit MAX for the dog.";

  function setDancing(on) {
    dancing = on;
    dancer.classList.toggle("dancing", on);
    dancer.classList.toggle("paused", !on);
    danceBtn.setAttribute("aria-pressed", String(on));
    danceBtn.querySelector(".cta-label").textContent = on ? "Keep Dancing" : "Start Dancing";
    hint.textContent = on ? idleHint : "Even Max froze. Hit Start Dancing.";
  }

  function clearBoostTimers() {
    clearTimeout(boostTimer);
    clearTimeout(maxTimer);
  }

  function resetBoostSoon(ms) {
    clearBoostTimers();
    boostTimer = setTimeout(() => {
      boost = 1;
      document.documentElement.style.setProperty("--boost", "1");
      document.body.classList.remove("is-max");
      boostBtn.classList.remove("hot");
      maxBtn.classList.remove("active");
      maxBadge.hidden = true;
      if (dancing) hint.textContent = idleHint;
    }, ms);
  }

  function bumpBoost() {
    if (!dancing) setDancing(true);
    boost = Math.min(2.6, boost + 0.4);
    document.documentElement.style.setProperty("--boost", String(boost));
    document.body.classList.remove("is-max");
    boostBtn.classList.add("hot");
    maxBtn.classList.remove("active");
    maxBadge.hidden = true;
    hint.textContent =
      boost >= 2.4
        ? "Almost MAX — give the dog his moment."
        : `Speed x${boost.toFixed(1)} — Max's antler wobbles harder.`;
    resetBoostSoon(2600);
  }

  function goMax() {
    if (!dancing) setDancing(true);
    boost = 3.4;
    document.documentElement.style.setProperty("--boost", String(boost));
    document.body.classList.add("is-max");
    boostBtn.classList.remove("hot");
    maxBtn.classList.add("active");
    maxBadge.hidden = false;
    hint.textContent = "BOO! Max and the Grinch just stole your calm.";

    maxFlash.classList.remove("pop");
    void maxFlash.offsetWidth;
    maxFlash.classList.add("pop");

    booBurst.classList.remove("show");
    void booBurst.offsetWidth;
    booBurst.classList.add("show");

    dancer.classList.remove("boo-jump");
    void dancer.offsetWidth;
    dancer.classList.add("boo-jump");
    clearTimeout(maxTimer);
    maxTimer = setTimeout(() => dancer.classList.remove("boo-jump"), 600);

    resetBoostSoon(4200);
  }

  danceBtn.addEventListener("click", () => setDancing(!dancing));
  boostBtn.addEventListener("click", bumpBoost);
  maxBtn.addEventListener("click", goMax);
  dancer.addEventListener("click", () => {
    if (!dancing) setDancing(true);
    else bumpBoost();
  });
  dancer.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      dancer.click();
    }
  });

  function spawnStars(count) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const star = document.createElement("span");
      star.className = "star";
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 58}%`;
      star.style.setProperty("--twinkle", `${2 + Math.random() * 3.8}s`);
      star.style.animationDelay = `${Math.random() * 3}s`;
      frag.appendChild(star);
    }
    stars.appendChild(frag);
  }

  function spawnSnow(count) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const flake = document.createElement("span");
      flake.className = "flake";
      const size = 2 + Math.random() * 5.5;
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.setProperty("--size", `${size}px`);
      flake.style.setProperty("--dur", `${6.5 + Math.random() * 11}s`);
      flake.style.setProperty("--delay", `${-Math.random() * 12}s`);
      flake.style.setProperty("--drift", `${-60 + Math.random() * 120}px`);
      flake.style.setProperty("--opacity", `${0.35 + Math.random() * 0.55}`);
      frag.appendChild(flake);
    }
    snow.appendChild(frag);
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  spawnStars(reduceMotion ? 16 : 64);
  spawnSnow(reduceMotion ? 16 : 100);
  setDancing(true);
})();
