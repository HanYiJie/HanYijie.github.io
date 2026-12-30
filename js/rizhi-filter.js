/* 外勤日志筛选 — 网页版（对齐原 exe） */
(function () {
  const CFG = {
    sheet: '工作表1',
    nameCol: '汇报人',
    filterCol: '是否出外勤（必填）',
    filterVal: '是',
  };

  const tick = () => new Promise((r) => setTimeout(r, 0));

  function loadXlsx(onProgress) {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    const sources = [
      'js/vendor/xlsx.full.min.js',
      'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
    ];
    let i = 0;
    const tryNext = () => new Promise((resolve, reject) => {
      if (i >= sources.length) {
        reject(new Error('表格库加载失败'));
        return;
      }
      const src = sources[i++];
      if (onProgress) onProgress(src.startsWith('http') ? '联网加载表格库…' : '加载本地表格库…');
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => (window.XLSX ? resolve(window.XLSX) : tryNext().then(resolve, reject));
      s.onerror = () => tryNext().then(resolve, reject);
      document.head.appendChild(s);
    });
    return tryNext();
  }

  function sheetNameSafe(name) {
    return String(name || '未命名').replace(/[\\/?*[\]:]/g, '_').slice(0, 31) || '未命名';
  }

  function processWorkbook(XLSX, wb) {
    const names = wb.SheetNames || [];
    const sheet =
      wb.Sheets[CFG.sheet] ||
      wb.Sheets[names.find((n) => String(n).trim() === CFG.sheet)] ||
      wb.Sheets[names[0]];
    if (!sheet) throw new Error('找不到工作表');

    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '', raw: false });
    if (!rows.length) return { book: XLSX.utils.book_new(), count: 0 };

    // strip headers once
    const keyMap = {};
    Object.keys(rows[0]).forEach((k) => { keyMap[k] = String(k).trim(); });
    const needMap = Object.keys(keyMap).some((k) => keyMap[k] !== k);

    const filtered = [];
    const groups = new Map();
    for (let i = 0; i < rows.length; i++) {
      let r = rows[i];
      if (needMap) {
        const o = {};
        for (const k in r) o[keyMap[k] || String(k).trim()] = r[k];
        r = o;
      }
      if (String(r[CFG.filterCol] ?? '').trim() !== CFG.filterVal) continue;
      const person = String(r[CFG.nameCol] ?? '').trim();
      if (!person) continue;
      filtered.push(r);
      const key = sheetNameSafe(person);
      let list = groups.get(key);
      if (!list) { list = []; groups.set(key, list); }
      list.push(r);
    }

    const out = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(out, XLSX.utils.json_to_sheet(filtered), '汇总');

    const used = new Set(['汇总']);
    groups.forEach((list, name) => {
      let sn = name;
      let n = 2;
      while (used.has(sn)) {
        sn = sheetNameSafe(name.slice(0, 28) + '_' + n);
        n++;
      }
      used.add(sn);
      XLSX.utils.book_append_sheet(out, XLSX.utils.json_to_sheet(list), sn);
    });

    return { book: out, count: filtered.length, people: groups.size };
  }

  function install(api) {
    if (!api || !api.LIST) return;
    const { openArena, el, setCleanup, LIST } = api;

    // warm cache in background when catalog installs
    setTimeout(() => { loadXlsx().catch(() => {}); }, 1200);

    function playRizhiFilter() {
      openArena('日志筛选', '筛选外勤=是，按汇报人拆成多个工作表');
      const host = document.getElementById('arenaBody');
      const box = el('div', { className: 'tool rizhi-tool' });
      host.appendChild(box);

      const tip = el('p', {
        className: 'rizhi-tip',
        text: `默认：表「${CFG.sheet}」· 列「${CFG.filterCol}」=「${CFG.filterVal}」· 分组「${CFG.nameCol}」`,
      });

      const file = el('input', { type: 'file', accept: '.xlsx,.xls' });
      file.className = 'rizhi-file-native';
      file.setAttribute('aria-hidden', 'true');
      file.tabIndex = -1;

      const drop = el('button', { className: 'rizhi-drop', type: 'button' });
      const dropIco = el('span', { className: 'rizhi-drop-ico', text: '表', 'aria-hidden': 'true' });
      const dropTitle = el('strong', { className: 'rizhi-drop-title', text: '选择或拖入 Excel' });
      const dropSub = el('span', { className: 'rizhi-drop-sub', text: '支持 .xlsx / .xls' });
      drop.appendChild(dropIco);
      drop.appendChild(el('span', { className: 'rizhi-drop-copy' }, [dropTitle, dropSub]));

      const status = el('div', { className: 'rizhi-status', text: '选好文件后点「开始处理」' });
      const btn = el('button', { className: 'gbtn primary wide', type: 'button', text: '开始处理' });
      box.appendChild(tip);
      box.appendChild(drop);
      box.appendChild(file);
      box.appendChild(btn);
      box.appendChild(status);

      loadXlsx(() => {}).catch(() => {});

      const paintFile = (f) => {
        if (!f) {
          drop.classList.remove('has-file');
          dropTitle.textContent = '选择或拖入 Excel';
          dropSub.textContent = '支持 .xlsx / .xls';
          status.textContent = '选好文件后点「开始处理」';
          return;
        }
        drop.classList.add('has-file');
        dropTitle.textContent = f.name;
        dropSub.textContent = Math.round(f.size / 1024) + ' KB · 可点此更换';
        status.textContent = '已就绪，点「开始处理」导出汇总';
      };

      drop.onclick = () => file.click();
      drop.addEventListener('dragover', (e) => {
        e.preventDefault();
        drop.classList.add('drag');
      });
      drop.addEventListener('dragleave', () => drop.classList.remove('drag'));
      drop.addEventListener('drop', (e) => {
        e.preventDefault();
        drop.classList.remove('drag');
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (!f) return;
        if (!/\.xlsx?$/i.test(f.name)) {
          status.textContent = '请选择 Excel 文件（.xlsx / .xls）';
          return;
        }
        const dt = new DataTransfer();
        dt.items.add(f);
        file.files = dt.files;
        paintFile(f);
      });

      let busy = false;
      const run = async () => {
        if (busy) return;
        const f = file.files && file.files[0];
        if (!f) {
          status.textContent = '请先选择输入文件';
          drop.classList.add('shake');
          setTimeout(() => drop.classList.remove('shake'), 320);
          return;
        }
        busy = true;
        btn.disabled = true;
        drop.disabled = true;
        const t0 = performance.now();
        try {
          status.textContent = '准备表格库…';
          await tick();
          const XLSX = await loadXlsx((msg) => { status.textContent = msg; });

          status.textContent = '读取文件（' + Math.round(f.size / 1024) + ' KB）…';
          await tick();
          const buf = await f.arrayBuffer();

          status.textContent = '筛选并拆表…';
          await tick();
          const { book, count, people } = processWorkbook(XLSX, XLSX.read(buf, { type: 'array' }));

          status.textContent = '生成下载（' + people + ' 人）…';
          await tick();
          const outName = f.name.replace(/\.(xlsx|xls)$/i, '') + '_外勤汇总.xlsx';
          XLSX.writeFile(book, outName);

          const ms = Math.round(performance.now() - t0);
          status.textContent = `完成：${count} 条 / ${people} 人 → ${outName}（${ms} ms）`;
        } catch (err) {
          status.textContent = '处理失败：' + (err && err.message ? err.message : String(err));
        } finally {
          busy = false;
          btn.disabled = false;
          drop.disabled = false;
        }
      };

      btn.onclick = run;
      file.onchange = () => paintFile(file.files[0] || null);
      setCleanup(() => { busy = false; });
    }

    const item = LIST.find((g) => g.id === 'rizhi-filter');
    if (item) {
      item.name = '日志筛选';
      item.tag = '郎腾';
      item.mark = '筛';
      item.run = playRizhiFilter;
      delete item.href;
    } else {
      LIST.unshift({
        id: 'rizhi-filter',
        name: '日志筛选',
        ico: '📦',
        mark: '筛',
        tag: '郎腾',
        cat: 'langteng',
        run: playRizhiFilter,
      });
    }
  }

  window.HanRizhiInstall = install;
})();
