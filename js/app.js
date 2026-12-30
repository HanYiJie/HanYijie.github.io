(() => {
  const HD = {
    lan: atob('aHR0cDovLzE5Mi4xNjguNS44Ojg4MDAv'),
    ts: atob('aHR0cDovLzEwMC43NC4xNDkuMTQ6ODgwMC8='),
    serve: atob('aHR0cHM6Ly9ob21lLmJ1cm1pbGxhLWJhbmZpc2gudHMubmV0Lw=='),
  };

  const catalogEl = document.getElementById('catalog');
  const filtersEl = document.getElementById('filters');
  const searchEl = document.getElementById('search');
  const gate = document.getElementById('gate');
  const arena = document.getElementById('arena');
  const arenaBody = document.getElementById('arenaBody');
  const arenaTitle = document.getElementById('arenaTitle');
  const arenaTip = document.getElementById('arenaTip');
  const brand = document.getElementById('brand');
  const clock = document.getElementById('clock');

  let cleanup = null, brandClicks = 0, brandTimer = 0, LIST = [];
  let filterCat = (function(){
    try {
      const v = localStorage.getItem('han666-cat');
      if (v && ['all','tools','links','toys','chill','play','langteng'].includes(v)) return v;
    } catch {}
    return 'tools';
  })(), filterQ = '';
  function setFilterCat(cat, opts) {
    filterCat = cat || 'all';
    try { localStorage.setItem('han666-cat', filterCat); } catch {}
    if (!opts || opts.clearQ !== false) { filterQ = ''; if (searchEl) searchEl.value = ''; }
    const hint = document.getElementById('catalogHint');
    if (hint) {
      const lab = ({all:'全部',tools:'工具',langteng:'郎腾',links:'导航',toys:'玩具',chill:'氛围',play:'娱乐'})[filterCat] || filterCat;
      hint.textContent = filterCat === 'all' ? '点分类或搜索' : ('当前 · ' + lab);
    }
    renderFilters();
    renderCatalog();
    if (!opts || opts.scroll !== false) {
      requestAnimationFrame(() => {
        const mode = opts && opts.scroll;
        const toolbar = document.getElementById('gameSec');
        const catalog = document.getElementById('catalog');
        const target = (mode === 'catalog' && catalog) ? catalog : (toolbar || catalog);
        if (!target) return;
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  let FX = null;
  const CATS = [
    { id: 'all', label: '全部' },
    { id: 'tools', label: '工具' },
    { id: 'langteng', label: '郎腾' },
    { id: 'links', label: '导航' },
    { id: 'toys', label: '玩具' },
    { id: 'chill', label: '氛围' },
    { id: 'play', label: '娱乐' },
    { id: 'action', label: '动作' },
    { id: 'puzzle', label: '益智' },
    { id: 'board', label: '棋牌' },
    { id: 'reflex', label: '反应' },
    { id: 'casual', label: '休闲' },
  ];
  const CAT_MAP = {
    action: ['snake','tetris','flappy','breakout','pong','invader','runner'],
    puzzle: ['2048','slide','match3','lights','memory','mines','maze','sudoku'],
    board: ['c4','ttt','othello','bj','rps'],
    reflex: ['simon','piano','whack','color','stroop','react','math'],
    casual: ['hangman','wordle','type','guess'],
    tools: ['calc','timer','passgen','colorpick','units','b64','jsonfmt','notes','todo','uuid','stamp','wordcount','markdown','regex','worldtime','morse','focus','focuskit','journal','bmi','rmbupper','urlcodec','randnum','daysbetween','binhex','linetools','difftext','colorcontrast2','jwtlook'],
    toys: ['draw','sand','bubbles','wheel','confetti','pixels','spark','balls','ripple','matrix','pendulum','orbit2','fireworks'],
    langteng: ['rizhi-filter'],
    chill: ['breath','lantern','noise','palette','bigclock','starfield','quotes','rain','snow','waves','fireplace','aquarium'],
    links: ['nav-baidu','nav-google','nav-bing','nav-bili','nav-zhihu','nav-weibo','nav-douyin','nav-xhs','nav-github','nav-gitee','nav-npm','nav-mdn','nav-so','nav-juejin','nav-csdn','nav-runoob','nav-leetcode','nav-cf','nav-wiki','nav-translate','nav-maps','nav-weather','nav-12306','nav-kuaidi','nav-taobao','nav-jd','nav-pdd','nav-ymusic','nav-ytb','nav-x','nav-reddit','nav-ph','nav-chatgpt','nav-claude','nav-grok','nav-gemini','nav-notion','nav-figma','nav-canva','nav-iconfont','nav-unsplash','nav-pexels','nav-coolors','nav-regex101','nav-jsoncn','nav-caniuse','nav-bundle','nav-archive','nav-wayback','nav-speed','nav-ip','nav-timeis','nav-wolfram','nav-oeis','nav-arxiv','nav-v2ex','nav-sspai','nav-36kr','nav-hackernews','nav-product','nav-dribbble','nav-behance','nav-codepen','nav-jsfiddle','nav-replit','nav-stackoverflow','nav-gitlab','nav-docker','nav-kaggle','nav-huggingface','nav-papers','nav-zhihu-daily'],
  };
  const CAT_DESC = {
    tools: '换算、便签、专注套件与日常小工具',
    langteng: '外勤日志筛选等郎腾工具',
    links: '常用网站一键跳转（新标签打开）',
    toys: '动手玩一下，不记成绩也行',
    chill: '呼吸、声景、星空一类慢页面',
    play: '短局娱乐合集',
    action: '节奏更快的短局',
    puzzle: '动脑、摆弄、慢慢推进',
    board: '短对局，适合轮流',
    reflex: '手速与注意力',
    casual: '文字与运气向的轻松局',
  };
  const PLAY_CATS = new Set(['action','puzzle','board','reflex','casual']);
  const FEATURED = ['notes','journal','focuskit','timer','todo'];
  const FAV_KEY = 'han666-favs';
  const FAV_MAX = 8;
  function favIds() {
    try {
      const raw = JSON.parse(localStorage.getItem(FAV_KEY) || 'null');
      if (Array.isArray(raw)) return raw.filter((id) => typeof id === 'string').slice(0, FAV_MAX);
    } catch {}
    return FEATURED.slice();
  }
  function setFavIds(ids) {
    const next = [...new Set(ids)].slice(0, FAV_MAX);
    localStorage.setItem(FAV_KEY, JSON.stringify(next));
    return next;
  }
  function isFav(id) { return favIds().includes(id); }
  function toggleFav(id) {
    let ids = favIds();
    if (ids.includes(id)) ids = ids.filter((x) => x !== id);
    else {
      if (ids.length >= FAV_MAX) {
        if (FX && FX.toast) FX.toast('桌面最多 ' + FAV_MAX + ' 个');
        return ids;
      }
      ids = [id, ...ids];
    }
    setFavIds(ids);
    refreshChrome();
    renderCatalog();
    return ids;
  }
  function hasCustomFavs() {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      if (raw == null) return false;
      const arr = JSON.parse(raw);
      return Array.isArray(arr);
    } catch {
      return false;
    }
  }
  function deskIds() {
    const fav = favIds().filter((id) => LIST.some((g) => g.id === id));
    return fav.length ? fav : FEATURED.filter((id) => LIST.some((g) => g.id === id));
  }
  function activeAppId() {
    try {
      const q = new URLSearchParams(location.search).get('app');
      if (q) return q;
      const h = (location.hash || '').replace(/^#/, '');
      if (h && h !== 'zonesPanel' && h !== 'gameSec' && h !== 'brand') return h;
    } catch {}
    return '';
  }
  function setAppDeepLink(id) {
    try {
      const url = new URL(location.href);
      if (id) {
        url.searchParams.set('app', id);
        url.hash = '';
      } else {
        url.searchParams.delete('app');
      }
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch {}
  }
  function catOf(id) {
    for (const [k, arr] of Object.entries(CAT_MAP)) if (arr.includes(id)) return k;
    return 'tools';
  }
  function isToolish(g) { return !!g && (g.cat === 'tools' || g.cat === 'langteng'); }
  function isLinkish(g) { return !!g && (g.cat === 'links' || !!g.href); }
  function linkHost(g) {
    try {
      const u = new URL(g.href || '', location.href);
      return u.host.replace(/^www\./, '');
    } catch {
      return g.tag || '外链';
    }
  }
  function isPlayish(g) { return !!g && PLAY_CATS.has(g.cat); }
  function openHref(url) {
    if (!url) return;
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  const ICO = {
    'rizhi-filter':'📦', hoop:'🏀', pulse:'◎', ribbon:'✧',
    snake:'🐍', tetris:'🟦', flappy:'🐦', breakout:'🧱', pong:'🏓', dodge:'☄️', invader:'👾', runner:'🏃',
    doodle:'🦘', bounce:'⚽', catch:'🪙', stack:'🏙️', balloon:'🎈', aim:'🏀', shrink:'⭕',
    '2048':'🔢', slide:'🧩', match3:'🍬', lights:'💡', memory:'🃏', mines:'💣', peg:'⚪', maze:'🗺️',
    sudoku:'4️⃣', life:'🧬', c4:'🟡', ttt:'❎', othello:'⚫', bj:'🂡', hilo:'🃏', rps:'✊',
    simon:'🎵', piano:'🎹', whack:'🐹', color:'🎨', stroop:'🧠', react:'⚡', tap10:'👆', clicker:'🖱️',
    stopclk:'⏱️', math:'➗', sort:'📶', digits:'📲', hangman:'🔤', wordle:'🟩', type:'⌨️', quiz:'❓',
    slots:'🎰', guess:'❔', dice:'🎲',
    calc:'🧮', timer:'⏱️', passgen:'🔐', colorpick:'🎨', units:'📐', b64:'🧬', jsonfmt:'🧾', notes:'📝',
    todo:'✅', uuid:'🪪', stamp:'🕒', wordcount:'✍️', markdown:'📑', regex:'🔍', worldtime:'🌍', morse:'📡', focus:'🍅', focuskit:'🧘', journal:'📓', bmi:'⚖️', rmbupper:'💴', urlcodec:'🔗', randnum:'🎲', daysbetween:'📅', binhex:'🔢',
    linetools:'📋', difftext:'🔀', colorcontrast2:'◐', jwtlook:'🔑',
    draw:'✏️', sand:'⌛', bubbles:'🫧', wheel:'🎡', confetti:'🎉', pixels:'🟦', spark:'✨', balls:'⚪',
    ripple:'💧', matrix:'🟩', scramble:'🔀', wrap:'🫧', pendulum:'🕰️', orbit2:'🪐', fireworks:'🎆', shake:'📳', typewriter:'⌨️', mirror:'🪞',
    breath:'🌬️', lantern:'🏮', noise:'📻', palette:'🌈', bigclock:'🕰️', starfield:'🌌', quotes:'💬',
    rain:'🌧️', snow:'❄️', candle:'🕯️', waves:'🌊', orbit:'🪐', fireplace:'🔥', aquarium:'🐠',
    'nav-baidu':'🔍', 'nav-google':'🔎', 'nav-bing':'🅱️', 'nav-bili':'📺', 'nav-zhihu':'💭',
    'nav-weibo':'📱', 'nav-douyin':'🎵', 'nav-xhs':'📕', 'nav-github':'🐙', 'nav-gitee':'🪺',
    'nav-npm':'📦', 'nav-mdn':'📘', 'nav-so':'💬', 'nav-juejin':'⛏️', 'nav-csdn':'💻',
    'nav-runoob':'🐣', 'nav-leetcode':'🧠', 'nav-cf':'⚔️', 'nav-wiki':'📚', 'nav-translate':'🌐',
    'nav-maps':'🗺️', 'nav-weather':'⛅', 'nav-12306':'🚄', 'nav-kuaidi':'📦', 'nav-taobao':'🛒',
    'nav-jd':'🛍️', 'nav-pdd':'🧡', 'nav-ymusic':'🎧', 'nav-ytb':'▶️', 'nav-x':'𝕏',
    'nav-reddit':'🤖', 'nav-ph':'🚀', 'nav-chatgpt':'🤖', 'nav-claude':'✨', 'nav-grok':'⚡',
    'nav-gemini':'💎', 'nav-notion':'🗒️', 'nav-figma':'🎨', 'nav-canva':'🖌️', 'nav-iconfont':'✳️',
    'nav-unsplash':'📷', 'nav-pexels':'📸', 'nav-coolors':'🎨', 'nav-regex101':'🔍', 'nav-jsoncn':'{ }',
    'nav-caniuse':'✅', 'nav-bundle':'📉', 'nav-archive':'🏛️', 'nav-wayback':'⏪', 'nav-speed':'⚡',
    'nav-ip':'🛰️', 'nav-timeis':'🕒', 'nav-wolfram':'∫', 'nav-oeis':'∑', 'nav-arxiv':'📄',
    'nav-v2ex':'💬', 'nav-sspai':'✍️', 'nav-36kr':'📰', 'nav-hackernews':'🟧', 'nav-product':'📌',
    'nav-dribbble':'🏀', 'nav-behance':'🎨', 'nav-codepen':'✒️', 'nav-jsfiddle':'🎻', 'nav-replit':'▶️',
    'nav-stackoverflow':'💬', 'nav-gitlab':'🦊', 'nav-docker':'🐳', 'nav-kaggle':'📊',
    'nav-huggingface':'🤗', 'nav-papers':'📑', 'nav-zhihu-daily':'📰',
  };
  function iconGlyph(g) {
    if (!g) return '✦';
    if (ICO[g.id]) return ICO[g.id];
    const raw = g.ico || g.mark || '';
    // keep existing emoji / symbol icons; drop plain CJK/latin text marks
    if (raw && !/^[\u4e00-\u9fffA-Za-z0-9.%<>.*{}()\s]+$/.test(raw)) return raw;
    if (raw && /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(raw)) return raw;
    return '✦';
  }
  function recentIds() {
    try { return JSON.parse(localStorage.getItem('han666-recent') || '[]'); } catch { return []; }
  }
  function pushRecent(id) {
    const next = [id, ...recentIds().filter(x => x !== id)].slice(0, 8);
    localStorage.setItem('han666-recent', JSON.stringify(next));
  }
  let launchBusy = false;
  function launch(g) {
    if (!g || launchBusy) return;
    pushRecent(g.id);
    if (g.href) {
      openHref(g.href);
      refreshChrome();
      return;
    }
    setAppDeepLink(g.id);
    const go = () => {
      launchBusy = false;
      if (typeof g.run === 'function') g.run();
      else if (FX && FX.toast) FX.toast('模块未就绪，请刷新再试');
      refreshChrome();
    };
    if (typeof g.run === 'function') { go(); return; }
    launchBusy = true;
    if (FX && FX.toast) FX.toast('正在载入…');
    ensureGames().then(go).catch(() => {
      gamesReady = null;
      launchBusy = false;
      if (FX && FX.toast) FX.toast('载入失败，请刷新');
    });
  }
  function launchById(id) {
    const g = LIST.find((x) => x.id === id);
    if (g) launch(g);
  }

  const BEST = (k) => +(localStorage.getItem('han666-' + k) || 0);
  const LOW = new Set(['react', 'guess', 'slide', 'stopclk', 'hold']);
  // Defer celebration while arena is open — games like 流光穿梭 call SETBEST every few frames
  const pendingHS = Object.create(null);
  const SETBEST = (k, v) => {
    const cur = BEST(k);
    const better = !cur || (LOW.has(k) ? v < cur : v > cur);
    const n = !cur ? v : (LOW.has(k) ? Math.min(cur, v) : Math.max(cur, v));
    localStorage.setItem('han666-' + k, String(n));
    if (better) {
      if (arena && arena.classList.contains('on')) pendingHS[k] = n;
      else if (FX) FX.highscore(k, n);
    }
    refreshChrome();
    return n;
  };
  function flushHighscores() {
    const entries = Object.entries(pendingHS);
    for (const k of Object.keys(pendingHS)) delete pendingHS[k];
    if (!entries.length || !FX) return;
    // one toast for the latest PB in this session
    const [id, n] = entries[entries.length - 1];
    FX.highscore(id, n);
  }

  const moods = ['☕', '🎮', '✨', '🌙', '🚀', '🧃', '🎯', '🌀'];
  function dayMood() {
    const d = new Date();
    return moods[(d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate()) % moods.length];
  }

  function tick() { clock.textContent = new Date().toLocaleTimeString('zh-CN', { hour12: false }); }
  tick(); setInterval(tick, 1000);

  function openHD(key) {
    const url = HD[key];
    if (url) window.open(url, '_blank', 'noopener');
  }
  function openGate() {
    gate.classList.add('on');
    gate.setAttribute('aria-hidden', 'false');
    document.body.classList.add('fx-quiet');
  }
  function closeGate() {
    gate.classList.remove('on');
    gate.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('fx-quiet');
  }
  gate.querySelectorAll('[data-go]').forEach(btn => {
    btn.addEventListener('click', () => { openHD(btn.getAttribute('data-go')); closeGate(); });
  });
  document.getElementById('gateClose').onclick = closeGate;

  brand.addEventListener('click', () => {
    brandClicks++;
    clearTimeout(brandTimer);
    brandTimer = setTimeout(() => { brandClicks = 0; }, 700);
    if (brandClicks >= 3) { brandClicks = 0; openGate(); }
  });

  function openArena(title, tip) {
    if (cleanup) { cleanup(); cleanup = null; }
    arenaBody.innerHTML = '';
    const shell = arena.querySelector('.arena-shell');
    if (shell) {
      shell.classList.remove('is-tool');
      shell.classList.add('is-play');
    }
    arenaTitle.innerHTML = title;
    arenaTip.textContent = tip || '';
    arena.classList.add('on');
    arena.setAttribute('aria-hidden', 'false');
    document.body.classList.add('fx-quiet');
  }
  function closeArena() {
    if (cleanup) { cleanup(); cleanup = null; }
    arena.classList.remove('on');
    arena.setAttribute('aria-hidden', 'true');
    arenaBody.innerHTML = '';
    const shell = arena.querySelector('.arena-shell');
    if (shell) shell.classList.remove('is-tool', 'is-play');
    document.body.classList.remove('fx-quiet');
    setAppDeepLink('');
    flushHighscores();
    refreshChrome();
  }
  document.getElementById('arenaQuit').onclick = closeArena;
  const settingsEl = document.getElementById('settings');
  function openSettings() {
    paintSettings();
    if (settingsEl) {
      settingsEl.classList.add('on');
      settingsEl.setAttribute('aria-hidden', 'false');
    }
    document.body.classList.add('fx-quiet');
  }
  function closeSettings() {
    if (settingsEl) {
      settingsEl.classList.remove('on');
      settingsEl.setAttribute('aria-hidden', 'true');
    }
    if (!arena.classList.contains('on') && !gate.classList.contains('on')) {
      document.body.classList.remove('fx-quiet');
    }
  }
  function collectLocalData() {
    const data = { version: 1, exportedAt: new Date().toISOString(), prefs: {}, records: {}, apps: {} };
    const prefKeys = ['han666-cat', 'han666-sound', 'han666-fx', 'han666-recent', FAV_KEY, 'han666-motion', 'han666-onboard'];
    prefKeys.forEach((k) => {
      const v = localStorage.getItem(k);
      if (v != null) data.prefs[k] = v;
    });
    const appKeys = ['han666-notes', 'han666-todo', 'han666-journal', 'han666-focuskit'];
    appKeys.forEach((k) => {
      const v = localStorage.getItem(k);
      if (v != null) data.apps[k] = v;
    });
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith('han666-')) continue;
      if (prefKeys.includes(k) || appKeys.includes(k)) continue;
      data.records[k] = localStorage.getItem(k);
    }
    return data;
  }
  function exportLocalData() {
    const blob = new Blob([JSON.stringify(collectLocalData(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'han666-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    if (FX && FX.toast) FX.toast('已导出备份');
  }
  function importLocalData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        if (!data || typeof data !== 'object') throw new Error('格式不对');
        Object.entries(data.prefs || {}).forEach(([k, v]) => localStorage.setItem(k, String(v)));
        Object.entries(data.apps || {}).forEach(([k, v]) => localStorage.setItem(k, String(v)));
        Object.entries(data.records || {}).forEach(([k, v]) => localStorage.setItem(k, String(v)));
        if (FX && FX.toast) FX.toast('已导入，刷新生效');
        setTimeout(() => location.reload(), 500);
      } catch (err) {
        if (FX && FX.toast) FX.toast('导入失败');
        console.warn(err);
      }
    };
    reader.readAsText(file);
  }
  function clearLocalData() {
    if (!confirm('确定清空本机便签、待办、成绩与收藏？此操作不可撤销。')) return;
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('han666-')) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
    if (FX && FX.toast) FX.toast('已清空本机数据');
    setTimeout(() => location.reload(), 400);
  }
  function paintSettings() {
    const host = document.getElementById('settingsRows');
    if (!host) return;
    host.innerHTML = '';
    const motion = localStorage.getItem('han666-motion') === '0';
    const soundOn = localStorage.getItem('han666-sound') !== '0';
    const fxOn = localStorage.getItem('han666-fx') !== '0';
    const row = (label, control) => {
      const r = el('div', { className: 'settings-row' });
      r.append(el('span', { text: label }), control);
      host.appendChild(r);
    };
    const mkToggle = (on, onClick) => {
      const b = el('button', {
        className: 'settings-toggle' + (on ? ' on' : ''),
        type: 'button',
        text: on ? '开' : '关',
      });
      b.onclick = onClick;
      return b;
    };
    row('音效', mkToggle(soundOn, () => {
      const b = document.getElementById('btnSound');
      if (b) b.click();
      paintSettings();
    }));
    row('光效', mkToggle(fxOn, () => {
      const b = document.getElementById('btnFx');
      if (b) b.click();
      paintSettings();
    }));
    row('减少动效', mkToggle(motion, () => {
      localStorage.setItem('han666-motion', motion ? '1' : '0');
      document.documentElement.classList.toggle('reduce-motion', !motion);
      paintSettings();
      if (FX && FX.toast) FX.toast(!motion ? '已减少动效' : '动效恢复');
    }));
    const catSel = el('select', { className: 'settings-select' });
    [['all', '全部'], ['tools', '工具'], ['play', '娱乐'], ['toys', '玩具'], ['chill', '氛围'], ['links', '导航']].forEach(([v, lab]) => {
      const o = el('option', { value: v, text: lab });
      if ((localStorage.getItem('han666-cat') || 'all') === v) o.selected = true;
      catSel.appendChild(o);
    });
    catSel.onchange = () => {
      setFilterCat(catSel.value);
      if (FX && FX.toast) FX.toast('默认分区已更新');
    };
    row('默认分区', catSel);
    const exportBtn = el('button', { className: 'gbtn sp', type: 'button', text: '导出备份' });
    exportBtn.onclick = exportLocalData;
    row('数据备份', exportBtn);
    const importBtn = el('button', { className: 'gbtn', type: 'button', text: '导入备份' });
    const fileInp = el('input', { type: 'file', accept: 'application/json,.json' });
    fileInp.hidden = true;
    fileInp.onchange = () => importLocalData(fileInp.files && fileInp.files[0]);
    importBtn.onclick = () => fileInp.click();
    row('恢复数据', importBtn);
    host.appendChild(fileInp);
    const clearBtn = el('button', { className: 'gbtn', type: 'button', text: '清空本机数据' });
    clearBtn.onclick = clearLocalData;
    row('危险操作', clearBtn);
    const share = el('button', { className: 'gbtn', type: 'button', text: '复制当前深链' });
    share.onclick = () => {
      const id = activeAppId() || deskIds()[0] || 'notes';
      const url = location.origin + location.pathname + '?app=' + encodeURIComponent(id);
      const done = () => { if (FX && FX.toast) FX.toast('已复制'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done).catch(() => { if (FX && FX.toast) FX.toast(url); });
      } else if (FX && FX.toast) FX.toast(url);
    };
    row('分享链接', share);
  }
  const btnSettings = document.getElementById('btnSettings');
  if (btnSettings) btnSettings.addEventListener('click', openSettings);
  const settingsClose = document.getElementById('settingsClose');
  if (settingsClose) settingsClose.addEventListener('click', closeSettings);
  if (settingsEl) settingsEl.addEventListener('click', (e) => {
    if (e.target === settingsEl) closeSettings();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (arena.classList.contains('on')) { closeArena(); return; }
    if (gate.classList.contains('on')) { closeGate(); return; }
    if (settingsEl && settingsEl.classList.contains('on')) closeSettings();
  });
  try {
    if (localStorage.getItem('han666-motion') === '0') {
      document.documentElement.classList.add('reduce-motion');
    }
  } catch {}
  function bootOnboard() {
    try {
      if (localStorage.getItem('han666-onboard') === '1') return;
      if (activeAppId()) {
        localStorage.setItem('han666-onboard', '1');
        return;
      }
      localStorage.setItem('han666-onboard', '1');
    } catch { return; }
    const tips = [
      { msg: '欢迎 · 这是本机工作台，数据不上传', wait: 900 },
      { msg: '点星收藏到「我的桌面」，或打开便签试试', wait: 3200 },
      { msg: '设置里可导出备份，也可安装到主屏幕', wait: 5800 },
    ];
    tips.forEach(({ msg, wait }) => {
      setTimeout(() => {
        if (FX && FX.toast) FX.toast(msg);
      }, wait);
    });
  }
  if (localStorage.getItem('han666-motion') === '0') {
    document.documentElement.classList.add('reduce-motion');
  }

  function el(tag, props = {}, kids = []) {
    const n = document.createElement(tag);
    Object.entries(props).forEach(([k, v]) => {
      if (k === 'className') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'style') n.setAttribute('style', v);
      else n.setAttribute(k, v);
    });
    kids.forEach(c => n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return n;
  }

  LIST = [
    { id: 'rizhi-filter', name: '日志筛选', ico: '📦', mark: '筛', tag: '郎腾' },
    { id: 'snake', name: '贪吃蛇', ico: '🐍' },
    { id: 'tetris', name: '方块', ico: '🟦' },
    { id: 'flappy', name: '飞鸟', ico: '🐦' },
    { id: 'breakout', name: '打砖块', ico: '🧱' },
    { id: 'pong', name: '乒乓', ico: '🏓' },
    { id: 'invader', name: '入侵者', ico: '👾' },
    { id: 'runner', name: '跑酷', ico: '🏃' },
    { id: '2048', name: '2048', ico: '🔢' },
    { id: 'slide', name: '华容道', ico: '🧩' },
    { id: 'match3', name: '三消', ico: '🍬' },
    { id: 'lights', name: '关灯', ico: '💡' },
    { id: 'memory', name: '翻牌', ico: '🃏' },
    { id: 'mines', name: '扫雷', ico: '💣' },
    { id: 'c4', name: '四子棋', ico: '🟡' },
    { id: 'ttt', name: '井字棋', ico: '❎' },
    { id: 'othello', name: '黑白棋', ico: '⚫' },
    { id: 'maze', name: '迷宫', ico: '🗺️' },
    { id: 'sudoku', name: '数独', ico: '4️⃣' },
    { id: 'simon', name: '西蒙说', ico: '🎵' },
    { id: 'piano', name: '钢琴', ico: '🎹' },
    { id: 'whack', name: '打地鼠', ico: '🐹' },
    { id: 'color', name: '找色差', ico: '🎨' },
    { id: 'stroop', name: '色词', ico: '🧠' },
    { id: 'react', name: '反应力', ico: '⚡' },
    { id: 'math', name: '速算', ico: '➗' },
    { id: 'bj', name: 'Blackjack', ico: '🂡' },
    { id: 'rps', name: '猜拳', ico: '✊' },
    { id: 'hangman', name: '猜词', ico: '🔤' },
    { id: 'wordle', name: '五字母', ico: '🟩' },
    { id: 'type', name: '打字', ico: '⌨️' },
    { id: 'guess', name: '猜数字', ico: '❔' },
    { id: 'calc', name: '计算器', ico: '🧮', tag: '工具' },
    { id: 'timer', name: '倒计时', ico: '⏱️', tag: '工具' },
    { id: 'passgen', name: '密码', ico: '🔐', tag: '工具' },
    { id: 'colorpick', name: '取色', ico: '🎨', tag: '工具' },
    { id: 'units', name: '换算', ico: '📐', tag: '工具' },
    { id: 'b64', name: 'Base64', ico: '🧬', tag: '工具' },
    { id: 'jsonfmt', name: 'JSON', ico: '{ }', tag: '工具' },
    { id: 'notes', name: '便签', ico: '📝', tag: '工具' },
    { id: 'todo', name: '待办', ico: '✅', tag: '工具' },
    { id: 'uuid', name: '随机ID', ico: '🪪', tag: '工具' },
    { id: 'draw', name: '涂鸦', ico: '✏️', tag: '玩具' },
    { id: 'sand', name: '流沙', ico: '⌛', tag: '玩具' },
    { id: 'bubbles', name: '泡泡', ico: '🫧', tag: '玩具' },
    { id: 'wheel', name: '转盘', ico: '🎡', tag: '玩具' },
    { id: 'confetti', name: '彩带', ico: '🎉', tag: '玩具' },
    { id: 'pixels', name: '像素画', ico: '🟦', tag: '玩具' },
    { id: 'spark', name: '火花', ico: '✨', tag: '玩具' },
    { id: 'breath', name: '呼吸', ico: '🌬️', tag: '氛围' },
    { id: 'lantern', name: '屏幕灯', ico: '🏮', tag: '氛围' },
    { id: 'noise', name: '白噪音', ico: '📻', tag: '氛围' },
    { id: 'palette', name: '配色', ico: '🌈', tag: '氛围' },
    { id: 'bigclock', name: '大时钟', ico: '🕰️', tag: '氛围' },
    { id: 'stamp', name: '时间戳', ico: '🕒', tag: '工具' },
    { id: 'wordcount', name: '字数', ico: '🔤', tag: '工具' },
    { id: 'markdown', name: 'MD预览', ico: 'MD', tag: '工具' },
    { id: 'regex', name: '正则', ico: '.*', tag: '工具' },
    { id: 'worldtime', name: '世界钟', ico: '🌍', tag: '工具' },
    { id: 'morse', name: '摩斯码', ico: '📡', tag: '工具' },
    { id: 'focus', name: '专注钟', ico: '🍅', tag: '工具' },
    { id: 'focuskit', name: '专注套件', ico: '🧘', tag: '工具' },
    { id: 'journal', name: '今日笔记', ico: '📓', tag: '工具' },
    { id: 'balls', name: '弹球池', ico: '⚪', tag: '玩具' },
    { id: 'ripple', name: '水波', ico: '💧', tag: '玩具' },
    { id: 'matrix', name: '字符雨', ico: '🟩', tag: '玩具' },
    { id: 'starfield', name: '星空', ico: '🌌', tag: '氛围' },
    { id: 'quotes', name: '语录', ico: '💬', tag: '氛围' },
    { id: 'rain', name: '雨声屏', ico: '🌧️', tag: '氛围' },

    { id: 'bmi', name: 'BMI', ico: '体', tag: '工具' },
    { id: 'rmbupper', name: '金额大写', ico: '元', tag: '工具' },
    { id: 'urlcodec', name: 'URL编解码', ico: '链', tag: '工具' },
    { id: 'randnum', name: '随机数', ico: '随', tag: '工具' },
    { id: 'daysbetween', name: '日期间隔', ico: '日', tag: '工具' },
    { id: 'binhex', name: '进制转换', ico: '进', tag: '工具' },
    { id: 'linetools', name: '行处理', ico: '行', tag: '工具' },
    { id: 'difftext', name: '文本对比', ico: '差', tag: '工具' },
    { id: 'colorcontrast2', name: '对比度', ico: '比', tag: '工具' },
    { id: 'jwtlook', name: 'JWT查看', ico: 'JW', tag: '工具' },
    { id: 'pendulum', name: '钟摆', ico: '摆', tag: '玩具' },
    { id: 'orbit2', name: '轨道', ico: '轨', tag: '玩具' },
    { id: 'fireworks', name: '烟花', ico: '焰', tag: '玩具' },
    { id: 'snow', name: '下雪', ico: '雪', tag: '氛围' },
    { id: 'waves', name: '波浪', ico: '浪', tag: '氛围' },
    { id: 'fireplace', name: '壁炉', ico: '火', tag: '氛围' },
    { id: 'aquarium', name: '小鱼缸', ico: '鱼', tag: '氛围' },
    { id: 'nav-baidu', name: '百度', ico: '🔗', mark: '百', tag: '导航', href: 'https://www.baidu.com' },
    { id: 'nav-google', name: 'Google', ico: '🔗', mark: 'G', tag: '导航', href: 'https://www.google.com' },
    { id: 'nav-bing', name: 'Bing', ico: '🔗', mark: 'B', tag: '导航', href: 'https://www.bing.com' },
    { id: 'nav-bili', name: '哔哩哔哩', ico: '🔗', mark: 'B站', tag: '导航', href: 'https://www.bilibili.com' },
    { id: 'nav-zhihu', name: '知乎', ico: '🔗', mark: '知', tag: '导航', href: 'https://www.zhihu.com' },
    { id: 'nav-weibo', name: '微博', ico: '🔗', mark: '微', tag: '导航', href: 'https://weibo.com' },
    { id: 'nav-douyin', name: '抖音', ico: '🔗', mark: '抖', tag: '导航', href: 'https://www.douyin.com' },
    { id: 'nav-xhs', name: '小红书', ico: '🔗', mark: '红', tag: '导航', href: 'https://www.xiaohongshu.com' },
    { id: 'nav-github', name: 'GitHub', ico: '🔗', mark: 'GH', tag: '导航', href: 'https://github.com' },
    { id: 'nav-gitee', name: 'Gitee', ico: '🔗', mark: 'GT', tag: '导航', href: 'https://gitee.com' },
    { id: 'nav-npm', name: 'npm', ico: '🔗', mark: 'npm', tag: '导航', href: 'https://www.npmjs.com' },
    { id: 'nav-mdn', name: 'MDN', ico: '🔗', mark: 'MDN', tag: '导航', href: 'https://developer.mozilla.org' },
    { id: 'nav-so', name: 'Stack Overflow', ico: '🔗', mark: 'SO', tag: '导航', href: 'https://stackoverflow.com' },
    { id: 'nav-juejin', name: '掘金', ico: '🔗', mark: '掘', tag: '导航', href: 'https://juejin.cn' },
    { id: 'nav-csdn', name: 'CSDN', ico: '🔗', mark: 'CSDN', tag: '导航', href: 'https://www.csdn.net' },
    { id: 'nav-runoob', name: '菜鸟教程', ico: '🔗', mark: '菜', tag: '导航', href: 'https://www.runoob.com' },
    { id: 'nav-leetcode', name: 'LeetCode', ico: '🔗', mark: 'LC', tag: '导航', href: 'https://leetcode.cn' },
    { id: 'nav-cf', name: 'Codeforces', ico: '🔗', mark: 'CF', tag: '导航', href: 'https://codeforces.com' },
    { id: 'nav-wiki', name: '维基百科', ico: '🔗', mark: '维', tag: '导航', href: 'https://zh.wikipedia.org' },
    { id: 'nav-translate', name: 'Google 翻译', ico: '🔗', mark: '译', tag: '导航', href: 'https://translate.google.com' },
    { id: 'nav-maps', name: '谷歌地图', ico: '🔗', mark: '图', tag: '导航', href: 'https://maps.google.com' },
    { id: 'nav-weather', name: '中国天气', ico: '🔗', mark: '天', tag: '导航', href: 'https://www.weather.com.cn' },
    { id: 'nav-12306', name: '12306', ico: '🔗', mark: '票', tag: '导航', href: 'https://www.12306.cn' },
    { id: 'nav-kuaidi', name: '快递100', ico: '🔗', mark: '递', tag: '导航', href: 'https://www.kuaidi100.com' },
    { id: 'nav-taobao', name: '淘宝', ico: '🔗', mark: '淘', tag: '导航', href: 'https://www.taobao.com' },
    { id: 'nav-jd', name: '京东', ico: '🔗', mark: '京', tag: '导航', href: 'https://www.jd.com' },
    { id: 'nav-pdd', name: '拼多多', ico: '🔗', mark: '拼', tag: '导航', href: 'https://www.pinduoduo.com' },
    { id: 'nav-ymusic', name: '网易云音乐', ico: '🔗', mark: '云', tag: '导航', href: 'https://music.163.com' },
    { id: 'nav-ytb', name: 'YouTube', ico: '🔗', mark: 'YT', tag: '导航', href: 'https://www.youtube.com' },
    { id: 'nav-x', name: 'X / Twitter', ico: '🔗', mark: 'X', tag: '导航', href: 'https://x.com' },
    { id: 'nav-reddit', name: 'Reddit', ico: '🔗', mark: 'R', tag: '导航', href: 'https://www.reddit.com' },
    { id: 'nav-ph', name: 'Product Hunt', ico: '🔗', mark: 'PH', tag: '导航', href: 'https://www.producthunt.com' },
    { id: 'nav-chatgpt', name: 'ChatGPT', ico: '🔗', mark: 'GPT', tag: '导航', href: 'https://chatgpt.com' },
    { id: 'nav-claude', name: 'Claude', ico: '🔗', mark: 'CL', tag: '导航', href: 'https://claude.ai' },
    { id: 'nav-grok', name: 'Grok', ico: '🔗', mark: 'GK', tag: '导航', href: 'https://grok.com' },
    { id: 'nav-gemini', name: 'Gemini', ico: '🔗', mark: 'GM', tag: '导航', href: 'https://gemini.google.com' },
    { id: 'nav-notion', name: 'Notion', ico: '🔗', mark: 'NO', tag: '导航', href: 'https://www.notion.so' },
    { id: 'nav-figma', name: 'Figma', ico: '🔗', mark: 'FG', tag: '导航', href: 'https://www.figma.com' },
    { id: 'nav-canva', name: 'Canva', ico: '🔗', mark: 'CV', tag: '导航', href: 'https://www.canva.com' },
    { id: 'nav-iconfont', name: 'iconfont', ico: '🔗', mark: '图', tag: '导航', href: 'https://www.iconfont.cn' },
    { id: 'nav-unsplash', name: 'Unsplash', ico: '🔗', mark: '图', tag: '导航', href: 'https://unsplash.com' },
    { id: 'nav-pexels', name: 'Pexels', ico: '🔗', mark: '图', tag: '导航', href: 'https://www.pexels.com' },
    { id: 'nav-coolors', name: 'Coolors', ico: '🔗', mark: '色', tag: '导航', href: 'https://coolors.co' },
    { id: 'nav-regex101', name: 'Regex101', ico: '🔗', mark: 'RE', tag: '导航', href: 'https://regex101.com' },
    { id: 'nav-jsoncn', name: 'JSON.cn', ico: '🔗', mark: 'JS', tag: '导航', href: 'https://www.json.cn' },
    { id: 'nav-caniuse', name: 'Can I use', ico: '🔗', mark: 'CI', tag: '导航', href: 'https://caniuse.com' },
    { id: 'nav-bundle', name: 'Bundlephobia', ico: '🔗', mark: 'BP', tag: '导航', href: 'https://bundlephobia.com' },
    { id: 'nav-archive', name: 'Internet Archive', ico: '🔗', mark: 'IA', tag: '导航', href: 'https://archive.org' },
    { id: 'nav-wayback', name: 'Wayback Machine', ico: '🔗', mark: 'WB', tag: '导航', href: 'https://web.archive.org' },
    { id: 'nav-speed', name: 'Fast.com', ico: '🔗', mark: '速', tag: '导航', href: 'https://fast.com' },
    { id: 'nav-ip', name: 'IP 查询', ico: '🔗', mark: 'IP', tag: '导航', href: 'https://www.ipip.net' },
    { id: 'nav-timeis', name: 'time.is', ico: '🔗', mark: '时', tag: '导航', href: 'https://time.is' },
    { id: 'nav-wolfram', name: 'WolframAlpha', ico: '🔗', mark: 'WA', tag: '导航', href: 'https://www.wolframalpha.com' },
    { id: 'nav-oeis', name: 'OEIS', ico: '🔗', mark: 'OE', tag: '导航', href: 'https://oeis.org' },
    { id: 'nav-arxiv', name: 'arXiv', ico: '🔗', mark: 'ar', tag: '导航', href: 'https://arxiv.org' },
    { id: 'nav-v2ex', name: 'V2EX', ico: '🔗', mark: 'V2', tag: '导航', href: 'https://www.v2ex.com' },
    { id: 'nav-sspai', name: '少数派', ico: '🔗', mark: '少', tag: '导航', href: 'https://sspai.com' },
    { id: 'nav-36kr', name: '36氪', ico: '🔗', mark: '氪', tag: '导航', href: 'https://36kr.com' },
    { id: 'nav-hackernews', name: 'Hacker News', ico: '🔗', mark: 'HN', tag: '导航', href: 'https://news.ycombinator.com' },
    { id: 'nav-product', name: '少数备忘', ico: '🔗', mark: '站', tag: '导航', href: 'https://han666.online' },
    { id: 'nav-dribbble', name: 'Dribbble', ico: '🔗', mark: 'DR', tag: '导航', href: 'https://dribbble.com' },
    { id: 'nav-behance', name: 'Behance', ico: '🔗', mark: 'BE', tag: '导航', href: 'https://www.behance.net' },
    { id: 'nav-codepen', name: 'CodePen', ico: '🔗', mark: 'CP', tag: '导航', href: 'https://codepen.io' },
    { id: 'nav-jsfiddle', name: 'JSFiddle', ico: '🔗', mark: 'JF', tag: '导航', href: 'https://jsfiddle.net' },
    { id: 'nav-replit', name: 'Replit', ico: '🔗', mark: 'RP', tag: '导航', href: 'https://replit.com' },
    { id: 'nav-stackoverflow', name: 'StackOverflow', ico: '🔗', mark: 'SO', tag: '导航', href: 'https://stackoverflow.com' },
    { id: 'nav-gitlab', name: 'GitLab', ico: '🔗', mark: 'GL', tag: '导航', href: 'https://gitlab.com' },
    { id: 'nav-docker', name: 'Docker Hub', ico: '🔗', mark: 'DK', tag: '导航', href: 'https://hub.docker.com' },
    { id: 'nav-kaggle', name: 'Kaggle', ico: '🔗', mark: 'KG', tag: '导航', href: 'https://www.kaggle.com' },
    { id: 'nav-huggingface', name: 'Hugging Face', ico: '🔗', mark: 'HF', tag: '导航', href: 'https://huggingface.co' },
    { id: 'nav-papers', name: 'Papers with Code', ico: '🔗', mark: 'PC', tag: '导航', href: 'https://paperswithcode.com' },
    { id: 'nav-zhihu-daily', name: '知乎日报', ico: '🔗', mark: '报', tag: '导航', href: 'https://daily.zhihu.com' }

  ];

  LIST.forEach(g => { g.cat = catOf(g.id); });
  /* HanPro / HanRizhi: loaded idle via bootExtras() */
  bindSiteNav();

  function records() {
    return LIST.map(g => ({ ...g, best: BEST(g.id) })).filter(g => g.best > 0).sort((a,b) => b.best - a.best);
  }
  function filtered() {
    const q = filterQ.trim().toLowerCase();
    return LIST.filter(g => {
      if (filterCat === 'play') { if (!isPlayish(g)) return false; }
      else if (filterCat !== 'all' && g.cat !== filterCat) return false;
      if (!q) return true;
      const blob = (g.name + ' ' + g.id + ' ' + (g.tag || '') + ' ' + (g.cat || '')).toLowerCase();
      return blob.includes(q);
    });
  }
  function catCounts() {
    const counts = { all: LIST.length, play: 0 };
    for (let i = 0; i < LIST.length; i++) {
      const g = LIST[i];
      counts[g.cat] = (counts[g.cat] || 0) + 1;
      if (isPlayish(g)) counts.play++;
    }
    return counts;
  }
  function renderFilters() {
    filtersEl.innerHTML = '';
    const counts = catCounts();
    const icos = { all:'✦', tools:'🧰', langteng:'📦', links:'🧭', toys:'✨', chill:'🌙', play:'🎮' };
    const primary = CATS.filter(c => ['all','tools','langteng','links','toys','chill','play'].includes(c.id));
    const frag = document.createDocumentFragment();
    primary.forEach(c => {
      const n = counts[c.id] || 0;
      const on = filterCat === c.id || (c.id === 'play' && PLAY_CATS.has(filterCat));
      const b = el('button', {
        type: 'button', className: on ? 'on' : '',
        role: 'tab', 'aria-selected': on ? 'true' : 'false',
        onClick: () => { setFilterCat(c.id, { scroll: 'catalog' }); },
      }, [
        el('span', { className: 'tab-ico', text: icos[c.id] || '✦', 'aria-hidden': 'true' }),
        el('span', { text: c.label }),
        el('span', { className: 'tab-n', text: String(n) }),
      ]);
      frag.appendChild(b);
    });
    filtersEl.appendChild(frag);
  }
  function catLabel(cat) {
    return (CATS.find(c => c.id === cat) || {}).label || cat;
  }
  function iconNode(g) {
    return el('span', {
      className: 'ico-mark is-emoji cat-' + (g.cat || 'tools'),
      text: iconGlyph(g),
      'aria-hidden': 'true',
    });
  }
  function gameButton(g) {
    const best = BEST(g.id);
    const kind = isLinkish(g) ? 'is-link'
      : isToolish(g) ? 'is-tool'
      : g.cat === 'toys' ? 'is-toy'
      : g.cat === 'chill' ? 'is-chill'
      : 'is-play';
    const sub = isLinkish(g)
      ? linkHost(g)
      : best
        ? ((isToolish(g) ? '成绩 ' : '最佳 ') + best)
        : (g.tag || catLabel(g.cat) || '应用');
    const star = el('button', {
      className: 'fav-btn' + (isFav(g.id) ? ' on' : ''),
      type: 'button',
      title: isFav(g.id) ? '取消收藏' : '收藏到桌面',
      'aria-label': isFav(g.id) ? '取消收藏' : '收藏到桌面',
      text: isFav(g.id) ? '★' : '☆',
    });
    star.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFav(g.id);
    });
    const b = el('button', {
      className: ('game ' + kind + (best ? ' has-best' : '') + (isFav(g.id) ? ' is-fav' : '')).trim(),
      type: 'button',
      'data-id': g.id,
    }, [
      star,
      iconNode(g),
      el('span', { className: 'name', text: g.name }),
      el('span', { className: 'sub', text: sub }),
    ]);
    b.addEventListener('click', () => launch(g));
    return b;
  }
  function renderDesk() {
    const host = document.getElementById('deskList');
    const hint = document.getElementById('deskHint');
    if (!host) return;
    host.innerHTML = '';
    const ids = deskIds();
    const usingDefault = !hasCustomFavs();
    if (hint) hint.textContent = usingDefault ? '默认推荐 · 点星可换' : ('已收藏 ' + ids.length + ' / ' + FAV_MAX);
    ids.forEach((id) => {
      const g = LIST.find((x) => x.id === id);
      if (!g) return;
      const chip = el('button', { className: 'desk-chip', type: 'button' }, [
        iconNode(g),
        el('em', { text: g.name }),
      ]);
      chip.addEventListener('click', () => launch(g));
      host.appendChild(chip);
    });
  }
  function renderCatalog() {
    if (searchEl) {
      searchEl.placeholder = filterCat === 'links' ? '搜网站名或域名…'
        : filterCat === 'tools' ? '搜工具…'
        : filterCat === 'play' ? '搜游戏…'
        : filterCat === 'toys' ? '搜玩具…'
        : filterCat === 'chill' ? '搜氛围…'
        : '搜索应用、网站或游戏…';
    }

    const items = filtered();
    catalogEl.innerHTML = '';
    if (!items.length) {
      catalogEl.appendChild(el('div', { className: 'empty', text: '没有匹配的条目，换个词或分类试试' }));
      return;
    }
    const paintGroup = (title, desc, list) => {
      if (!list.length) return;
      const sec = el('div', { className: 'sec' }, [
        el('div', {}, [
          el('strong', { text: title }),
          desc ? el('span', { className: 'sec-desc', text: desc }) : '',
        ].filter(Boolean)),
        el('span', { text: String(list.length) }),
      ]);
      const wrap = el('div', { className: 'games' });
      const frag = document.createDocumentFragment();
      for (let i = 0; i < list.length; i++) frag.appendChild(gameButton(list[i]));
      wrap.appendChild(frag);
      catalogEl.appendChild(sec);
      catalogEl.appendChild(wrap);
    };
    if (filterCat !== 'all' || filterQ) {
      const label = filterQ ? ('搜索「' + filterQ.trim() + '」') : (CATS.find(c => c.id === filterCat)?.label || '');
      const desc = (!filterQ && filterCat !== 'all') ? (CAT_DESC[filterCat] || '') : '';
      const linkItems = items.filter(isLinkish);
      const toolItems = items.filter(isToolish);
      const other = items.filter(g => !isToolish(g) && !isLinkish(g));
      if (filterCat === 'tools' || filterCat === 'langteng' || filterCat === 'links') {
        paintGroup(label, desc, items);
      } else if (toolItems.length || linkItems.length) {
        if (toolItems.length) paintGroup('工具', CAT_DESC.tools, toolItems);
        if (linkItems.length) paintGroup('导航', CAT_DESC.links, linkItems);
        if (other.length) paintGroup(filterQ ? '其他结果' : label, desc, other);
      } else paintGroup(label, desc, items);
      return;
    }
    paintGroup('工具', CAT_DESC.tools, LIST.filter(isToolish));
    paintGroup('导航', CAT_DESC.links, LIST.filter(isLinkish));
    paintGroup('玩具', CAT_DESC.toys, LIST.filter(g => g.cat === 'toys'));
    paintGroup('氛围', CAT_DESC.chill, LIST.filter(g => g.cat === 'chill'));
    CATS.filter(c => PLAY_CATS.has(c.id)).forEach(c => {
      paintGroup(c.label, CAT_DESC[c.id] || '', LIST.filter(g => g.cat === c.id));
    });
  }

  function byId(id) { return LIST.find(g => g.id === id); }
  function renderZones() {
    const host = document.getElementById('zones');
    if (!host) return;
    host.innerHTML = '';
    const zones = [
      { cat: 'tools', title: '工具', desc: '换算、便签、计时', tip: '进入', ico: '🧰' },
      { cat: 'langteng', title: '郎腾', desc: '外勤日志筛选', tip: '进入', ico: '📦' },
      { cat: 'links', title: '导航', desc: '常用网站跳转', tip: '进入', ico: '🧭' },
      { cat: 'toys', title: '玩具', desc: '涂鸦、流沙、转盘', tip: '进入', ico: '✨' },
      { cat: 'chill', title: '氛围', desc: '呼吸、声景、星空', tip: '进入', ico: '🌙' },
      { cat: 'play', title: '娱乐', desc: '短局游戏合集', tip: '进入', ico: '🎮' },
    ];
    const counts = catCounts();
    const frag = document.createDocumentFragment();
    zones.forEach(z => {
      const n = counts[z.cat] || 0;
      const b = el('button', { className: 'zone cat-' + z.cat, type: 'button' }, [
        el('span', { className: 'zone-ico', text: z.ico, 'aria-hidden': 'true' }),
        el('strong', { text: z.title }),
        el('span', { text: z.desc }),
        el('em', { text: n + ' 项' }),
      ]);
      b.onclick = () => { setFilterCat(z.cat); };
      frag.appendChild(b);
    });
    host.appendChild(frag);
  }
  function renderFeatured() {
    const host = document.getElementById('featGrid');
    if (!host) return;
    host.innerHTML = '';
  }
  function bindSiteNav() {
    document.querySelectorAll('[data-jump-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        setFilterCat(btn.getAttribute('data-jump-cat'));
      });
    });
  }

  function refreshChrome() {
    document.getElementById('statGames').textContent = String(LIST.length);
    renderZones();
    renderDesk();
    renderFeatured();
    const rec = records();
    document.getElementById('statRecords').textContent = String(rec.length);
    const moodEl = document.getElementById('statBest');
    if (moodEl) moodEl.textContent = dayMood();
    const line = document.getElementById('statLine');
    if (line) line.textContent = LIST.length + ' 个应用 · 本机保存';
    document.getElementById('footerMeta').textContent = new Date().toLocaleDateString('zh-CN') + ' · 静态站点 · ' + LIST.length + ' 个应用 · 本机保存';
    const hallPanel = document.getElementById('hall');
    const hall = document.getElementById('hallList');
    if (hall) hall.innerHTML = '';
    if (!rec.length) {
      if (hallPanel) hallPanel.hidden = true;
    } else {
      if (hallPanel) hallPanel.hidden = false;
      rec.slice(0, 5).forEach((r, i) => {
        const row = el('button', { className: 'hall-row', type: 'button' }, [
          el('em', { text: (i + 1) + '. ' + r.name }),
          el('b', { text: String(r.best) }),
        ]);
        row.addEventListener('click', () => launch(r));
        hall.appendChild(row);
      });
    }
    const recentWrap = document.getElementById('recentWrap');
    const recentList = document.getElementById('recentList');
    const recent = recentIds().map(id => LIST.find(g => g.id === id)).filter(Boolean).slice(0, 4);
    if (recentWrap && !recent.length) recentWrap.hidden = true;
    else if (recentWrap && recentList) {
      recentWrap.hidden = false;
      recentList.innerHTML = '';
      recent.forEach(g => {
        const chip = el('button', { className: 'recent-chip', type: 'button' }, [
          iconNode(g),
          el('em', { text: g.name }),
        ]);
        chip.addEventListener('click', () => launch(g));
        recentList.appendChild(chip);
      });
    }
    catalogEl.querySelectorAll('.game').forEach(btn => {
      const id = btn.dataset.id;
      const sub = btn.querySelector('.sub');
      if (!sub || !id) return;
      const g = LIST.find(x => x.id === id);
      const v = BEST(id);
      btn.classList.toggle('has-best', !!v);
      sub.textContent = v
        ? ((isToolish(g) ? '成绩 ' : '最佳 ') + v)
        : (g ? (isLinkish(g) ? linkHost(g) : (catLabel(g.cat) || g.tag || '')) : '');
    });
  }

  document.getElementById('scrollGames').onclick = () => {
    if (filterCat === 'all') setFilterCat('tools');
    else {
      const el = document.getElementById('gameSec');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  searchEl.addEventListener('input', () => {
    filterQ = searchEl.value;
    renderCatalog();
  });

  renderFilters();
  renderCatalog();
  try { refreshChrome(); } catch (err) { console.warn('refreshChrome', err); }

  // Returning users: land near the catalog, not the essay
  try {
    if (localStorage.getItem('han666-cat')) {
      requestAnimationFrame(() => {
        const el = document.getElementById('gameSec');
        if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    }
  } catch {}

  /* Boot dismisses only after catalog is painted */
  (function dismissBoot() {
    const boot = document.getElementById('boot');
    const page = document.getElementById('pageRoot');
    const finish = () => {
      if (!boot || boot.classList.contains('hide')) return;
      boot.classList.add('hide');
      if (page) page.classList.add('enter');
      setTimeout(() => boot.classList.add('gone'), 360);
    };
    requestAnimationFrame(() => requestAnimationFrame(finish));
    setTimeout(finish, 2500);
  })();

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector('script[data-han-src="' + src + '"]')) { resolve(); return; }
      const sc = document.createElement('script');
      sc.src = src;
      sc.async = true;
      sc.dataset.hanSrc = src;
      sc.onload = () => resolve();
      sc.onerror = () => reject(new Error(src));
      document.head.appendChild(sc);
    });
  }

  function wireExtras() {
    try {
      if (typeof window.HanProInstall === 'function') {
        window.HanProInstall({
          openArena, closeArena, el,
          setCleanup: (fn) => { cleanup = fn; },
          BEST, SETBEST, LIST, CAT_MAP,
        });
        LIST.forEach(g => { if (!g.cat) g.cat = catOf(g.id); });
      }
    } catch (err) { console.warn('HanProInstall', err); }
    try {
      if (typeof window.HanRizhiInstall === 'function') {
        window.HanRizhiInstall({
          openArena, closeArena, el,
          setCleanup: (fn) => { cleanup = fn; },
          LIST, CAT_MAP,
        });
        LIST.forEach(g => { if (!g.cat) g.cat = catOf(g.id); });
      }
    } catch (err) { console.warn('HanRizhiInstall', err); }
    renderFilters();
    renderCatalog();
    try { refreshChrome(); } catch (err) { console.warn('refreshChrome', err); }
  }

  let gamesReady = null;
  function gamesApi() {
    return {
      openArena, closeArena, el,
      setCleanup: (fn) => { cleanup = fn; },
      BEST, SETBEST,
      getFX: () => FX,
      refreshChrome, openHref, arenaBody,
      LIST, CAT_MAP,
    };
  }
  function ensureGames() {
    if (gamesReady) return gamesReady;
    gamesReady = loadScript('js/games.js').then(() => {
      if (typeof window.HanGamesInstall !== 'function') {
        throw new Error('HanGamesInstall missing');
      }
      window.HanGamesInstall(gamesApi());
      const wired = LIST.some((g) => typeof g.run === 'function');
      if (!wired) throw new Error('games runners not attached');
      return loadScript('js/tools.js');
    }).then(() => {
      if (typeof window.HanToolsInstall === 'function') {
        window.HanToolsInstall(gamesApi());
      }
    }).catch((err) => {
      console.warn('ensureGames', err);
      gamesReady = null;
      throw err;
    });
    return gamesReady;
  }

  function bootExtras() {
    ensureGames().then(() => Promise.allSettled([
      loadScript('js/games-pro.js'),
      loadScript('js/rizhi-filter.js'),
      loadScript('js/nailong.js'),
    ])).then(wireExtras);
  }

  const scheduleIdle = window.requestIdleCallback
    ? (fn, ms) => requestIdleCallback(fn, { timeout: ms })
    : (fn) => setTimeout(fn, 0);
  scheduleIdle(bootExtras, 900);
  scheduleIdle(initFX, 1200);
  function bootDeepLink() {
    const id = activeAppId();
    if (!id) return;
    const go = () => {
      const g = LIST.find((x) => x.id === id);
      if (!g) return;
      if (g.href) { openHref(g.href); return; }
      launch(g);
    };
    ensureGames().then(go).catch(() => {
      if (FX && FX.toast) FX.toast('无法打开链接中的应用');
    });
  }
  scheduleIdle(bootDeepLink, 500);
  scheduleIdle(bootOnboard, 1400);
  if ('serviceWorker' in navigator) {
    scheduleIdle(() => {
      navigator.serviceWorker.register('sw.js').catch((err) => console.warn('sw', err));
    }, 2500);
  }

  function initFX() {
  try {
  FX = (() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const layer = document.getElementById('fx');
    const toasts = document.getElementById('toasts');
    let soundOn = localStorage.getItem('han666-sound') !== '0';
    let fxOn = localStorage.getItem('han666-fx') !== '0' && !reduce;
    let audioCtx = null;
    let sparkBudget = 0;
    let lastLaugh = 0;
    const NAI = ['#FFE14A', '#FFD12E', '#FFF7C2', '#FF7B9A', '#5BB85A', '#FFB020', '#fff'];
    const CLICK = ['#b6f000', '#9ad400', '#7dd3fc', '#3d6ef5', '#5eead4', '#e8ff6a'];
    // lazy file audio — keep app.js lean; only .game cards trigger laugh
    const assetBase = (location.href.replace(/[#?].*$/, '').replace(/[^/]+$/, '') || './') + 'nailong-cur/';
    const laughUrls = [assetBase + 'laugh-short.mp3', assetBase + 'laugh-full.mp3'];
    let laughBufShort = null;
    let laughBuf = null;
    let laughLoading = null;
    const finePointer = matchMedia('(pointer: fine)').matches;
    let cursorEl = null;
    let curX = innerWidth / 2, curY = innerHeight / 2;
    let glowX = curX, glowY = curY;
    let glowRaf = 0;

    function ac() {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    }
    function decodeUrl(url) {
      return fetch(url).then(r => {
        if (!r.ok) throw new Error(String(r.status));
        return r.arrayBuffer();
      }).then(buf => ac().decodeAudioData(buf));
    }
    function loadLaugh() {
      if ((laughBufShort || laughBuf) && !laughLoading) return Promise.resolve(laughBufShort || laughBuf);
      if (laughLoading) return laughLoading;
      laughLoading = Promise.allSettled([
        decodeUrl(laughUrls[0]),
        decodeUrl(laughUrls[1])
      ]).then(results => {
        if (results[0].status === 'fulfilled') laughBufShort = results[0].value;
        if (results[1].status === 'fulfilled') laughBuf = results[1].value;
        return laughBufShort || laughBuf;
      }).catch(() => null).finally(() => { laughLoading = null; });
      return laughLoading;
    }
    /* no eager decode — first click loads audio */

    function beep(freq = 520, dur = 0.04, type = 'sine', gain = 0.03) {
      if (!soundOn) return;
      try {
        const ctx = ac();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type; o.frequency.value = freq;
        g.gain.value = gain;
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(); o.stop(ctx.currentTime + dur);
      } catch {}
    }
    /* 奶龙大笑（已剪短）：short≈0.45s 点击用，full≈0.85s 开音效/新纪录 */
    function laugh(rate = 1, gain = 0.55, long = false) {
      if (!soundOn) return;
      const now = performance.now();
      if (now - lastLaugh < 160) return;
      lastLaugh = now;
      try {
        const ctx = ac();
        const playBuf = (buf) => {
          const src = ctx.createBufferSource();
          const g = ctx.createGain();
          src.buffer = buf;
          src.playbackRate.value = rate * (0.96 + Math.random() * 0.08);
          g.gain.value = gain;
          // soft tail fade so it doesn't feel abrupt
          const dur = buf.duration / src.playbackRate.value;
          g.gain.setValueAtTime(gain, ctx.currentTime);
          g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + Math.max(0.05, dur - 0.02));
          src.connect(g); g.connect(ctx.destination);
          src.start();
        };
        const buf = long ? (laughBuf || laughBufShort) : (laughBufShort || laughBuf);
        if (buf) playBuf(buf);
        else {
          synthLaugh(rate, gain);
          loadLaugh()?.then(() => {
            const b = long ? (laughBuf || laughBufShort) : (laughBufShort || laughBuf);
            if (b) playBuf(b);
          });
        }
      } catch { synthLaugh(rate, gain); }
    }
    function synthLaugh(rate = 1, gain = 0.4) {
      if (!soundOn) return;
      try {
        const ctx = ac();
        const notes = [620, 540, 700, 580, 640, 520, 760, 600];
        notes.forEach((f, i) => {
          const t0 = ctx.currentTime + i * 0.07 / rate;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(f * rate, t0);
          o.frequency.exponentialRampToValueAtTime(f * 0.85 * rate, t0 + 0.08);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(gain * 0.35, t0 + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
          o.connect(g); g.connect(ctx.destination);
          o.start(t0); o.stop(t0 + 0.1);
        });
      } catch {}
    }
    function toast(text) {
      if (!toasts) return;
      // keep stack short — avoid covering the arena with PB spam
      while (toasts.childElementCount >= 2) toasts.firstElementChild.remove();
      const t = document.createElement('div');
      t.className = 'toast'; t.textContent = text;
      toasts.appendChild(t);
      setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, 1400);
    }
    function canSpark() {
      if (!fxOn || reduce || document.body.classList.contains('fx-quiet')) return false;
      if (sparkBudget > 64) return false;
      return true;
    }
    function addTemp(el, life) {
      layer.appendChild(el); sparkBudget++;
      setTimeout(() => { el.remove(); sparkBudget = Math.max(0, sparkBudget - 1); }, life);
    }
    function ripple(x, y, strong) {
      if (!canSpark()) return;
      const a = document.createElement('div');
      a.className = 'fx-ring lime';
      a.style.left = x + 'px'; a.style.top = y + 'px';
      a.style.width = a.style.height = (strong ? 36 : 24) + 'px';
      addTemp(a, 620);
      const b = document.createElement('div');
      b.className = 'fx-ring';
      b.style.left = x + 'px'; b.style.top = y + 'px';
      b.style.width = b.style.height = (strong ? 22 : 14) + 'px';
      addTemp(b, 520);
    }
    function burst(x, y, count = 10) {
      if (!canSpark()) return;
      const n = Math.min(count, 14);
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
        const d = 18 + Math.random() * 36;
        const dot = document.createElement('div');
        dot.className = 'fx-dot';
        const c = CLICK[i % CLICK.length];
        dot.style.setProperty('--dot', c);
        dot.style.left = x + 'px';
        dot.style.top = y + 'px';
        dot.style.setProperty('--tx', Math.cos(a) * d + 'px');
        dot.style.setProperty('--ty', Math.sin(a) * d + 'px');
        const sz = 5 + Math.random() * 5;
        dot.style.width = dot.style.height = sz + 'px';
        dot.style.margin = (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px';
        addTemp(dot, 560);
      }
    }
    function confetti(x = innerWidth / 2, y = innerHeight * .3) {
      if (!fxOn || reduce) return;
      for (let i = 0; i < 28; i++) {
        const c = document.createElement('div');
        c.className = 'fx-confetti';
        c.style.left = x + 'px'; c.style.top = y + 'px';
        c.style.background = NAI[i % NAI.length];
        c.style.borderRadius = i % 3 === 0 ? '50%' : '3px';
        c.style.setProperty('--tx', (Math.random() * 280 - 140) + 'px');
        c.style.setProperty('--ty', (50 + Math.random() * 220) + 'px');
        c.style.setProperty('--rot', (Math.random() * 480 - 240) + 'deg');
        layer.appendChild(c);
        setTimeout(() => c.remove(), 1100);
      }
    }
    function highscore(id, n) {
      const g = LIST.find(x => x.id === id);
      toast((g ? g.ico + ' ' + g.name : id) + ' · 新纪录 ' + n);
      confetti();
    }
    function syncToggles() {
      document.getElementById('btnSound').classList.toggle('on', soundOn);
      document.getElementById('btnFx').classList.toggle('on', fxOn);
    }
    function click(e) {
      if (document.body.classList.contains('fx-quiet')) return;
      const card = e.target.closest?.('.game');
      const interactive = !!e.target.closest?.('button,.game,.hall-row,.recent-chip,.filters button,.icon-btn,.zone');
      ripple(e.clientX, e.clientY, interactive);
      burst(e.clientX, e.clientY, interactive ? 12 : 7);
      // 只有点游戏卡片才播奶龙大笑
      if (card) laugh(1, 0.58, true);
    }

    function glowVisible() {
      return fxOn && finePointer && !reduce && !document.body.classList.contains('fx-quiet');
    }
    function ensureCursor() {
      if (cursorEl || !layer || !finePointer) return;
      cursorEl = document.createElement('div');
      cursorEl.className = 'fx-cursor';
      cursorEl.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cursorEl);
    }
    function paintGlow() {
      glowRaf = 0;
      if (!cursorEl) return;
      glowX += (curX - glowX) * 0.18;
      glowY += (curY - glowY) * 0.18;
      cursorEl.style.transform = 'translate3d(' + glowX + 'px,' + glowY + 'px,0)';
      if (glowVisible() && (Math.abs(curX - glowX) > 0.2 || Math.abs(curY - glowY) > 0.2)) {
        glowRaf = requestAnimationFrame(paintGlow);
      }
    }
    function onPointerMove(e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      curX = e.clientX; curY = e.clientY;
      ensureCursor();
      if (!cursorEl) return;
      const on = glowVisible();
      cursorEl.classList.toggle('on', on);
      if (!on) return;
      if (!glowRaf) glowRaf = requestAnimationFrame(paintGlow);
    }
    function onPointerOver(e) {
      if (!cursorEl) return;
      const hot = !!e.target.closest?.('button,.game,.hall-row,.recent-chip,.filters button,.icon-btn,.zone,a');
      cursorEl.classList.toggle('hot', hot);
    }

    document.addEventListener('pointerdown', click, { passive: true });
    if (finePointer) {
      document.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerover', onPointerOver, { passive: true });
    }

    document.getElementById('btnSound').onclick = () => {
      soundOn = !soundOn;
      localStorage.setItem('han666-sound', soundOn ? '1' : '0');
      syncToggles();
      toast(soundOn ? '奶龙大笑 · 开' : '音效关');
    };
    document.getElementById('btnFx').onclick = () => {
      fxOn = !fxOn;
      localStorage.setItem('han666-fx', fxOn ? '1' : '0');
      syncToggles();
      toast(fxOn ? '光效开' : '光效关');
      if (cursorEl) cursorEl.classList.toggle('on', glowVisible());
      if (fxOn) {
        const r = document.getElementById('btnFx').getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, 12);
      }
    };
    /* skip ready toast — less noise on every visit */

    syncToggles();
    return { toast, confetti, highscore, burst, beep, laugh };
  })();
  } catch (err) {
    console.warn('FX init failed', err);
  }
  } // initFX

})();
