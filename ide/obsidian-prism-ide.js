/* Obsidian Prism IDE — Stacked Pixel Pet Squad + Neon Click Ripple */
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

  // 2. Obsidian Prism Squad (Orange Crab, White Dragon, Purple Cat stacked on top, Blue Whale, Mini Crab, Mini Cat)
  const PETS = [
    {
      name: 'mini-crab', left: 10, bottom: 0, w: 22, h: 16, delay: '0s',
      svg: `<svg viewBox="0 0 16 12" width="22" height="16" shape-rendering="crispEdges">
        <rect x="2" y="3" width="12" height="6" fill="#d97757"/><rect x="4" y="4" width="2" height="2" fill="#141413"/><rect x="10" y="4" width="2" height="2" fill="#141413"/>
        <rect x="0" y="5" width="2" height="3" fill="#c25e3e"/><rect x="14" y="5" width="2" height="3" fill="#c25e3e"/>
        <rect x="3" y="9" width="2" height="2" fill="#b45334"/><rect x="11" y="9" width="2" height="2" fill="#b45334"/>
      </svg>`
    },
    {
      name: 'crab', left: 36, bottom: 0, w: 36, h: 28, delay: '0.3s',
      svg: `<svg viewBox="0 0 16 12" width="36" height="28" shape-rendering="crispEdges">
        <rect x="2" y="2" width="12" height="8" fill="#d97757"/><rect x="0" y="5" width="2" height="3" fill="#c25e3e"/><rect x="14" y="5" width="2" height="3" fill="#c25e3e"/>
        <rect x="4" y="4" width="2" height="2" fill="#141413"/><rect x="10" y="4" width="2" height="2" fill="#141413"/>
        <rect x="3" y="10" width="2" height="2" fill="#b45334"/><rect x="7" y="10" width="2" height="2" fill="#b45334"/><rect x="11" y="10" width="2" height="2" fill="#b45334"/>
      </svg>`
    },
    {
      name: 'white-dragon', left: 78, bottom: 0, w: 36, h: 26, delay: '0.6s',
      svg: `<svg viewBox="0 0 16 12" width="36" height="26" shape-rendering="crispEdges">
        <rect x="2" y="2" width="12" height="8" fill="#e2e8f0"/><rect x="3" y="3" width="10" height="6" fill="#f8fafc"/>
        <rect x="4" y="5" width="2" height="2" fill="#141413"/><rect x="10" y="5" width="2" height="2" fill="#141413"/>
        <rect x="14" y="6" width="2" height="2" fill="#cbd5e1"/>
        <rect x="3" y="10" width="2" height="2" fill="#94a3b8"/><rect x="11" y="10" width="2" height="2" fill="#94a3b8"/>
      </svg>`
    },
    {
      name: 'purple-cat', left: 80, bottom: 24, w: 34, h: 28, delay: '0.15s',
      svg: `<svg viewBox="0 0 16 14" width="34" height="28" shape-rendering="crispEdges">
        <rect x="2" y="1" width="2" height="2" fill="#947fd6"/><rect x="12" y="1" width="2" height="2" fill="#947fd6"/>
        <rect x="2" y="3" width="12" height="8" fill="#947fd6"/><rect x="4" y="5" width="2" height="2" fill="#141413"/><rect x="10" y="5" width="2" height="2" fill="#141413"/>
        <rect x="14" y="4" width="2" height="4" fill="#735eb5"/>
        <rect x="3" y="11" width="2" height="2" fill="#735eb5"/><rect x="11" y="11" width="2" height="2" fill="#735eb5"/>
      </svg>`
    },
    {
      name: 'blue-whale', left: 120, bottom: 0, w: 38, h: 28, delay: '0.45s',
      svg: `<svg viewBox="0 0 16 12" width="38" height="28" shape-rendering="crispEdges">
        <rect x="2" y="2" width="11" height="8" fill="#4e6fff"/><rect x="3" y="8" width="9" height="2" fill="#dbeafe"/>
        <rect x="4" y="5" width="2" height="2" fill="#141413"/><rect x="10" y="5" width="2" height="2" fill="#141413"/>
        <rect x="13" y="4" width="2" height="4" fill="#3450cf"/>
      </svg>`
    },
    {
      name: 'mini-stack', left: 164, bottom: 0, w: 28, h: 34, delay: '0.75s',
      svg: `<svg viewBox="0 0 14 18" width="28" height="34" shape-rendering="crispEdges">
        <rect x="2" y="2" width="10" height="6" fill="#947fd6"/><rect x="4" y="4" width="2" height="1" fill="#141413"/><rect x="8" y="4" width="2" height="1" fill="#141413"/>
        <rect x="2" y="9" width="10" height="6" fill="#d97757"/><rect x="4" y="11" width="2" height="1" fill="#141413"/><rect x="8" y="11" width="2" height="1" fill="#141413"/>
        <rect x="3" y="15" width="2" height="2" fill="#b45334"/><rect x="9" y="15" width="2" height="2" fill="#b45334"/>
      </svg>`
    }
  ];

  function mountPets() {
    if (document.getElementById('prism-ide-pets')) return;
    const dock = document.createElement('div');
    dock.id = 'prism-ide-pets';
    dock.title = 'Kéo để di chuyển đàn Pet';
    document.body.appendChild(dock);

    // Restore saved position if user dragged it
    try {
      const saved = JSON.parse(localStorage.getItem('prismIdePetsPos') || 'null');
      if (saved && typeof saved.right === 'number' && typeof saved.bottom === 'number') {
        dock.style.right = saved.right + 'px';
        dock.style.bottom = saved.bottom + 'px';
      }
    } catch {}

    PETS.forEach((p) => {
      const el = document.createElement('div');
      el.className = 'prism-pet';
      el.style.left = p.left + 'px';
      el.style.bottom = p.bottom + 'px';
      el.style.width = p.w + 'px';
      el.style.height = p.h + 'px';
      el.style.animationDelay = p.delay;
      el.innerHTML = p.svg;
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
      dock.appendChild(el);
    });

    // Drag to reposition anywhere over the chat composer
    let dragging = false, startX = 0, startY = 0, origRight = 26, origBottom = 136;
    dock.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origRight = parseFloat(getComputedStyle(dock).right) || 26;
      origBottom = parseFloat(getComputedStyle(dock).bottom) || 136;
      dock.setPointerCapture(e.pointerId);
    });
    dock.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const nr = Math.max(4, origRight - (e.clientX - startX));
      const nb = Math.max(24, origBottom - (e.clientY - startY));
      dock.style.right = nr + 'px';
      dock.style.bottom = nb + 'px';
    });
    dock.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      try {
        localStorage.setItem('prismIdePetsPos', JSON.stringify({
          right: parseFloat(dock.style.right) || 26,
          bottom: parseFloat(dock.style.bottom) || 136
        }));
      } catch {}
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountPets);
  } else {
    mountPets();
  }
})();
