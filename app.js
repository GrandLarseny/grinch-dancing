(() => {
  const dancer = document.getElementById("dancerWrap");
  const danceBtn = document.getElementById("danceBtn");
  const boostBtn = document.getElementById("boostBtn");
  const hint = document.getElementById("hint");
  const snow = document.getElementById("snow");
  const stars = document.getElementById("stars");

  let dancing = true;
  let boost = 1;
  let boostTimer = null;

  function setDancing(on) {
    dancing = on;
    dancer.classList.toggle("dancing", on);
    dancer.classList.toggle("paused", !on);
    danceBtn.setAttribute("aria-pressed", String(on));
    danceBtn.querySelector(".cta-label").textContent = on ? "Keep Dancing" : "Start Dancing";
    hint.textContent = on
      ? "Tap the Grinch or mash Faster for peak mischief."
      : "He's frozen mid-scheme. Hit Start Dancing.";
  }

  function bumpBoost() {
    boost = Math.min(2.4, boost + 0.35);
    document.documentElement.style.setProperty("--boost", String(boost));
    boostBtn.classList.add("hot");
    hint.textContent =
      boost >= 2.2
        ? "Maximum Grinch velocity. Whoville can't keep up."
        : `Speed x${boost.toFixed(1)} — the grin widens.`;

    clearTimeout(boostTimer);
    boostTimer = setTimeout(() => {
      boost = 1;
      document.documentElement.style.setProperty("--boost", "1");
      boostBtn.classList.remove("hot");
      if (dancing) {
        hint.textContent = "Tap the Grinch or mash Faster for peak mischief.";
      }
    }, 2800);
  }

  danceBtn.addEventListener("click", () => setDancing(!dancing));
  boostBtn.addEventListener("click", () => {
    if (!dancing) setDancing(true);
    bumpBoost();
  });
  dancer.addEventListener("click", () => {
    if (!dancing) setDancing(true);
    else bumpBoost();
  });

  function spawnStars(count) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const star = document.createElement("span");
      star.className = "star";
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 55}%`;
      star.style.setProperty("--twinkle", `${2.2 + Math.random() * 3.5}s`);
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
      const size = 2 + Math.random() * 5;
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.setProperty("--size", `${size}px`);
      flake.style.setProperty("--dur", `${7 + Math.random() * 10}s`);
      flake.style.setProperty("--delay", `${-Math.random() * 12}s`);
      flake.style.setProperty("--drift", `${-50 + Math.random() * 100}px`);
      flake.style.setProperty("--opacity", `${0.35 + Math.random() * 0.55}`);
      frag.appendChild(flake);
    }
    snow.appendChild(frag);
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  spawnStars(reduceMotion ? 18 : 56);
  spawnSnow(reduceMotion ? 18 : 90);
  setDancing(true);
})();
