/* —— 奶龙全套鼠标：素材来自 waverlose/NAIWA-cursors (MIT)，同目录 nailong-cur/ —— */
(function () {
  // CSS url() is resolved against the document URL, so keep paths relative.
  // (Absolute base from location.href breaks on https://han666.online without a trailing slash.)
  const fine = matchMedia('(pointer: fine)').matches;
  if (!fine) return;

  const root = 'nailong-cur/';

  const meta = {
    def:  { f: 'def.png', x: 12, y: 10, fb: 'default' },
    ptr:  { f: 'ptr.png', x: 32, y: 9,  fb: 'pointer' },
    text: { f: 'text.png', x: 32, y: 32, fb: 'text' },
    help: { f: 'help.png', x: 14, y: 20, fb: 'help' },
    no:   { f: 'no.png', x: 32, y: 32, fb: 'not-allowed' },
    cross:{ f: 'cross.png', x: 12, y: 21, fb: 'crosshair' },
    move: { f: 'move.png', x: 32, y: 32, fb: 'move' },
    ew:   { f: 'ew.png', x: 32, y: 32, fb: 'ew-resize' },
    ns:   { f: 'ns.png', x: 32, y: 32, fb: 'ns-resize' },
    nwse: { f: 'nwse.png', x: 32, y: 32, fb: 'nwse-resize' },
    nesw: { f: 'nesw.png', x: 32, y: 32, fb: 'nesw-resize' },
    wait: { f: 'wait.png', x: 32, y: 32, fb: 'wait' },
    progress: { f: 'progress.png', x: 32, y: 32, fb: 'progress' },
    grab: { f: 'grab.png', x: 32, y: 9, fb: 'grab' },
    grabbing: { f: 'grabbing.png', x: 32, y: 9, fb: 'grabbing' },
    copy: { f: 'ptr.png', x: 32, y: 9, fb: 'copy' },
    zoomIn: { f: 'cross.png', x: 12, y: 21, fb: 'zoom-in' },
    zoomOut:{ f: 'cross.png', x: 12, y: 21, fb: 'zoom-out' },
    ctx:  { f: 'help.png', x: 14, y: 20, fb: 'context-menu' },
    pen:  { f: 'pen.png', x: 17, y: 45, fb: 'crosshair' }
  };

  const u = (m) => 'url("' + root + m.f + '") ' + m.x + ' ' + m.y + ', ' + m.fb;
  const c = {};
  Object.keys(meta).forEach((k) => { c[k] = u(meta[k]); });

  const css = `
@media (pointer: fine) {
  html.nailong-cur, html.nailong-cur body, html.nailong-cur .boot, html.nailong-cur .gate { cursor: ${c.def} !important; }
  html.nailong-cur a, html.nailong-cur button, html.nailong-cur [role="button"], html.nailong-cur .game,
  html.nailong-cur .hall-row:not(.is-empty), html.nailong-cur .recent-chip, html.nailong-cur .fab, html.nailong-cur .icon-btn,
  html.nailong-cur .filters button, html.nailong-cur label, html.nailong-cur summary, html.nailong-cur select,
  html.nailong-cur .gbtn, html.nailong-cur .gate-actions button { cursor: ${c.ptr} !important; }
  html.nailong-cur .hall-row.is-empty { cursor: ${c.def} !important; }
  html.nailong-cur input[type="search"], html.nailong-cur input[type="text"], html.nailong-cur textarea,
  html.nailong-cur [contenteditable="true"] { cursor: ${c.text} !important; }
  html.nailong-cur .grabby { cursor: ${c.grab} !important; }
  html.nailong-cur .grabby:active, html.nailong-cur button:active:not(:disabled),
  html.nailong-cur .game:active, html.nailong-cur .fab:active { cursor: ${c.grabbing} !important; }
  html.nailong-cur button:disabled, html.nailong-cur .game[disabled], html.nailong-cur [aria-disabled="true"] { cursor: ${c.no} !important; }
  html.nailong-cur .arena-body canvas, html.nailong-cur .arena-body .board,
  html.nailong-cur .arena-body [data-cross] { cursor: ${c.cross} !important; }
  html.nailong-cur .cursor-wait, html.nailong-cur .boot:not(.hide):not(.gone) { cursor: ${c.wait} !important; }
  html.nailong-cur .cursor-progress { cursor: ${c.progress} !important; }
  html.nailong-cur .cursor-help { cursor: ${c.help} !important; }
  html.nailong-cur .cursor-move { cursor: ${c.move} !important; }
  html.nailong-cur .cursor-ew, html.nailong-cur .resize-ew { cursor: ${c.ew} !important; }
  html.nailong-cur .cursor-ns, html.nailong-cur .resize-ns { cursor: ${c.ns} !important; }
  html.nailong-cur .cursor-nwse { cursor: ${c.nwse} !important; }
  html.nailong-cur .cursor-nesw { cursor: ${c.nesw} !important; }
  html.nailong-cur .cursor-copy { cursor: ${c.copy} !important; }
  html.nailong-cur .cursor-zoom-in { cursor: ${c.zoomIn} !important; }
  html.nailong-cur .cursor-zoom-out { cursor: ${c.zoomOut} !important; }
  html.nailong-cur .cursor-context { cursor: ${c.ctx} !important; }
  html.nailong-cur .cursor-pen { cursor: ${c.pen} !important; }
}`;

  const style = document.createElement('style');
  style.id = 'nailongCursorCSS';
  style.textContent = css;
  document.documentElement.appendChild(style);
  document.documentElement.classList.remove('frog-cur');
  document.documentElement.classList.add('nailong-cur');
  window.__nailongCur = { enabled: () => true, base: root, urls: c };
})();
