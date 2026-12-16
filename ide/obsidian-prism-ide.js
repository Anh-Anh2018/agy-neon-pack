/* Obsidian Prism IDE — Stacked Pixel Pet Squad + Neon Click Ripple (100% Trusted-Types Safe, zero innerHTML) */
(function () {
  if (window.__prismIdeLoaded) return;
  window.__prismIdeLoaded = true;

  const SVG_NS = 'http://www.w3.org/2000/svg';

  // 1. Neon Click Ripple
  window.addEventListener('pointerdown', (e) => {
    const r = document.createElement('div');
    r.className = 'prism-ide-ripple';
    r.style.left = e.clientX + 'px';
    r.style.top = e.clientY + 'px';
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 580);
  }, { passive: true });

  // Helper: build crisp pixel-art SVG using pure DOM APIs (no innerHTML)
  function makeSvg(vbW, vbH, w, h, rects) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${vbW} ${vbH}`);
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));
    svg.setAttribute('shape-rendering', 'crispEdges');
    for (const [x, y, rw, rh, fill] of rects) {
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(x));
      rect.setAttribute('y', String(y));
      rect.setAttribute('width', String(rw));
      rect.setAttribute('height', String(rh));
      rect.setAttribute('fill', fill);
      svg.appendChild(rect);
    }
    return svg;
  }

  // 2. Obsidian Prism 6-Pet Stacked Squad
  const PETS = [
    {
      left: 10, bottom: 0, w: 22, h: 16, vbW: 16, vbH: 12, delay: '0s',
      rects: [
        [2,3,12,6,'#d97757'],[4,4,2,2,'#141413'],[10,4,2,2,'#141413'],
        [0,5,2,3,'#c25e3e'],[14,5,2,3,'#c25e3e'],[3,9,2,2,'#b45334'],[11,9,2,2,'#b45334']
      ]
    },
    {
      left: 36, bottom: 0, w: 36, h: 28, vbW: 16, vbH: 12, delay: '0.3s',
      rects: [
        [2,2,12,8,'#d97757'],[0,5,2,3,'#c25e3e'],[14,5,2,3,'#c25e3e'],
        [4,4,2,2,'#141413'],[10,4,2,2,'#141413'],
        [3,10,2,2,'#b45334'],[7,10,2,2,'#b45334'],[11,10,2,2,'#b45334']
      ]
    },
    {
      left: 78, bottom: 0, w: 36, h: 26, vbW: 16, vbH: 12, delay: '0.6s',
      rects: [
        [2,2,12,8,'#e2e8f0'],[3,3,10,6,'#f8fafc'],[4,5,2,2,'#141413'],[10,5,2,2,'#141413'],
        [14,6,2,2,'#cbd5e1'],[3,10,2,2,'#94a3b8'],[11,10,2,2,'#94a3b8']
      ]
    },
    {
      left: 80, bottom: 24, w: 34, h: 28, vbW: 16, vbH: 14, delay: '0.15s',
      rects: [
        [2,1,2,2,'#947fd6'],[12,1,2,2,'#947fd6'],[2,3,12,8,'#947fd6'],
        [4,5,2,2,'#141413'],[10,5,2,2,'#141413'],[14,4,2,4,'#735eb5'],
        [3,11,2,2,'#735eb5'],[11,11,2,2,'#735eb5']
      ]
    },
    {
      left: 120, bottom: 0, w: 38, h: 28, vbW: 16, vbH: 12, delay: '0.45s',
      rects: [
        [2,2,11,8,'#4e6fff'],[3,8,9,2,'#dbeafe'],[4,5,2,2,'#141413'],[10,5,2,2,'#141413'],
        [13,4,2,4,'#3450cf']
      ]
    },
    {
      left: 164, bottom: 0, w: 28, h: 34, vbW: 14, vbH: 18, delay: '0.75s',
      rects: [
        [2,2,10,6,'#947fd6'],[4,4,2,1,'#141413'],[8,4,2,1,'#141413'],
        [2,9,10,6,'#d97757'],[4,11,2,1,'#141413'],[8,11,2,1,'#141413'],
        [3,15,2,2,'#b45334'],[9,15,2,2,'#b45334']
      ]
    }
  ];

  function mountPets() {
    if (!document.body) { setTimeout(mountPets, 250); return; }
    if (document.getElementById('prism-ide-pets')) return;

    const dock = document.createElement('div');
    dock.id = 'prism-ide-pets';
    dock.title = 'Kéo để di chuyển đàn Pet';
    document.body.appendChild(dock);

    try {
      const saved = JSON.parse(localStorage.getItem('prismIdePetsPos') || 'null');
      if (saved && typeof saved.right === 'number' && typeof saved.bottom === 'number') {
        dock.style.right = saved.right + 'px';
        dock.style.bottom = saved.bottom + 'px';
      }
    } catch {}

    for (const p of PETS) {
      const el = document.createElement('div');
      el.className = 'prism-pet';
      el.style.left = p.left + 'px';
      el.style.bottom = p.bottom + 'px';
      el.style.width = p.w + 'px';
      el.style.height = p.h + 'px';
      el.style.animationDelay = p.delay;
      el.appendChild(makeSvg(p.vbW, p.vbH, p.w, p.h, p.rects));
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
    }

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
      dock.style.right = Math.max(4, origRight - (e.clientX - startX)) + 'px';
      dock.style.bottom = Math.max(24, origBottom - (e.clientY - startY)) + 'px';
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
