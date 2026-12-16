/* Obsidian Prism IDE — Pixel Pets + Neon Click Ripple */
(function () {
  if (window.__prismIdeLoaded) return;
  window.__prismIdeLoaded = true;

  // 1. Neon Click Ripple
  window.addEventListener('pointerdown', (e) => {
    const r = document.createElement('div');
    r.className = 'prism-ide-ripple';
    r.style.left = e.clientX + 'px';
    r.style.top = e.clientY + 'px';
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 580);
  }, { passive: true });

  // 2. Crisp 16x16 Pixel-Art Pet Sprites (Cat, Crab, Whale, Bot)
  const SPRITES = {
    cat: `<svg viewBox="0 0 16 16" width="28" height="28" shape-rendering="crispEdges">
      <rect x="2" y="1" width="2" height="2" fill="#947fd6"/><rect x="12" y="1" width="2" height="2" fill="#947fd6"/>
      <rect x="2" y="3" width="12" height="8" fill="#947fd6"/><rect x="3" y="4" width="10" height="6" fill="#a89fc4"/>
      <rect x="4" y="6" width="2" height="2" fill="#141413"/><rect x="10" y="6" width="2" height="2" fill="#141413"/>
      <rect x="7" y="8" width="2" height="1" fill="#f0abfc"/>
      <rect x="3" y="11" width="2" height="3" fill="#735eb5"/><rect x="11" y="11" width="2" height="3" fill="#735eb5"/>
    </svg>`,
    crab: `<svg viewBox="0 0 16 16" width="28" height="28" shape-rendering="crispEdges">
      <rect x="1" y="4" width="2" height="4" fill="#f97316"/><rect x="13" y="4" width="2" height="4" fill="#f97316"/>
      <rect x="3" y="4" width="10" height="7" fill="#fb923c"/><rect x="4" y="5" width="8" height="5" fill="#fdba74"/>
      <rect x="5" y="6" width="2" height="2" fill="#141413"/><rect x="9" y="6" width="2" height="2" fill="#141413"/>
      <rect x="3" y="11" width="2" height="3" fill="#ea580c"/><rect x="7" y="11" width="2" height="3" fill="#ea580c"/><rect x="11" y="11" width="2" height="3" fill="#ea580c"/>
    </svg>`,
    whale: `<svg viewBox="0 0 16 16" width="28" height="28" shape-rendering="crispEdges">
      <rect x="7" y="1" width="2" height="2" fill="#38bdf8"/>
      <rect x="2" y="4" width="11" height="7" fill="#4e6fff"/><rect x="3" y="9" width="9" height="2" fill="#c7d6ff"/>
      <rect x="13" y="6" width="2" height="3" fill="#3450cf"/>
      <rect x="4" y="6" width="2" height="2" fill="#141413"/>
    </svg>`,
    bot: `<svg viewBox="0 0 16 16" width="28" height="28" shape-rendering="crispEdges">
      <rect x="7" y="1" width="2" height="2" fill="#e884fc"/>
      <rect x="3" y="3" width="10" height="8" fill="#3f3f46"/><rect x="4" y="4" width="8" height="6" fill="#18181b"/>
      <rect x="5" y="6" width="2" height="2" fill="#38bdf8"/><rect x="9" y="6" width="2" height="2" fill="#38bdf8"/>
      <rect x="4" y="11" width="3" height="3" fill="#7c3aed"/><rect x="9" y="11" width="3" height="3" fill="#7c3aed"/>
    </svg>`
  };

  function mountPets() {
    if (document.getElementById('prism-ide-pets')) return;
    const dock = document.createElement('div');
    dock.id = 'prism-ide-pets';
    document.body.appendChild(dock);

    const pets = ['cat', 'crab', 'whale', 'bot'].map((kind, i) => {
      const el = document.createElement('div');
      el.className = 'prism-pet';
      el.innerHTML = SPRITES[kind];
      el.title = 'Obsidian Prism Pet (' + kind + ')';
      dock.appendChild(el);
      const state = {
        el,
        x: 40 + i * 70,
        vx: (i % 2 === 0 ? 1 : -1) * (0.35 + i * 0.08),
        bob: i * 1.4
      };
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        el.classList.remove('hop');
        void el.offsetWidth;
        el.classList.add('hop');
        const h = document.createElement('div');
        h.className = 'prism-pet-heart';
        h.textContent = '*';
        h.style.left = ev.clientX + 'px';
        h.style.top = (ev.clientY - 10) + 'px';
        document.body.appendChild(h);
        setTimeout(() => h.remove(), 920);
      });
      return state;
    });

    function tick() {
      const maxX = Math.max(200, dock.clientWidth - 36);
      for (const p of pets) {
        p.x += p.vx;
        p.bob += 0.08;
        if (p.x <= 4) { p.x = 4; p.vx = Math.abs(p.vx); }
        else if (p.x >= maxX) { p.x = maxX; p.vx = -Math.abs(p.vx); }
        const flip = p.vx < 0 ? -1 : 1;
        const dy = Math.round(Math.sin(p.bob) * 2);
        p.el.style.left = p.x.toFixed(1) + 'px';
        p.el.style.bottom = Math.max(0, dy) + 'px';
        p.el.style.transform = `scaleX(${flip})`;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountPets);
  } else {
    mountPets();
  }
})();
