/* Modo sitio: abre un index.html de tu PC y lo edita visualmente.
   Va aparte de builder.js; solo usa los elementos añadidos en builder.html. */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const tx = (s, p) => (window.__i18n ? window.__i18n.t(s, p) : s);   // traduce al idioma del editor
  const STYLE = '.__hov{outline:1px dashed #07c9d7!important;outline-offset:-1px}.__sel{outline:2px solid #07c9d7!important;outline-offset:-2px}';
  const fr = $('#siteFrame');
  let doc = null, sel = null, name = 'index.html', hist = [], pos = -1;
  let curKey = '', curDir = '', dirty = false, pendingHash = '', pendingDirty = false, curView = '';
  const stash = new Map(); // páginas editadas a las que ya no estás viendo

  const inSite = () => document.body.dataset.mode === 'site';
  const B = () => window.__builder;
  const hintTxt = (m) => { $('#layersHint').textContent = tx(m === 'site' ? '(estructura de la página)' : '(arriba = al frente)'); };
  const setMode = (m) => {
    document.body.dataset.mode = m;
    hintTxt(m);
    if (m === 'site') activate();
    else if (B()) { B().renderAll(); B().updateUndo(); requestAnimationFrame(() => B().fit()); }
    if (B()) B().renderPagesBar();
  };
  // Al entrar al sitio, los paneles del editor pasan a trabajar sobre su HTML
  function activate() {
    btns(); syncPanels(); renderTree();
    $('#siteEmpty').hidden = !!doc;
  }
  // El diseñador ya se redibujó solo (builder.js); aquí solo se restablece lo que es del modo sitio
  function leave() {
    hintTxt('design');
    if (B()) B().updateUndo();
  }
  window.__site = { enter: () => setMode('site'), leave, name: () => (doc ? name : '') };
  const cs = (el) => doc.defaultView.getComputedStyle(el);
  // Muchos sitios usan `zoom` en html/body (el tuyo: html{zoom:.85}). Los rectángulos y el puntero van en píxeles de pantalla,
  // pero los px que escribimos en style se escalan por ese zoom: hay que convertir entre ambos.
  const zf = () => { let z = 1; if (doc) for (const el of [doc.documentElement, doc.body]) z *= parseFloat(cs(el).zoom) || 1; return z || 1; };
  const hexCtx = document.createElement('canvas').getContext('2d');
  const hex = (c) => {
    if (!c || c === 'transparent') return '#ffffff';
    hexCtx.fillStyle = '#000'; hexCtx.fillStyle = c;          // el navegador normaliza cualquier formato de color
    const v = hexCtx.fillStyle;
    if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
    const m = String(v).match(/[\d.]+/g);                      // rgba(r, g, b, a)
    if (!m || (m.length > 3 && +m[3] === 0)) return '#ffffff';
    return '#' + m.slice(0, 3).map((n) => Math.round(+n).toString(16).padStart(2, '0')).join('');
  };
  const base = (v) => v.split(/[?#]/)[0].split('/').pop().toLowerCase();
  const isRemote = (v) => /^(https?:|data:|blob:|\/\/|#|mailto:|tel:)/i.test(v);

  /* ---------- Abrir (carpeta o archivos sueltos) ---------- */
  const pickDir = () => $('#siteDirInput').click();
  const pickFiles = () => $('#siteInput').click();
  $('#openSiteBtn').addEventListener('click', pickDir);
  $('#siteEmptyBtn').addEventListener('click', pickDir);
  $('#siteEmptyFilesBtn').addEventListener('click', pickFiles);

  const pth = (f) => (f.webkitRelativePath || f.name).replace(/\\/g, '/').toLowerCase();
  const dirOf = (p) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '');
  const resolve = (dir, ref) => {
    const out = [];
    for (const s of (ref.startsWith('/') ? ref.slice(1) : dir + ref).split('/')) {
      if (s === '' || s === '.') continue;
      if (s === '..') out.pop(); else out.push(s);
    }
    return out.join('/').toLowerCase();
  };
  let byPath = {}, byBase = {}, cache = new Map();
  const find = (dir, ref) => {
    let r = ref.split(/[?#]/)[0];
    try { r = decodeURIComponent(r); } catch { /* ruta tal cual */ }
    return byPath[resolve(dir, r)] || byBase[base(r)] || null;
  };
  // URL local de cada archivo, solo de los que se usan; los CSS reescriben sus url(...)
  const urlFor = (f) => { if (!cache.has(f)) cache.set(f, mk(f)); return cache.get(f); };
  async function mk(f) {
    if (!/\.css$/i.test(f.name)) return URL.createObjectURL(f);
    const dir = dirOf(pth(f)); let txt = await f.text();
    const re = /url\(\s*(['"]?)([^)'"]+)\1\s*\)/g;
    const reps = await Promise.all([...txt.matchAll(re)].map(async (m) => {
      if (isRemote(m[2])) return null;
      const g = find(dir, m[2]); return g ? urlFor(g) : null;
    }));
    let i = 0; txt = txt.replace(re, (m) => { const r = reps[i++]; return r ? 'url(' + r + ')' : m; });
    return URL.createObjectURL(new Blob([txt], { type: 'text/css' }));
  }

  async function openFiles(fl) {
    fl = fl.filter((f) => !/(^|\/)(\.git|node_modules)\//i.test((f.webkitRelativePath || f.name).replace(/\\/g, '/')));   // carpetas pesadas que no son del sitio
    if (!fl.length) return;
    const htmls = fl.filter((f) => /\.html?$/i.test(f.name));
    if (!htmls.length) { alert(tx('No encontré ningún archivo .html en lo que elegiste.')); return; }
    const rank = (f) => { const p = pth(f); return [p.split('/').length, /(^|\/)index\.html?$/.test(p) ? 0 : 1, p]; };
    htmls.sort((x, y) => { const a = rank(x), b = rank(y); return a[0] - b[0] || a[1] - b[1] || a[2].localeCompare(b[2]); });
    byPath = {}; byBase = {}; cache = new Map();
    fl.forEach((f) => { byPath[pth(f)] = f; if (!byBase[f.name.toLowerCase()]) byBase[f.name.toLowerCase()] = f; });
    const h = htmls[0]; name = h.name;
    stash.clear(); curKey = pth(h); curDir = dirOf(curKey); pendingHash = ''; pendingDirty = false;
    await load(await h.text(), curDir);
  }
  $('#siteDirInput').addEventListener('change', (e) => { const fl = [...e.target.files]; e.target.value = ''; openFiles(fl); });
  $('#siteInput').addEventListener('change', (e) => { const fl = [...e.target.files]; e.target.value = ''; openFiles(fl); });

  async function load(txt, hdir) {
    const d = new DOMParser().parseFromString(txt, 'text/html');
    await Promise.all([...d.querySelectorAll('[src],link[href]')].map(async (el) => {
      const a = el.hasAttribute('src') ? 'src' : 'href', v = el.getAttribute(a);
      if (isRemote(v)) return;
      const f = find(hdir, v); if (!f) return;
      el.setAttribute('data-o' + a, v); el.setAttribute(a, await urlFor(f));
    }));
    show(d);
  }
  function show(d) {
    const st = d.createElement('style'); st.id = '__ed'; st.textContent = STYLE; d.head.appendChild(st);
    fr.onload = init;
    fr.srcdoc = '<!DOCTYPE html>' + d.documentElement.outerHTML;
  }

  function init() {
    doc = fr.contentDocument; sel = null; curView = ''; hist = []; pos = -1; dirty = pendingDirty; pendingDirty = false;
    $('#siteEmpty').hidden = true; $('#siteName').textContent = name; $('#siteTools').hidden = true;
    $('#siteHint').hidden = false;
    mkHandles();
    doc.addEventListener('mouseover', (e) => {
      doc.querySelectorAll('.__hov').forEach((x) => x.classList.remove('__hov'));
      if (e.target.closest('#__rz')) return;
      pick(e).classList.add('__hov');
    });
    doc.addEventListener('click', (e) => {
      if (e.target.isContentEditable) return;
      e.preventDefault();
      if (e.target.closest('#__rz')) return;
      if (noClick) { noClick = false; return; }
      const a = pick(e).closest('a');
      if ((e.ctrlKey || e.metaKey) && a) { follow(a); return; }
      select(pick(e));
    }, true);
    doc.addEventListener('dblclick', (e) => { if (!e.target.closest('#__rz')) edit(pick(e)); });
    doc.addEventListener('keydown', (e) => keys(e, true));
    doc.addEventListener('pointerdown', dragStart);
    doc.addEventListener('pointermove', dragMove);
    doc.addEventListener('pointerup', dragEnd);
    doc.addEventListener('pointercancel', dragEnd);
    fillViews();
    snap();
    document.body.dataset.mode = 'site';
    setMode('site');
    if (pendingHash) { const h = pendingHash; pendingHash = ''; goHash(h); }
  }

  /* ---------- Modo lienzo: mover y redimensionar con libertad ----------
     Arrastrar mueve el elemento seleccionado (con guías que se imantan a los demás elementos; Alt las desactiva)
     y las manijas lo redimensionan. Un elemento de flujo normal se desplaza con position:relative + left/top
     (el resto de la página no se mueve); los que ya son absolute/fixed, como los que añades desde el panel,
     usan directamente su left/top. */
  const NOMOVE = ['HTML', 'BODY'];
  const SNAP = 6;
  let drag = null, rz = null, rd = null, noClick = false, lbl = null, gv = null, gh = null, gd = null;

  function origin(el) {
    if (cs(el).position === 'static') el.style.position = 'relative';
    const c = cs(el);
    return { l: parseFloat(el.style.left) || parseFloat(c.left) || 0, t: parseFloat(el.style.top) || parseFloat(c.top) || 0 };
  }
  // Bordes y centros (en coordenadas de la ventana) de la pantalla y de los demás elementos: las guías se imantan a ellos
  function targets(el) {
    const w = doc.defaultView, xs = [0, w.innerWidth / 2, w.innerWidth], ys = [0, w.innerHeight / 2, w.innerHeight];
    let n = 0;
    for (const o of doc.body.querySelectorAll('*')) {
      if (n > 300) break;
      if (o === el || el.contains(o) || o.contains(el) || SKIP.test(o.tagName)) continue;
      const r = o.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      xs.push(r.left, r.left + r.width / 2, r.right); ys.push(r.top, r.top + r.height / 2, r.bottom); n++;
    }
    return { xs, ys };
  }
  const near = (v, arr) => { let best = null, bd = SNAP + 1; arr.forEach((t) => { const d = Math.abs(v - t); if (d < bd) { bd = d; best = t; } }); return bd <= SNAP ? best : null; };
  // Las capas de ayuda (caja, manijas, guías) viven dentro del html con zoom: se les aplica el zoom inverso para que midan px reales
  function unzoom() { const z = zf(), k = z === 1 ? '' : String(1 / z); rz.style.zoom = k; gd.style.zoom = k; }
  function guides(x, y) {
    if (!gv) return;
    unzoom();
    gv.style.display = x === null ? 'none' : 'block'; gh.style.display = y === null ? 'none' : 'block';
    if (x !== null) gv.style.left = x + 'px';
    if (y !== null) gh.style.top = y + 'px';
  }

  // Elementos "fantasma": hojas sin nada visible (transparentes, sin texto, borde ni fondo) que igual reciben el clic.
  // Se saltan para seleccionar lo que realmente ves bajo el cursor (a los fantasmas se llega con Capas o las migas).
  const MEDIA = /^(IMG|SVG|VIDEO|CANVAS|INPUT|TEXTAREA|SELECT|IFRAME|PICTURE)$/i;
  function visible(el) {
    const c = cs(el);
    if (c.display === 'none' || c.visibility === 'hidden' || parseFloat(c.opacity) === 0) return false;
    if (MEDIA.test(el.tagName) || el.children.length) return true;
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return true;
    if (!/^rgba\(0, 0, 0, 0\)$|^transparent$/.test(c.backgroundColor) || c.backgroundImage !== 'none') return true;
    if (['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(c['border' + k + 'Width']) > 0 && c['border' + k + 'Style'] !== 'none')) return true;
    return c.boxShadow !== 'none';
  }
  function pick(e) {
    const t = e.target;
    if (!doc.elementsFromPoint || t.isContentEditable) return t;
    const hit = doc.elementsFromPoint(e.clientX, e.clientY).find((x) => !x.closest('#__rz,#__rzg') && visible(x));
    return hit || t;
  }

  function dragStart(e) {
    noClick = false;
    if (e.button !== 0 || e.target.isContentEditable || e.target.closest('#__rz')) return;
    const t = pick(e);
    if (NOMOVE.includes(t.tagName)) return;
    e.preventDefault();                       // sin selección de texto ni arrastre nativo de imágenes
    // Si pulsas dentro del elemento ya seleccionado, se mueve ese (como en un lienzo), no el hijo que quedó debajo
    const el = sel && sel !== t && sel.contains(t) && !NOMOVE.includes(sel.tagName) ? sel : t;
    if (el !== sel) select(el);
    try { el.setPointerCapture(e.pointerId); } catch { /* sin captura */ }
    drag = { el, sx: e.clientX, sy: e.clientY, o: null, moved: false };
  }
  function dragMove(e) {
    if (!drag) return;
    let dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    if (!drag.o) { drag.z = zf(); drag.o = origin(drag.el); drag.r = drag.el.getBoundingClientRect(); drag.t = targets(drag.el); }
    drag.moved = true;
    let gx = null, gy = null;
    if (!e.altKey) {
      const r = drag.r;
      let bx = SNAP + 1, by = SNAP + 1;
      [0, r.width / 2, r.width].forEach((off) => {
        const t = near(r.left + dx + off, drag.t.xs);
        if (t !== null && Math.abs(r.left + dx + off - t) < bx) { bx = Math.abs(r.left + dx + off - t); gx = t; drag.sx2 = t - r.left - off; }
      });
      [0, r.height / 2, r.height].forEach((off) => {
        const t = near(r.top + dy + off, drag.t.ys);
        if (t !== null && Math.abs(r.top + dy + off - t) < by) { by = Math.abs(r.top + dy + off - t); gy = t; drag.sy2 = t - r.top - off; }
      });
      if (gx !== null) dx = drag.sx2;
      if (gy !== null) dy = drag.sy2;
    }
    guides(gx, gy);
    drag.el.style.left = Math.round(drag.o.l + dx / drag.z) + 'px';
    drag.el.style.top = Math.round(drag.o.t + dy / drag.z) + 'px';
    placeHandles();
  }
  function dragEnd(e) {
    if (!drag) return;
    const d = drag; drag = null;
    guides(null, null);
    try { d.el.releasePointerCapture(e.pointerId); } catch { /* ya liberado */ }
    noClick = d.moved;                         // el clic que sigue a un arrastre no debe cambiar la selección
    if (d.moved) { snap(); sync(); }
  }
  let nudgeT;
  function nudge(dx, dy) {
    const o = origin(sel);
    sel.style.left = (o.l + dx) + 'px'; sel.style.top = (o.t + dy) + 'px';
    placeHandles();
    clearTimeout(nudgeT); nudgeT = setTimeout(() => { snap(); sync(); }, 400);
  }

  /* ---------- Manijas de redimensionado (dentro del iframe, fuera del <body>; no se guardan) ---------- */
  const DIRS = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
  const HPOS = { nw: ['0', '0'], n: ['50%', '0'], ne: ['100%', '0'], e: ['100%', '50%'], se: ['100%', '100%'], s: ['50%', '100%'], sw: ['0', '100%'], w: ['0', '50%'] };
  const HCUR = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize' };
  function mkHandles() {
    rz = doc.createElement('div'); rz.id = '__rz';
    rz.style.cssText = 'position:fixed;display:none;z-index:2147483647;pointer-events:none;outline:2px solid #07c9d7;outline-offset:-1px;box-sizing:border-box';
    DIRS.forEach((d) => {
      const h = doc.createElement('div'); h.dataset.dir = d;
      h.style.cssText = `position:absolute;left:${HPOS[d][0]};top:${HPOS[d][1]};width:12px;height:12px;margin:-6px 0 0 -6px;background:#fff;border:2px solid #07c9d7;border-radius:50%;box-sizing:border-box;pointer-events:auto;cursor:${HCUR[d]};touch-action:none`;
      h.addEventListener('pointerdown', rzStart); h.addEventListener('pointermove', rzMove);
      h.addEventListener('pointerup', rzEnd); h.addEventListener('pointercancel', rzEnd);
      rz.appendChild(h);
    });
    lbl = doc.createElement('div');
    lbl.style.cssText = 'position:absolute;left:50%;top:calc(100% + 10px);transform:translateX(-50%);padding:3px 8px;border-radius:4px;background:#07c9d7;color:#fff;font:12px/1 system-ui,sans-serif;white-space:nowrap;pointer-events:none';
    rz.appendChild(lbl);
    const g = gd = doc.createElement('div'); g.id = '__rzg';
    g.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:2147483646';
    gv = doc.createElement('div'); gv.style.cssText = 'position:absolute;top:0;bottom:0;width:1px;background:#ff3d9a;display:none';
    gh = doc.createElement('div'); gh.style.cssText = 'position:absolute;left:0;right:0;height:1px;background:#ff3d9a;display:none';
    g.append(gv, gh);
    doc.documentElement.append(rz, g);
    doc.defaultView.addEventListener('resize', placeHandles);
    doc.addEventListener('scroll', placeHandles, true);
  }
  function placeHandles() {
    if (!rz) return;
    if (!sel || !sel.isConnected || NOMOVE.includes(sel.tagName)) { rz.style.display = 'none'; return; }
    const r = sel.getBoundingClientRect();
    rz.style.display = 'block';
    unzoom();
    const z = zf();
    rz.style.left = r.left + 'px'; rz.style.top = r.top + 'px';
    rz.style.width = r.width + 'px'; rz.style.height = r.height + 'px';
    const cls = (typeof sel.className === 'string' ? sel.className : '').split(/\s+/).find((k) => k && !k.startsWith('__'));
    lbl.textContent = sel.tagName.toLowerCase() + (sel.id ? '#' + sel.id : cls ? '.' + cls : '') + ' · ' + Math.round(r.width / z) + ' × ' + Math.round(r.height / z);
    const small = Math.min(r.width, r.height) < 40, sz = small ? 8 : 12;
    [...rz.children].forEach((h) => {
      if (!h.dataset.dir) return;
      h.style.width = h.style.height = sz + 'px'; h.style.margin = (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px';
      h.style.display = small && h.dataset.dir.length === 1 ? 'none' : 'block';   // en cajas pequeñas solo las esquinas
    });
  }
  function rzStart(e) {
    if (e.button !== 0 || !sel) return;
    e.stopPropagation(); e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sin captura */ }
    if (cs(sel).display === 'inline') sel.style.display = 'inline-block';
    sel.style.boxSizing = 'border-box';
    const r = sel.getBoundingClientRect();
    rd = { dir: e.currentTarget.dataset.dir, sx: e.clientX, sy: e.clientY, r, z: zf(), o: origin(sel), t: targets(sel), moved: false };
  }
  function rzMove(e) {
    if (!rd || !sel) return;
    const d = rd.dir, r = rd.r;
    let dx = e.clientX - rd.sx, dy = e.clientY - rd.sy, gx = null, gy = null;
    if (!e.altKey && !(e.shiftKey && d.length === 2)) {            // las guías imantan el borde que se arrastra
      if (d.includes('e')) { const t = near(r.right + dx, rd.t.xs); if (t !== null) { dx = t - r.right; gx = t; } }
      if (d.includes('w')) { const t = near(r.left + dx, rd.t.xs); if (t !== null) { dx = t - r.left; gx = t; } }
      if (d.includes('s')) { const t = near(r.bottom + dy, rd.t.ys); if (t !== null) { dy = t - r.bottom; gy = t; } }
      if (d.includes('n')) { const t = near(r.top + dy, rd.t.ys); if (t !== null) { dy = t - r.top; gy = t; } }
    }
    guides(gx, gy);
    let w = r.width, h = r.height;
    if (d.includes('e')) w = r.width + dx;
    if (d.includes('w')) w = r.width - dx;
    if (d.includes('s')) h = r.height + dy;
    if (d.includes('n')) h = r.height - dy;
    if (e.shiftKey && d.length === 2) {                            // Shift en una esquina: mantiene la proporción
      const k = r.width / r.height;
      if (Math.abs(w - r.width) > Math.abs(h - r.height) * k) h = w / k; else w = h * k;
    }
    w = Math.max(12, w); h = Math.max(12, h);
    if (d.includes('e') || d.includes('w') || (e.shiftKey && d.length === 2)) sel.style.width = Math.round(w / rd.z) + 'px';
    if (d.includes('s') || d.includes('n') || (e.shiftKey && d.length === 2)) sel.style.height = Math.round(h / rd.z) + 'px';
    if (d.includes('w')) sel.style.left = Math.round(rd.o.l + (r.width - w) / rd.z) + 'px';
    if (d.includes('n')) sel.style.top = Math.round(rd.o.t + (r.height - h) / rd.z) + 'px';
    rd.moved = true;
    placeHandles();
  }
  function rzEnd(e) {
    if (!rd) return;
    const m = rd.moved; rd = null;
    guides(null, null);
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ya liberado */ }
    if (m) { snap(); sync(); }
  }

  /* ---------- Limpieza / guardado ---------- */
  const BK = ['class', 'hidden', 'style', 'aria-hidden', 'aria-selected', 'aria-current', 'data-view'];
  // Cambios temporales de vista (solo para navegar): se guardan en data-__bk y se deshacen al guardar
  function restoreBk(x) {
    if (!x.hasAttribute('data-__bk')) return;
    try {
      const b = JSON.parse(x.getAttribute('data-__bk'));
      BK.forEach((k) => { if (b[k] === null || b[k] === undefined) x.removeAttribute(k); else x.setAttribute(k, b[k]); });
    } catch { /* marcador dañado */ }
    x.removeAttribute('data-__bk');
  }
  function clean(el, restore) {
    const c = el.cloneNode(true);
    c.querySelectorAll('#__rz,#__rzg').forEach((x) => x.remove());   // manijas de redimensionado: no se guardan
    [c, ...c.querySelectorAll('*')].forEach((x) => {
      restoreBk(x);
      x.classList.remove('__sel', '__hov');
      if (x.getAttribute('class') === '') x.removeAttribute('class');
      x.removeAttribute('contenteditable');
      if (restore) ['src', 'href'].forEach((a) => {
        if (x.hasAttribute('data-o' + a)) { x.setAttribute(a, x.getAttribute('data-o' + a)); x.removeAttribute('data-o' + a); }
      });
    });
    return c;
  }
  function serialize(restore) {
    const h = clean(doc.documentElement, restore);
    const ed = h.querySelector('#__ed'); if (ed) ed.remove();
    return '<!DOCTYPE html>\n' + h.outerHTML;
  }
  function dl(n, html) {
    const u = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    const a = document.createElement('a');
    a.href = u; a.download = n;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 1500);
  }
  function restored(html) {
    const c = clean(new DOMParser().parseFromString(html, 'text/html').documentElement, true);
    const ed = c.querySelector('#__ed'); if (ed) ed.remove();
    return '<!DOCTYPE html>\n' + c.outerHTML;
  }
  function save() {
    if (!doc) return;
    dl(name, serialize(true));
    if (stash.size && confirm(tx('También editaste {n} página(s) más. ¿Descargarlas también?', { n: stash.size }))) {
      let k = 0; stash.forEach((p) => setTimeout(() => dl(p.name, restored(p.html)), 400 * ++k));   // escalonadas: el navegador bloquea descargas simultáneas
    }
  }
  $('#siteSaveBtn').addEventListener('click', save);
  $('#siteViewBtn').addEventListener('click', () => {
    if (!doc) return;
    const f = $('#prevFrame'); f.srcdoc = serialize(false); f.classList.remove('mobile');
    $('#previewModal').hidden = false;
  });

  /* ---------- Historial ---------- */
  function snap() {
    hist = hist.slice(0, pos + 1); const bc = clean(doc.body, false); hist.push(JSON.stringify([bc.getAttribute('style') || '', bc.innerHTML])); pos = hist.length - 1;
    if (hist.length > 1) dirty = true;
    if (hist.length > 80) { hist.shift(); pos--; }
    btns();
  }
  // Los botones ↶ ↷ de arriba son los mismos del diseñador; en modo sitio trabajan sobre el HTML
  function btns() {
    if (!inSite()) return;
    $('#undoBtn').disabled = !doc || pos < 1;
    $('#redoBtn').disabled = !doc || pos >= hist.length - 1;
  }
  function go(d) {
    const n = pos + d; if (!doc || n < 0 || n >= hist.length) return;
    pos = n; const [bst, bhtml] = JSON.parse(hist[pos]); doc.body.innerHTML = bhtml; if (bst) doc.body.setAttribute('style', bst); else doc.body.removeAttribute('style'); sel = null; if (curView) applyView(curView); $('#siteTools').hidden = true; $('#siteHint').hidden = false; btns();
    syncCode(); renderTree(); placeHandles();
  }

  /* ---------- Selección y edición ---------- */
  function select(el) {
    doc.querySelectorAll('.__sel').forEach((x) => x.classList.remove('__sel'));
    sel = el; el.classList.add('__sel'); sync();
  }
  function edit(el) {
    el.contentEditable = 'true'; el.focus();
    el.addEventListener('blur', () => { el.removeAttribute('contenteditable'); snap(); sync(); }, { once: true });
  }
  function sync() {
    renderTree();
    placeHandles();
    if (!sel) { $('#siteTools').hidden = true; $('#siteHint').hidden = false; return; }
    $('#siteTools').hidden = false; $('#siteHint').hidden = true;
    const c = cs(sel);
    $('#sSize').value = Math.round(parseFloat(c.fontSize));
    $('#sColor').value = hex(c.color); $('#sBg').value = hex(c.backgroundColor);
    const bt = sel.closest('a,button');
    $('#sBtnLbl').hidden = !bt;
    if (bt) $('#sBtn').value = hex(cs(bt).backgroundColor);
    $('#sRadius').value = Math.round(parseFloat(c.borderTopLeftRadius) || 0);
    $('#sOpacity').value = Math.round((parseFloat(c.opacity) || 1) * 100);
    $('#sGo').hidden = !sel.closest('a');
    $('#sTextGrp').hidden = sel.children.length > 0 || sel.tagName === 'IMG';
    $('#sText').value = sel.children.length ? '' : sel.textContent;
    const im = imgOf(sel);
    $('#sHueLbl').hidden = $('#sBriLbl').hidden = !im;
    if (im) { const f = filt(im); $('#sHue').value = f.h; $('#sBri').value = f.b; }
    $('#sImgGrp').hidden = NOMOVE.includes(sel.tagName);
    const t = sel.tagName, a = t === 'A' ? 'href' : /^(IMG|VIDEO|SOURCE)$/.test(t) ? 'src' : null;
    $('#sLinkGrp').hidden = !a;
    $('#sLink').value = a ? (sel.getAttribute('data-o' + a) || sel.getAttribute(a) || '') : '';
    const cr = $('#crumbs'); cr.innerHTML = '';
    const path = []; for (let n = sel; n && n.nodeType === 1; n = n.parentElement) path.unshift(n);
    path.forEach((n) => {
      const b = document.createElement('button');
      b.textContent = n.tagName.toLowerCase() + (n.id ? '#' + n.id : '');
      if (n === sel) b.className = 'on';
      b.addEventListener('click', () => select(n));
      cr.appendChild(b);
    });
  }
  const ap = (fn) => { if (!sel) return; fn(sel); snap(); sync(); };

  $('#sSize').addEventListener('change', (e) => ap((s) => { s.style.fontSize = e.target.value + 'px'; }));
  $('#sBold').addEventListener('click', () => ap((s) => { s.style.fontWeight = +cs(s).fontWeight >= 600 ? '400' : '700'; }));
  $('#sItalic').addEventListener('click', () => ap((s) => { s.style.fontStyle = cs(s).fontStyle === 'italic' ? 'normal' : 'italic'; }));
  document.querySelectorAll('[data-salign]').forEach((b) => b.addEventListener('click', () => ap((s) => { s.style.textAlign = b.dataset.salign; })));
  // Colores con !important: así ganan a cualquier regla del CSS del sitio (botones con :hover, degradados, !important, etc.)
  function setColor(s, prop, v) {
    if (prop === 'background-color' && /gradient\(/i.test(cs(s).backgroundImage)) s.style.setProperty('background-image', 'none', 'important');
    s.style.setProperty(prop, v, 'important');
    // Si el elemento tenía un cambio de vista temporal guardado (data-__bk), actualiza ahí también el color para que no se pierda al guardar
    if (!s.hasAttribute('data-__bk')) return;
    try {
      const b = JSON.parse(s.getAttribute('data-__bk')), t = doc.createElement('i');
      t.setAttribute('style', b.style || '');
      if (prop === 'background-color') t.style.setProperty('background-image', s.style.getPropertyValue('background-image') || 'initial', s.style.getPropertyPriority('background-image'));
      t.style.setProperty(prop, v, 'important');
      b.style = t.getAttribute('style'); s.setAttribute('data-__bk', JSON.stringify(b));
    } catch { /* marcador dañado */ }
  }
  $('#sColor').addEventListener('change', (e) => ap((s) => setColor(s, 'color', e.target.value)));
  $('#sBg').addEventListener('change', (e) => ap((s) => setColor(s, 'background-color', e.target.value)));
  // Color del botón: aplica al <a>/<button> que contiene lo seleccionado (fondo, y borde si tiene)
  const btnTarget = () => (sel ? sel.closest('a,button') : null);
  const paintBtn = (b, v, live) => {
    const bc = cs(b), border = ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(bc['border' + k + 'Width']) > 0 && bc['border' + k + 'Style'] !== 'none');
    if (live) { b.style.setProperty('background-color', v, 'important'); if (/gradient\(/i.test(bc.backgroundImage)) b.style.setProperty('background-image', 'none', 'important'); if (border) b.style.setProperty('border-color', v, 'important'); return; }
    setColor(b, 'background-color', v); if (border) setColor(b, 'border-color', v);
  };
  $('#sBtn').addEventListener('input', (e) => { const b = btnTarget(); if (b) paintBtn(b, e.target.value, true); });
  $('#sBtn').addEventListener('change', (e) => { const b = btnTarget(); if (b) { paintBtn(b, e.target.value, false); snap(); sync(); } });
  // Vista previa en vivo mientras mueves el selector (sin guardar historial hasta soltar)
  $('#sColor').addEventListener('input', (e) => { if (sel) sel.style.setProperty('color', e.target.value, 'important'); });
  $('#sBg').addEventListener('input', (e) => { if (sel) sel.style.setProperty('background-color', e.target.value, 'important'); });
  $('#sRadius').addEventListener('change', (e) => ap((s) => { s.style.borderRadius = e.target.value + 'px'; }));
  $('#sOpacity').addEventListener('change', (e) => ap((s) => { s.style.opacity = e.target.value / 100; }));
  $('#sText').addEventListener('change', (e) => ap((s) => { s.textContent = e.target.value; }));
  $('#sLink').addEventListener('change', async (e) => {
    if (!sel) return;
    const s = sel, v = e.target.value.trim(), a = s.tagName === 'A' ? 'href' : 'src';
    s.removeAttribute('data-o' + a); s.setAttribute(a, v);
    // Una ruta local (files/x.webp) no carga dentro del editor: se muestra con el archivo cargado y se guarda la ruta original
    if (a === 'src' && v && !isRemote(v)) {
      const f = find(curDir, v);
      if (f) { s.setAttribute('data-o' + a, v); s.setAttribute(a, await urlFor(f)); }
    }
    snap(); sync();
  });
  $('#sUp').addEventListener('click', () => ap((s) => { const p = s.previousElementSibling; if (p) s.parentNode.insertBefore(s, p); }));
  $('#sDown').addEventListener('click', () => ap((s) => { const n = s.nextElementSibling; if (n) s.parentNode.insertBefore(n, s); }));
  $('#sDup').addEventListener('click', () => ap((s) => { const c = s.cloneNode(true); c.classList.remove('__sel'); s.after(c); }));
  const del = () => {
    if (!sel || ['HTML', 'BODY'].includes(sel.tagName)) return;
    sel.remove(); sel = null; snap(); sync();
  };
  $('#sDel').addEventListener('click', del);


  /* ---------- Navegar por el sitio: secciones (#id) y otras páginas ---------- */
  const shown = (el) => el.getClientRects().length > 0;
  function backup(el) {
    if (el.hasAttribute('data-__bk')) return;
    el.setAttribute('data-__bk', JSON.stringify(Object.fromEntries(BK.map((k) => [k, el.getAttribute(k)]))));
  }
  const resetViews = () => doc.querySelectorAll('[data-__bk]').forEach(restoreBk);
  // Si el sitio muestra una sección a la vez (hermanas enlazadas con #id y algunas ocultas), imita ese cambio
  function showView(id) {
    resetViews();
    const t = doc.getElementById(id); if (!t || !t.parentElement) return false;
    const ids = new Set();
    doc.querySelectorAll('a[href^="#"]').forEach((a) => { const i = (a.getAttribute('href') || '').slice(1); if (i) ids.add(i); });
    const vs = [...ids].map((i) => doc.getElementById(i)).filter((v) => v && v.parentElement === t.parentElement);
    if (vs.length < 2 || !vs.some((v) => !shown(v))) return false;
    const cur = vs.find(shown);
    const act = cur ? [...cur.classList].filter((c) => !t.classList.contains(c) && !c.startsWith('__')) : [];
    const disp = cur ? cs(cur).display : 'block';
    vs.forEach((v) => {
      if (v === t) return;
      backup(v); act.forEach((c) => v.classList.remove(c));
      if (shown(v)) v.style.display = 'none';
    });
    backup(t); t.removeAttribute('hidden'); act.forEach((c) => t.classList.add(c));
    if (!shown(t)) t.style.display = disp === 'none' ? 'block' : disp;
    return true;
  }
  // Sitios con pestañas: paneles [data-tab-panel] (varios paneles pueden compartir pestaña), enlaces [data-tab],
  // clases X-view en el body (las que usa el CSS) y subpaneles [data-ix-panel]
  const tabNames = () => {
    const n = new Set();
    doc.querySelectorAll('[data-tab],[data-tab-link]').forEach((e) => { const v = e.dataset.tab || e.dataset.tabLink; if (v) n.add(v); });
    return doc.querySelector('[data-tab-panel]') ? n : new Set();
  };
  function viewClasses() {
    const set = new Set();
    const walk = (rs) => { for (const r of rs) { if (r.selectorText) (r.selectorText.match(/\.[a-z0-9_-]+-view\b/gi) || []).forEach((m) => set.add(m.slice(1))); if (r.cssRules) walk(r.cssRules); } };
    for (const ss of doc.styleSheets) { try { walk(ss.cssRules); } catch { /* hoja inaccesible */ } }
    return [...set];
  }
  function showTab(tab) {
    resetViews();
    const isIx = tab === 'ix' || tab.startsWith('ix-');
    doc.querySelectorAll('[data-tab-panel]').forEach((p) => {
      backup(p); const on = p.dataset.tabPanel === tab || (isIx && p.dataset.tabPanel === 'ix');
      p.hidden = !on; p.setAttribute('aria-hidden', String(!on));
    });
    doc.querySelectorAll('[data-tab]').forEach((t) => {
      backup(t); const on = t.dataset.tab === tab || (isIx && t.dataset.tab === 'ix');
      t.classList.toggle('active', on); t.setAttribute('aria-selected', String(on));
      if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    });
    const vc = viewClasses();
    if (vc.length) { backup(doc.body); const mine = (isIx ? 'ix' : tab) + '-view'; vc.forEach((c) => doc.body.classList.toggle(c, c === mine)); }
    const ix = doc.getElementById('ix');
    if (ix) {
      const v = isIx ? (tab === 'ix' ? 'home' : tab.slice(3)) : null;
      backup(ix); ix.dataset.view = v || 'home';
      ix.querySelectorAll('[data-ix-panel]').forEach((p) => { backup(p); p.hidden = !(isIx && p.dataset.ixPanel === v); });
      ix.querySelectorAll('[data-ix-link]').forEach((l) => {
        backup(l); const on = isIx && l.dataset.ixLink === v;
        l.classList.toggle('ix-active', on); l.setAttribute('aria-selected', String(on));
        if (on) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current');
      });
    }
    return true;
  }
  const applyView = (id) => (tabNames().has(id) ? showTab(id) : showView(id));

  function goHash(h) {
    let id = h.replace(/^#/, ''); try { id = decodeURIComponent(id); } catch { /* tal cual */ }
    curView = ''; resetViews();
    if (!id) { doc.defaultView.scrollTo(0, 0); return; }
    if (tabNames().has(id)) {                       // pestaña del sitio: se cambia de vista y se sube arriba
      showTab(id); curView = id;
      try { doc.defaultView.scrollTo(0, 0); } catch { /* sin scroll */ }
      return;
    }
    try { doc.defaultView.location.hash = '#' + id; } catch { /* sin hash */ }
    const t = doc.getElementById(id) || doc.getElementsByName(id)[0];
    if (!t) { doc.defaultView.scrollTo(0, 0); return; }   // p. ej. #home sin elemento: vista original, arriba
    if (applyView(id)) curView = id;
    t.scrollIntoView();
  }
  function fillViews() {
    const sv = $('#siteViews'), seen = new Set();
    sv.innerHTML = '<option value="">' + tx('Ir a sección…') + '</option><option value="__top">' + tx('Inicio (vista original)') + '</option>';
    doc.querySelectorAll('a[href^="#"]').forEach((a) => {
      const i = (a.getAttribute('href') || '').slice(1); if (!i || seen.has(i)) return;
      seen.add(i);
      const o = document.createElement('option'); o.value = i;
      o.textContent = ((a.textContent || '').trim() || a.getAttribute('aria-label') || a.title || i).slice(0, 24) + '  (#' + i + ')';
      sv.appendChild(o);
    });
  }
  $('#siteViews').addEventListener('change', (e) => {
    const v = e.target.value; e.target.value = '';
    if (!doc || !v) return;
    goHash(v === '__top' ? '' : '#' + v);
  });
  function follow(a) {
    const h = (a.getAttribute('href') || '').trim();
    if (!h) return;
    if (h[0] === '#') { goHash(h); return; }
    if (/^(https?:|\/\/)/i.test(h)) { window.open(h, '_blank', 'noopener'); return; }
    if (isRemote(h)) return;
    const f = find(curDir, h);
    if (!f || !/\.html?$/i.test(f.name)) { alert(tx('Ese enlace no apunta a una página que esté entre los archivos cargados.')); return; }
    const i = h.indexOf('#');
    gotoPage(f, i >= 0 ? h.slice(i) : '');
  }
  async function gotoPage(f, hash) {
    const key = pth(f);
    if (key === curKey) { if (hash) goHash(hash); return; }
    if (dirty) stash.set(curKey, { html: serialize(false), name });
    const s = stash.get(key);
    curKey = key; curDir = dirOf(key); name = f.name; pendingHash = hash || '';
    if (s) { stash.delete(key); pendingDirty = true; show(new DOMParser().parseFromString(s.html, 'text/html')); }
    else { pendingDirty = false; await load(await f.text(), curDir); }
  }
  $('#sGo').addEventListener('click', () => { const a = sel && sel.closest('a'); if (a) follow(a); });

  /* ---------- Ancho de ventana: escritorio / móvil ---------- */
  const width = (w) => { fr.style.width = w; fr.style.margin = '0 auto'; };
  $('#siteDesk').addEventListener('click', () => width('100%'));
  $('#siteMob').addEventListener('click', () => width('390px'));

  /* ---------- Paneles compartidos: en modo sitio actúan sobre el HTML abierto ----------
     Los listeners van en fase de captura sobre window: en modo sitio se adelantan a los del
     diseñador (y los frenan); en modo diseño no hacen nada. */
  const guard = (type, selector, fn) => window.addEventListener(type, (e) => {
    if (!inSite()) return;
    const t = e.target.closest ? e.target.closest(selector) : null;
    if (!t) return;
    e.stopImmediatePropagation();
    fn(e, t);
  }, true);

  guard('click', '#undoBtn', () => go(-1));
  guard('click', '#redoBtn', () => go(1));

  const GREEN = '#19ff3b';
  const GFONTS = 'https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Inter:wght@400;500;600;700&family=Orbitron:wght@500;800&family=Permanent+Marker&family=Playfair+Display:wght@500;800&family=Poppins:wght@400;600;800&family=Press+Start+2P&family=Rubik:wght@400;600;800&family=Space+Grotesk:wght@500;700&display=swap';
  const BTN = 'display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;height:56px;padding:0 28px;font-family:\'Space Grotesk\',sans-serif;font-size:18px;font-weight:700;letter-spacing:1px;text-decoration:none;border-radius:4px;';
  // Mismos elementos del panel, pero en el flujo normal de la página (no posicionados a mano)
  const SP = {
    title:     { tag: 'h1', text: 'TÍTULO GRANDE', css: "font-family:'Anton',sans-serif;font-size:96px;line-height:1.05;font-weight:400;margin:0;width:700px" },
    subtitle:  { tag: 'h2', text: 'Subtítulo del sitio', css: "font-family:'Space Grotesk',sans-serif;font-size:30px;font-weight:700;margin:0;width:560px" },
    paragraph: { tag: 'p', text: 'Escribe aquí tu texto. Haz doble clic para editarlo.', css: 'font-size:18px;line-height:1.5;margin:0;width:520px' },
    neon:      { tag: 'p', text: 'TEXTO NEÓN', css: `font-family:'Orbitron',sans-serif;font-size:48px;font-weight:800;color:${GREEN};text-shadow:0 0 6px ${GREEN},0 0 22px ${GREEN};margin:0;width:520px` },
    button:    { tag: 'a', text: 'BOTÓN', attrs: { href: '#' }, css: BTN + `background:${GREEN};color:#050805;` },
    neonbtn:   { tag: 'a', text: 'NEÓN', attrs: { href: '#' }, css: BTN + `background:#050805;color:${GREEN};letter-spacing:2px;border:2px solid ${GREEN};box-shadow:0 0 14px ${GREEN}aa,0 0 36px ${GREEN}66;` },
    rect:      { tag: 'div', css: `width:300px;height:200px;background:${GREEN}` },
    circle:    { tag: 'div', css: `width:200px;height:200px;border-radius:50%;background:${GREEN}` },
    line:      { tag: 'div', css: `width:400px;max-width:100%;height:4px;background:${GREEN}` },
    stripes:   { tag: 'div', css: `width:100%;height:36px;background:repeating-linear-gradient(-45deg,${GREEN} 0 18px,#050805 18px 36px)` }
  };
  const alertNoSite = () => alert(tx('Primero abre tu sitio (botón «🌐 Abrir mi sitio»).'));

  function place(n) {
    const t = sel && !['HTML', 'BODY'].includes(sel.tagName) ? sel : null;
    if (t) t.after(n); else doc.body.appendChild(n);   // va justo después del elemento seleccionado
  }
  function needFonts() {
    if (doc.getElementById('builder-fonts')) return;
    const l = doc.createElement('link'); l.id = 'builder-fonts'; l.rel = 'stylesheet'; l.href = GFONTS;
    doc.head.appendChild(l);
  }
  // Como en el diseñador: el elemento nuevo aparece en el centro de lo que ves y se mueve libremente
  let dropN = 0;
  function dropAbs(n) {
    const w = doc.defaultView, off = (dropN++ % 5) * 24;
    n.style.position = 'absolute'; n.style.left = '0px'; n.style.top = '0px';
    doc.body.appendChild(n);
    const r = n.getBoundingClientRect();
    n.style.left = Math.round(((w.innerWidth - r.width) / 2 + off - r.left) / zf()) + 'px';
    n.style.top = Math.round(((w.innerHeight - r.height) / 2 + off - r.top) / zf()) + 'px';
  }
  function added(n) { snap(); select(n); n.scrollIntoView({ block: 'nearest' }); }

  guard('click', '[data-add]', (e, t) => {
    if (!doc) { alertNoSite(); return; }
    const p = SP[t.dataset.add]; if (!p) return;
    const n = doc.createElement(p.tag);
    if (p.text != null) n.textContent = tx(p.text);
    Object.entries(p.attrs || {}).forEach(([k, v]) => n.setAttribute(k, v));
    n.setAttribute('style', p.css);
    needFonts(); dropAbs(n); added(n);
  });

  function readImg(file, max, cb) {
    const fr2 = new FileReader();
    fr2.onload = () => {
      const im = new Image();
      im.onload = () => {
        const iw = im.width || 300, ih = im.height || 200;   // SVG sin tamaño propio
        const k = Math.min(1, max / Math.max(iw, ih));
        if (k === 1 && file.size < 400 * 1024) { cb(fr2.result, iw, ih); return; }
        const c = document.createElement('canvas');
        c.width = Math.round(iw * k); c.height = Math.round(ih * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        cb(c.toDataURL(/png|webp|gif|svg/.test(file.type) ? 'image/png' : 'image/jpeg', 0.9), c.width, c.height);
      };
      im.src = fr2.result;
    };
    fr2.readAsDataURL(file);
  }
  guard('change', '#imgInput', (e, t) => {
    const f = t.files[0]; t.value = '';
    if (!f) return;
    if (!doc) { alertNoSite(); return; }
    readImg(f, 1600, (src, w, h) => {
      const k = Math.min(1, 600 / w, 500 / h);
      const n = doc.createElement('img');
      n.src = src; n.alt = f.name;
      n.setAttribute('style', `display:block;width:${Math.round(w * k)}px;height:${Math.round(h * k)}px;object-fit:cover`);
      dropAbs(n); added(n);
    });
  });

  // Fondo: el del <body> del sitio
  function syncPanels() {
    syncCode();
    if (doc) $('#bgColor').value = hex(cs(doc.body).backgroundColor);
  }
  guard('input', '#bgColor', (e, t) => { if (doc) doc.body.style.backgroundColor = t.value; });
  guard('change', '#bgColor', () => { if (doc) snap(); });
  guard('click', '.preset', (e, t) => {
    if (!doc) { alertNoSite(); return; }
    doc.body.style.background = t.style.background; snap();
    $('#bgColor').value = hex(cs(doc.body).backgroundColor);
  });
  guard('change', '#bgImgInput', (e, t) => {
    const f = t.files[0]; t.value = '';
    if (!f) return;
    if (!doc) { alertNoSite(); return; }
    readImg(f, 2200, (src) => {
      doc.body.style.backgroundImage = `url("${src}")`;
      doc.body.style.backgroundSize = 'cover'; doc.body.style.backgroundPosition = 'center';
      snap();
    });
  });
  guard('click', '#bgImgClear', () => { if (doc) { doc.body.style.backgroundImage = ''; snap(); } });

  // Código extra: CSS en <style id="builder-css"> (head) y JS en <script id="builder-js"> (final del body)
  function syncCode() {
    const c = doc && doc.getElementById('builder-css'), j = doc && doc.getElementById('builder-js');
    $('#customCss').value = c ? c.textContent : '';
    $('#customJs').value = j ? j.textContent : '';
  }
  function setCode(id, tag, parent, value) {
    let n = doc.getElementById(id);
    if (!value.trim()) { if (n) n.remove(); return; }
    if (!n) { n = doc.createElement(tag); n.id = id; parent.appendChild(n); }
    n.textContent = value;
  }
  guard('input', '#customCss', (e, t) => { if (doc) setCode('builder-css', 'style', doc.head, t.value); });
  guard('input', '#customJs', (e, t) => { if (doc) setCode('builder-js', 'script', doc.body, t.value); });
  guard('change', '#customCss', () => { if (doc) snap(); });
  guard('change', '#customJs', () => { if (doc) snap(); });

  // Capas: estructura (árbol) de la página abierta
  const SKIP = /^(SCRIPT|STYLE|LINK|META|BR|NOSCRIPT|TEMPLATE)$/;
  function renderTree() {
    if (!inSite()) return;
    const box = $('#layersList'); box.innerHTML = '';
    if (!doc) { box.innerHTML = '<p class="note">' + tx('Abre un sitio para ver su estructura.') + '</p>'; return; }
    let count = 0;
    const walk = (el, depth) => {
      for (const c of el.children) {
        if (SKIP.test(c.tagName)) continue;
        if (count++ > 400) return;
        const txt = c.children.length ? '' : (c.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 22);
        const row = document.createElement('div');
        row.className = 'layer-item' + (c === sel ? ' sel' : '');
        row.style.paddingLeft = (8 + depth * 12) + 'px';
        const nm = c.tagName.toLowerCase() + (c.id ? '#' + c.id : '') + (txt ? ' · ' + txt : '');
        const ic = document.createElement('span'); ic.className = 'ic'; ic.textContent = c.children.length ? '▾' : '·';
        const sp = document.createElement('span'); sp.className = 'nm'; sp.textContent = nm;
        row.append(ic, sp);
        row.addEventListener('click', () => { select(c); c.scrollIntoView({ block: 'nearest' }); });
        box.appendChild(row);
        if (depth < 6) walk(c, depth + 1);
      }
    };
    walk(doc.body, 0);
  }

  /* ---------- Imágenes del sitio: poner un asset (o subir uno) en lugar del texto, y cambiarle el color ---------- */
  const IMGRE = /\.(png|jpe?g|webp|gif|svg|avif|ico)$/i;
  let assetCb = null;
  // Ruta del archivo relativa al HTML abierto, con las mayúsculas originales (así se guarda en el src)
  function relPath(f) {
    const orig = (f.webkitRelativePath || f.name).replace(/\\/g, '/').split('/');
    const low = orig.map((x) => x.toLowerCase()), dir = curDir.split('/').filter(Boolean);
    let i = 0; while (i < dir.length && i < low.length - 1 && dir[i] === low[i]) i++;
    return '../'.repeat(dir.length - i) + orig.slice(i).join('/');
  }
  function openAssets(cb) {
    if (!doc) { alertNoSite(); return; }
    assetCb = cb;
    const grid = $('#assetGrid'); grid.innerHTML = '';
    const files = Object.values(byPath).filter((f) => IMGRE.test(f.name)).slice(0, 400);
    $('#assetEmpty').hidden = files.length > 0;
    files.forEach((f) => {
      const b = document.createElement('button'); b.className = 'asset'; b.title = f.webkitRelativePath || f.name;
      const im = document.createElement('img'); im.alt = ''; urlFor(f).then((u) => { im.src = u; });
      const sp = document.createElement('span'); sp.textContent = f.name;
      b.append(im, sp);
      b.addEventListener('click', async () => { $('#assetDialog').hidden = true; assetCb({ src: await urlFor(f), orig: relPath(f), name: f.name }); });
      grid.appendChild(b);
    });
    $('#assetDialog').hidden = false;
  }
  $('#assetClose').addEventListener('click', () => { $('#assetDialog').hidden = true; });
  $('#assetDialog').addEventListener('click', (e) => { if (e.target.id === 'assetDialog') e.currentTarget.hidden = true; });
  $('#assetUpload').addEventListener('click', () => $('#assetInput').click());
  $('#assetInput').addEventListener('change', (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    $('#assetDialog').hidden = true;
    readImg(f, 1600, (src) => assetCb({ src, orig: '', name: f.name }));
  });

  function setSrc(n, img) {
    n.src = img.src; n.alt = n.alt || img.name;
    if (img.orig) n.setAttribute('data-osrc', img.orig); else n.removeAttribute('data-osrc');
  }
  // Sobre un <img> cambia su imagen; sobre cualquier otro elemento reemplaza su texto por la imagen
  function setImage(el, img) {
    if (el.tagName === 'IMG') { setSrc(el, img); return el; }
    const old = el.textContent.trim(), fs = parseFloat(cs(el).fontSize) || 16;
    const n = doc.createElement('img');
    setSrc(n, img); n.alt = old || img.name;
    n.setAttribute('style', 'display:block;width:auto;height:' + Math.max(28, Math.round(fs * 1.8)) + 'px');
    el.textContent = ''; el.appendChild(n);
    return n;
  }
  $('#sImgBtn').addEventListener('click', () => {
    if (!sel || NOMOVE.includes(sel.tagName)) return;
    const target = sel;
    openAssets((img) => { const n = setImage(target, img); snap(); select(n); });
  });
  $('#addAssetBtn').addEventListener('click', () => openAssets((img) => {
    const n = doc.createElement('img');
    n.onload = () => {
      const k = Math.min(1, 400 / (n.naturalWidth || 400));
      n.setAttribute('style', 'display:block;width:' + Math.round((n.naturalWidth || 400) * k) + 'px;height:' + Math.round((n.naturalHeight || 300) * k) + 'px;object-fit:contain');
      dropAbs(n); added(n);
    };
    setSrc(n, img);
  }));

  // Color de una imagen: tono (hue-rotate) y brillo, como filtros CSS; sirve sobre el <img> o sobre su contenedor
  const imgOf = (el) => (el.tagName === 'IMG' ? el : (el.children.length === 1 && el.children[0].tagName === 'IMG' && !el.textContent.trim() ? el.children[0] : null));
  function filt(im) {
    const f = im.style.filter || '', h = f.match(/hue-rotate\((-?[\d.]+)deg\)/), b = f.match(/brightness\(([\d.]+)(%?)\)/);
    return { h: h ? Math.round(+h[1]) : 0, b: b ? Math.round(b[2] ? +b[1] : +b[1] * 100) : 100 };
  }
  function applyFilt() {
    const im = sel && imgOf(sel); if (!im) return null;
    const h = +$('#sHue').value, b = +$('#sBri').value, p = [];
    if (h) p.push('hue-rotate(' + h + 'deg)');
    if (b !== 100) p.push('brightness(' + b + '%)');
    im.style.filter = p.join(' ');
    return im;
  }
  ['#sHue', '#sBri'].forEach((id) => {
    $(id).addEventListener('input', applyFilt);
    $(id).addEventListener('change', () => { if (applyFilt()) { snap(); sync(); } });
  });

  /* ---------- Teclado (solo en modo sitio; frena los atajos del diseñador) ---------- */
  function keys(e, frame) {
    const t = e.target;
    const typing = frame ? !!(t.isContentEditable) : !!((t.matches && t.matches('input,textarea,select')) || t.isContentEditable);
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && k === 's') { e.preventDefault(); e.stopImmediatePropagation(); save(); return; }
    if (typing) return;
    if (!frame && e.key !== 'Escape') e.stopImmediatePropagation();
    if (mod && k === 'z') { e.preventDefault(); go(e.shiftKey ? 1 : -1); }
    else if (mod && k === 'y') { e.preventDefault(); go(1); }
    else if (e.key === 'Delete' && sel) { e.preventDefault(); del(); }
    else if (e.key.startsWith('Arrow') && sel && !NOMOVE.includes(sel.tagName)) {
      e.preventDefault();
      const s = e.shiftKey ? 10 : 1;
      nudge(e.key === 'ArrowLeft' ? -s : e.key === 'ArrowRight' ? s : 0, e.key === 'ArrowUp' ? -s : e.key === 'ArrowDown' ? s : 0);
    }
  }
  window.addEventListener('keydown', (e) => { if (inSite()) keys(e, false); }, true);

  // Al cambiar el idioma del editor: se redibuja lo que genera este módulo
  if (window.__i18n) window.__i18n.onChange(() => {
    hintTxt(document.body.dataset.mode);
    if (doc) fillViews();
    renderTree();
  });
})();
