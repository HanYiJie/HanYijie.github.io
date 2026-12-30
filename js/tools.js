/* han666 tools — polished keepers; overrides games.js runners */
(function () {
  function install(api) {
    if (!api || !api.LIST) return;
    const {
      openArena,
      el,
      setCleanup,
      getFX,
      arenaBody,
    } = api;
    const bag = {
      set cleanup(fn) { setCleanup(fn); },
      get cleanup() { return null; },
    };

    function toast(msg) {
      const fx = typeof getFX === 'function' ? getFX() : null;
      if (fx && typeof fx.toast === 'function') fx.toast(msg);
    }

    function copyText(t) {
      const s = String(t ?? '');
      const done = () => toast('已复制');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(s).then(done).catch(() => fallback());
      } else fallback();
      function fallback() {
        try {
          const ta = document.createElement('textarea');
          ta.value = s;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
          done();
        } catch {}
      }
    }

    function shell(title, tip) {
      openArena(title, tip);
      const shellEl = document.querySelector('.arena-shell');
      if (shellEl) {
        shellEl.classList.remove('is-play');
        shellEl.classList.add('is-tool');
      }
      const box = el('div', { className: 'tool' });
      arenaBody.appendChild(box);
      return box;
    }

    function field(label, control) {
      const wrap = el('label', { className: 'tool-field' });
      if (label) wrap.appendChild(el('span', { className: 'tool-label', text: label }));
      wrap.appendChild(control);
      return wrap;
    }

    function row(...kids) {
      const r = el('div', { className: 'tool-row' });
      kids.forEach((k) => r.appendChild(k));
      return r;
    }

    function chips(items, onPick, multi) {
      const box = el('div', { className: 'tool-chips' });
      const state = {};
      items.forEach(([key, lab, on]) => {
        state[key] = !!on;
        const b = el('button', {
          className: 'tool-chip' + (state[key] ? ' on' : ''),
          type: 'button',
          text: lab,
        });
        b.onclick = () => {
          if (multi) {
            state[key] = !state[key];
            b.classList.toggle('on', state[key]);
          } else {
            Object.keys(state).forEach((k) => { state[k] = false; });
            [...box.children].forEach((c) => c.classList.remove('on'));
            state[key] = true;
            b.classList.add('on');
          }
          onPick(key, state);
        };
        box.appendChild(b);
      });
      return { el: box, state };
    }

    function outBox(extraClass) {
      return el('div', { className: 'tool-out' + (extraClass ? ' ' + extraClass : '') });
    }

    function btn(text, opts) {
      const b = el('button', {
        className: 'gbtn' + (opts && opts.primary ? ' sp' : ''),
        type: 'button',
        text,
      });
      if (opts && opts.onClick) b.onclick = opts.onClick;
      return b;
    }

    function ta(placeholder, value) {
      const t = el('textarea', { className: 'tool-ta', placeholder: placeholder || '' });
      if (value != null) t.value = value;
      return t;
    }

    function inp(attrs) {
      return el('input', Object.assign({ className: 'tool-input' }, attrs || {}));
    }

    function sel(options) {
      return el('select', { className: 'tool-input' }, options.map(([v, t]) => el('option', { value: v, text: t })));
    }

    /* ——— keepers ——— */

    function playCalc() {
      const box = shell('计算器', '点按运算');
      const out = outBox('big');
      out.textContent = '0';
      let cur = '0', fresh = true;
      const set = (v) => { cur = v; out.textContent = v; };
      const keys = ['7','8','9','/','4','5','6','*','1','2','3','-','0','.','=','+','C','←'];
      const grid = el('div', { className: 'tool-keypad' });
      keys.forEach((k) => {
        const b = btn(k, {
          primary: k === '=',
          onClick: () => {
            if (k === 'C') { set('0'); fresh = true; return; }
            if (k === '←') { set(cur.length > 1 ? cur.slice(0, -1) : '0'); return; }
            if (k === '=') {
              try {
                if (!/^[\d.+\-*/ ()]+$/.test(cur)) throw 0;
                const v = Function('"use strict";return (' + cur + ')')();
                set(String(Math.round(v * 1e10) / 1e10));
                fresh = true;
              } catch { set('Error'); fresh = true; }
              return;
            }
            if ('+-*/'.includes(k)) { set(cur + k); fresh = false; return; }
            if (fresh || cur === '0' || cur === 'Error') { set(k === '.' ? '0.' : k); fresh = false; }
            else set(cur + k);
          },
        });
        if ('+-*/'.includes(k) || k === 'C' || k === '←') b.classList.add('muted');
        grid.appendChild(b);
      });
      box.append(out, grid);
    }

    function playTimer() {
      const box = shell('倒计时', '到点震动提醒（若支持）');
      let left = 5 * 60, timer = null, running = false;
      const out = outBox('big');
      const fmt = (n) => String(n).padStart(2, '0');
      const paint = () => { out.textContent = fmt((left / 60) | 0) + ':' + fmt(left % 60); };
      paint();
      const stop = () => { clearInterval(timer); timer = null; running = false; };
      const presets = el('div', { className: 'tool-chips' });
      [['1 分', 60], ['5 分', 300], ['10 分', 600], ['25 分', 1500]].forEach(([lab, sec]) => {
        const b = el('button', { className: 'tool-chip', type: 'button', text: lab });
        b.onclick = () => { stop(); left = sec; paint(); go.textContent = '开始'; };
        presets.appendChild(b);
      });
      const go = btn('开始', {
        primary: true,
        onClick: () => {
          if (running) { stop(); go.textContent = '开始'; return; }
          running = true; go.textContent = '暂停';
          timer = setInterval(() => {
            left--; paint();
            if (left <= 0) {
              stop(); go.textContent = '开始'; left = 0; paint();
              try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch {}
              toast('时间到');
            }
          }, 1000);
        },
      });
      const reset = btn('复位', {
        onClick: () => { stop(); left = 5 * 60; paint(); go.textContent = '开始'; },
      });
      box.append(out, presets, row(go, reset));
      bag.cleanup = () => stop();
    }

    function playPassgen() {
      const box = shell('密码生成', '只在本机生成，不会上传');
      const len = inp({ type: 'number', value: '16', min: '6', max: '64' });
      const out = outBox('mono selectable');
      const opts = { lower: true, upper: true, num: true, sym: false };
      const chipBox = el('div', { className: 'tool-chips' });
      [['lower', 'a–z'], ['upper', 'A–Z'], ['num', '0–9'], ['sym', '符号']].forEach(([k, lab]) => {
        const b = el('button', { className: 'tool-chip' + (opts[k] ? ' on' : ''), type: 'button', text: lab });
        b.onclick = () => { opts[k] = !opts[k]; b.classList.toggle('on', opts[k]); };
        chipBox.appendChild(b);
      });
      const gen = () => {
        const pools = {
          lower: 'abcdefghijklmnopqrstuvwxyz',
          upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
          num: '0123456789',
          sym: '!@#$%^&*-_=+',
        };
        let alphabet = Object.keys(opts).filter((k) => opts[k]).map((k) => pools[k]).join('');
        if (!alphabet) alphabet = pools.lower;
        const n = Math.max(6, Math.min(64, +len.value || 16));
        const arr = new Uint32Array(n);
        crypto.getRandomValues(arr);
        out.textContent = Array.from(arr, (x) => alphabet[x % alphabet.length]).join('');
      };
      box.append(
        field('长度', len),
        chipBox,
        row(
          btn('生成', { primary: true, onClick: gen }),
          btn('复制', { onClick: () => copyText(out.textContent) }),
        ),
        out,
      );
      gen();
    }

    function playColorpick() {
      const box = shell('取色器', '点色块或结果可复制 HEX');
      const input = inp({ type: 'color', value: '#7dd3fc' });
      input.classList.add('tool-color');
      const sw = el('div', { className: 'tool-swatch' });
      const out = outBox('mono selectable');
      const paint = () => {
        const hex = input.value.toUpperCase();
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        sw.style.background = hex;
        out.textContent = hex + '\nrgb(' + r + ', ' + g + ', ' + b + ')';
      };
      input.oninput = paint;
      const copy = () => copyText(input.value.toUpperCase());
      sw.onclick = copy;
      out.onclick = copy;
      box.append(row(input, sw), out);
      paint();
    }

    function playUnits() {
      const box = shell('单位换算', '长度 / 重量 / 温度');
      const kind = sel([['len', '长度（米）'], ['mass', '重量（千克）'], ['temp', '温度（摄氏）']]);
      const val = inp({ type: 'number', value: '1' });
      const out = outBox('mono');
      const calc = () => {
        const v = +val.value;
        if (kind.value === 'len') {
          out.textContent = [
            v + ' m',
            (v * 100).toFixed(2) + ' cm',
            (v * 1000).toFixed(2) + ' mm',
            (v * 3.28084).toFixed(3) + ' ft',
            (v * 39.3701).toFixed(2) + ' in',
            (v / 1000).toFixed(4) + ' km',
          ].join('\n');
        } else if (kind.value === 'mass') {
          out.textContent = [
            v + ' kg',
            (v * 1000).toFixed(1) + ' g',
            (v * 2.20462).toFixed(3) + ' lb',
            (v * 35.274).toFixed(2) + ' oz',
          ].join('\n');
        } else {
          out.textContent = [
            v + ' °C',
            ((v * 9) / 5 + 32).toFixed(2) + ' °F',
            (v + 273.15).toFixed(2) + ' K',
          ].join('\n');
        }
      };
      kind.onchange = calc;
      val.oninput = calc;
      box.append(field('类型', kind), field('数值', val), out);
      calc();
    }

    function playB64() {
      const box = shell('Base64', '编码 / 解码文本');
      const t = ta('输入文本…');
      const out = outBox('mono selectable');
      box.append(
        t,
        row(
          btn('编码', {
            primary: true,
            onClick: () => {
              try { out.textContent = btoa(unescape(encodeURIComponent(t.value))); }
              catch { out.textContent = '编码失败'; }
            },
          }),
          btn('解码', {
            onClick: () => {
              try { out.textContent = decodeURIComponent(escape(atob(t.value.trim()))); }
              catch { out.textContent = '解码失败'; }
            },
          }),
          btn('复制', { onClick: () => copyText(out.textContent) }),
        ),
        out,
      );
    }

    function playJsonfmt() {
      const box = shell('JSON 格式化', '美化或压缩');
      const t = ta('{"hello":"han666"}');
      const out = outBox('mono selectable');
      box.append(
        t,
        row(
          btn('美化', {
            primary: true,
            onClick: () => {
              try { out.textContent = JSON.stringify(JSON.parse(t.value), null, 2); }
              catch (e) { out.textContent = String(e.message || e); }
            },
          }),
          btn('压缩', {
            onClick: () => {
              try { out.textContent = JSON.stringify(JSON.parse(t.value)); }
              catch (e) { out.textContent = String(e.message || e); }
            },
          }),
          btn('复制', { onClick: () => copyText(out.textContent) }),
        ),
        out,
      );
    }

    function playNotes() {
      const key = 'han666-notes';
      const box = shell('便签', '自动保存在本机');
      const t = ta('写点什么…');
      try { t.value = localStorage.getItem(key) || ''; } catch {}
      const save = () => { try { localStorage.setItem(key, t.value); } catch {} };
      t.addEventListener('input', save);
      const status = el('div', { className: 'tool-meta', text: '输入即保存' });
      box.append(
        t,
        row(
          btn('清空', { onClick: () => { t.value = ''; save(); } }),
          btn('复制', { onClick: () => copyText(t.value) }),
        ),
        status,
      );
      bag.cleanup = () => save();
    }

    function playTodo() {
      const key = 'han666-todo';
      const box = shell('待办', '勾掉会留在本机');
      let items = [];
      try { items = JSON.parse(localStorage.getItem(key) || '[]'); } catch { items = []; }
      const list = el('div', { className: 'tool-todo' });
      const persist = () => localStorage.setItem(key, JSON.stringify(items));
      const draw = () => {
        list.innerHTML = '';
        if (!items.length) {
          list.appendChild(el('div', { className: 'tool-meta', text: '还没有待办' }));
          return;
        }
        items.forEach((it, idx) => {
          const rowEl = el('button', {
            className: 'tool-todo-item' + (it.done ? ' done' : ''),
            type: 'button',
            text: (it.done ? '✓  ' : '○  ') + it.t,
          });
          rowEl.onclick = () => { items[idx].done = !items[idx].done; persist(); draw(); };
          list.appendChild(rowEl);
        });
      };
      const text = inp({ type: 'text', placeholder: '新待办…' });
      const add = btn('添加', {
        primary: true,
        onClick: () => {
          const v = text.value.trim();
          if (!v) return;
          items.unshift({ t: v, done: false });
          text.value = '';
          persist();
          draw();
        },
      });
      text.addEventListener('keydown', (e) => { if (e.key === 'Enter') add.onclick(); });
      box.append(
        row(text, add),
        list,
        btn('清除已完成', {
          onClick: () => { items = items.filter((x) => !x.done); persist(); draw(); },
        }),
      );
      draw();
    }

    function playUuid() {
      const box = shell('随机 ID', 'UUID / 短码');
      const out = outBox('mono selectable');
      const uuid = () => (crypto.randomUUID
        ? crypto.randomUUID()
        : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
          const r = Math.random() * 16 | 0;
          return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
        }));
      const short = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
      const paint = (t) => { out.textContent = t; };
      box.append(
        row(
          btn('UUID', { primary: true, onClick: () => paint(uuid()) }),
          btn('短码', { onClick: () => paint(short()) }),
          btn('复制', { onClick: () => copyText(out.textContent) }),
        ),
        out,
      );
      paint(uuid());
    }

    function playStamp() {
      const box = shell('时间戳', 'Unix 秒 / 毫秒互转');
      const now = outBox('mono');
      const input = inp({ type: 'text', placeholder: '时间戳或日期字符串' });
      const out = outBox('mono selectable');
      const paintNow = () => {
        const d = Date.now();
        now.textContent = '现在\n' + d + ' ms\n' + Math.floor(d / 1000) + ' s\n' + new Date(d).toLocaleString('zh-CN');
      };
      paintNow();
      const t = setInterval(paintNow, 1000);
      const go = () => {
        const v = input.value.trim();
        if (!v) return;
        if (/^\d+$/.test(v)) {
          let n = +v;
          if (v.length <= 10) n *= 1000;
          out.textContent = new Date(n).toLocaleString('zh-CN') + '\nISO ' + new Date(n).toISOString();
        } else {
          const d = new Date(v);
          if (isNaN(+d)) { out.textContent = '无法解析'; return; }
          out.textContent = d.getTime() + ' ms\n' + Math.floor(d.getTime() / 1000) + ' s';
        }
      };
      box.append(
        now,
        field('输入', input),
        row(
          btn('转换', { primary: true, onClick: go }),
          btn('填入现在', { onClick: () => { input.value = String(Date.now()); go(); } }),
          btn('复制结果', { onClick: () => copyText(out.textContent) }),
        ),
        out,
      );
      bag.cleanup = () => clearInterval(t);
    }

    function playWordcount() {
      const box = shell('字数统计', '中英混合也行');
      const t = ta('粘贴文本…');
      const out = outBox();
      const calc = () => {
        const s = t.value;
        const chars = s.length;
        const noSpace = s.replace(/\s/g, '').length;
        const words = (s.trim().match(/[A-Za-z0-9_]+|[\u4e00-\u9fff]/g) || []).length;
        const lines = s ? s.split(/\n/).length : 0;
        out.innerHTML = '';
        [
          ['字符', chars],
          ['不含空白', noSpace],
          ['词 / 字约', words],
          ['行', lines],
        ].forEach(([lab, n]) => {
          const cell = el('div', { className: 'tool-stat' });
          cell.append(
            el('strong', { text: String(n) }),
            el('span', { text: lab }),
          );
          out.appendChild(cell);
        });
        out.classList.add('tool-stats');
      };
      t.oninput = calc;
      box.append(t, out);
      calc();
    }

    function playMarkdown() {
      const box = shell('Markdown', '极简预览（标题 / 粗体 / 代码）');
      const t = ta('# 标题\n**粗体** 与 `code`');
      t.value = '# han666\n\n这是 **本机** 预览。\n\n- 条目一\n- 条目二\n\n`code`';
      const out = el('div', { className: 'tool-md' });
      const render = () => {
        let s = t.value
          .replace(/&/g, '&amp;').replace(/</g, '&lt;')
          .replace(/^### (.*)$/gm, '<h3>$1</h3>')
          .replace(/^## (.*)$/gm, '<h2>$1</h2>')
          .replace(/^# (.*)$/gm, '<h1>$1</h1>')
          .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
          .replace(/`([^`]+)`/g, '<code>$1</code>')
          .replace(/^- (.*)$/gm, '<li>$1</li>')
          .replace(/\n/g, '<br>');
        out.innerHTML = s;
      };
      t.oninput = render;
      box.append(t, out);
      render();
    }

    function playRegex() {
      const box = shell('正则测试', '本机匹配，不上传');
      const pat = inp({ type: 'text', value: 'han\\d+' });
      const flags = inp({ type: 'text', value: 'gi' });
      const t = ta('');
      t.value = 'han666 and HAN777';
      const out = outBox('mono');
      const run = () => {
        try {
          const re = new RegExp(pat.value, flags.value);
          const m = t.value.match(re);
          out.textContent = m ? ('匹配 ' + m.length + ' 处\n' + m.join('\n')) : '无匹配';
        } catch (e) {
          out.textContent = String(e.message || e);
        }
      };
      [pat, flags, t].forEach((n) => n.addEventListener('input', run));
      box.append(field('模式', pat), field('标志', flags), t, out);
      run();
    }

    function playWorldtime() {
      const box = shell('世界时钟', '常用城市（固定偏移）');
      const list = el('div', { className: 'tool-tz' });
      const zones = [
        ['北京', 8], ['东京', 9], ['德里', 5.5], ['莫斯科', 3],
        ['柏林', 1], ['伦敦', 0], ['纽约', -5], ['洛杉矶', -8],
      ];
      const paint = () => {
        const now = Date.now();
        list.innerHTML = '';
        zones.forEach(([name, off]) => {
          const d = new Date(now + off * 3600 * 1000 + new Date().getTimezoneOffset() * 60000);
          const rowEl = el('div', { className: 'tool-tz-row' });
          rowEl.append(
            el('span', { className: 'tool-tz-name', text: name }),
            el('span', { className: 'tool-tz-time', text: d.toISOString().slice(11, 19) }),
          );
          list.appendChild(rowEl);
        });
      };
      paint();
      const t = setInterval(paint, 1000);
      box.append(list);
      bag.cleanup = () => clearInterval(t);
    }

    function playMorse() {
      const box = shell('摩斯电码', '字母数字互转');
      const map = { A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..','0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.' };
      const inv = Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]));
      const t = ta('HELLO 或 .... . .-.. .-.. ---');
      const out = outBox('mono selectable');
      box.append(
        t,
        row(
          btn('→ 电码', {
            primary: true,
            onClick: () => {
              out.textContent = t.value.toUpperCase().split('').map((ch) => (ch === ' ' ? '/' : (map[ch] || ch))).join(' ');
            },
          }),
          btn('→ 文本', {
            onClick: () => {
              out.textContent = t.value.trim().split(/\s+/).map((tok) => (tok === '/' ? ' ' : (inv[tok] || '?'))).join('');
            },
          }),
          btn('复制', { onClick: () => copyText(out.textContent) }),
        ),
        out,
      );
    }

    function playFocus() {
      const box = shell('专注钟', '25 分钟一轮');
      let left = 25 * 60, timer = null;
      const out = outBox('big');
      const fmt = (n) => String(n).padStart(2, '0');
      const paint = () => { out.textContent = fmt((left / 60) | 0) + ':' + fmt(left % 60); };
      paint();
      const stop = () => { clearInterval(timer); timer = null; };
      const start = btn('开始专注', {
        primary: true,
        onClick: () => {
          if (timer) { stop(); start.textContent = '开始专注'; return; }
          start.textContent = '暂停';
          timer = setInterval(() => {
            left--; paint();
            if (left <= 0) {
              stop();
              start.textContent = '开始专注';
              try { navigator.vibrate && navigator.vibrate([80, 40, 80]); } catch {}
              toast('专注结束');
            }
          }, 1000);
        },
      });
      box.append(
        out,
        row(
          start,
          btn('复位', {
            onClick: () => { stop(); left = 25 * 60; paint(); start.textContent = '开始专注'; },
          }),
        ),
      );
      bag.cleanup = () => stop();
    }

    function playBmi() {
      const box = shell('BMI', '身高体重指数');
      const h = inp({ type: 'number', value: '170' });
      const w = inp({ type: 'number', value: '60' });
      const out = outBox();
      const go = () => {
        const m = (+h.value) / 100, kg = +w.value;
        if (!m || !kg) return;
        const bmi = kg / (m * m);
        let tip = '偏瘦';
        if (bmi >= 18.5) tip = '正常';
        if (bmi >= 24) tip = '偏高';
        if (bmi >= 28) tip = '较高';
        out.textContent = 'BMI ' + bmi.toFixed(1) + '\n参考：' + tip;
      };
      h.oninput = w.oninput = go;
      box.append(field('身高 cm', h), field('体重 kg', w), out);
      go();
    }

    function playRmbupper() {
      const box = shell('金额大写', '人民币大写');
      const input = inp({ type: 'number', value: '1234.56', step: '0.01' });
      const out = outBox('selectable');
      const digits = '零壹贰叁肆伍陆柒捌玖';
      const go = () => {
        let n = Math.round((+input.value || 0) * 100);
        if (n > 1e12) { out.textContent = '太大了'; return; }
        const frac = n % 100;
        n = (n / 100) | 0;
        const units = ['元', '万', '亿'];
        const secs = [];
        let i = 0;
        while (n > 0 && i < 3) { secs.push(n % 10000); n = (n / 10000) | 0; i++; }
        const four = (x) => {
          const u = ['', '拾', '佰', '仟'];
          let s = '', z = false;
          for (let k = 0; k < 4; k++) {
            const d = x % 10;
            x = (x / 10) | 0;
            if (!d) { z = !!s; continue; }
            if (z) s = '零' + s;
            s = digits[d] + u[k] + s;
            z = false;
          }
          return s || '';
        };
        let s = '';
        secs.forEach((v, idx) => {
          if (!v && !s) return;
          const p = four(v);
          if (p) s = p + units[idx] + s;
          else if (s && !s.startsWith('零')) s = '零' + s;
        });
        if (!s) s = '零元';
        else if (!s.includes('元')) s += '元';
        const j = (frac / 10) | 0, f = frac % 10;
        if (!frac) s += '整';
        else {
          if (j) s += digits[j] + '角';
          else s += '零';
          if (f) s += digits[f] + '分';
        }
        out.textContent = s;
      };
      input.oninput = go;
      box.append(field('金额', input), out, btn('复制', { onClick: () => copyText(out.textContent) }));
      go();
    }

    function playUrlcodec() {
      const box = shell('URL 编解码', 'encodeURIComponent');
      const t = ta('');
      t.value = '你好 han666';
      const out = outBox('mono selectable');
      box.append(
        t,
        row(
          btn('编码', {
            primary: true,
            onClick: () => { out.textContent = encodeURIComponent(t.value); },
          }),
          btn('解码', {
            onClick: () => {
              try { out.textContent = decodeURIComponent(t.value.trim()); }
              catch (e) { out.textContent = String(e.message || e); }
            },
          }),
          btn('复制', { onClick: () => copyText(out.textContent) }),
        ),
        out,
      );
    }

    function playRandnum() {
      const box = shell('随机数', '闭区间整数');
      const a = inp({ type: 'number', value: '1' });
      const b = inp({ type: 'number', value: '100' });
      const out = outBox('big');
      out.textContent = '?';
      box.append(
        row(field('最小', a), field('最大', b)),
        btn('抽一个', {
          primary: true,
          onClick: () => {
            const lo = +a.value, hi = +b.value;
            const x = Math.min(lo, hi), y = Math.max(lo, hi);
            out.textContent = String((Math.random() * (y - x + 1) + x) | 0);
          },
        }),
        out,
      );
    }

    function playDaysbetween() {
      const box = shell('日期间隔', '两个日期差几天');
      const a = inp({ type: 'date' });
      const b = inp({ type: 'date' });
      const t = new Date();
      a.value = b.value = t.toISOString().slice(0, 10);
      const out = outBox('big');
      const go = () => {
        const d1 = new Date(a.value), d2 = new Date(b.value);
        if (isNaN(+d1) || isNaN(+d2)) return;
        out.textContent = Math.round((d2 - d1) / 86400000) + ' 天';
      };
      a.onchange = b.onchange = go;
      box.append(row(field('起', a), field('止', b)), out);
      go();
    }

    function playBinhex() {
      const box = shell('进制转换', '十 / 二 / 十六');
      const input = inp({ type: 'text', value: '255' });
      const out = outBox('mono selectable');
      const go = () => {
        const n = parseInt(input.value.trim(), 10);
        if (Number.isNaN(n)) { out.textContent = '无效'; return; }
        out.textContent = '十进制 ' + n + '\n二进制 ' + n.toString(2) + '\n十六进制 ' + n.toString(16).toUpperCase();
      };
      input.oninput = go;
      box.append(field('十进制整数', input), out, btn('复制', { onClick: () => copyText(out.textContent) }));
      go();
    }

    function playLinetools() {
      const box = shell('行处理', '排序 / 去重 / 反转');
      const t = ta('');
      t.value = 'b\na\nc\na';
      const out = outBox('mono selectable');
      const lines = () => t.value.split(/\n/);
      const apply = (fn) => { out.textContent = fn(lines()).join('\n'); };
      const chipBox = el('div', { className: 'tool-chips' });
      [
        ['排序', () => apply((xs) => xs.slice().sort((a, b) => a.localeCompare(b, 'zh')))],
        ['去重', () => apply((xs) => [...new Set(xs)])],
        ['反转', () => apply((xs) => xs.slice().reverse())],
        ['去空行', () => apply((xs) => xs.filter((s) => s.trim()))],
      ].forEach(([lab, fn]) => {
        const b = el('button', { className: 'tool-chip', type: 'button', text: lab });
        b.onclick = fn;
        chipBox.appendChild(b);
      });
      box.append(t, chipBox, out, btn('复制结果', { onClick: () => copyText(out.textContent) }));
    }

    function playDifftext() {
      const box = shell('两段对比', '按行找不同');
      const a = ta('');
      const b = ta('');
      a.value = '一\n二\n三';
      b.value = '一\n二改\n三';
      const out = outBox('mono');
      const go = () => {
        const A = a.value.split(/\n/), B = b.value.split(/\n/);
        const n = Math.max(A.length, B.length);
        const rows = [];
        for (let i = 0; i < n; i++) {
          if ((A[i] || '') === (B[i] || '')) continue;
          rows.push('L' + (i + 1) + '\n− ' + (A[i] || '') + '\n+ ' + (B[i] || ''));
        }
        out.textContent = rows.length ? rows.join('\n\n') : '完全相同';
      };
      a.oninput = b.oninput = go;
      box.append(field('文本 A', a), field('文本 B', b), out);
      go();
    }

    function playColorcontrast2() {
      const box = shell('对比度', 'WCAG 粗算');
      const a = inp({ type: 'color', value: '#000000' });
      const b = inp({ type: 'color', value: '#d6ff4b' });
      a.classList.add('tool-color');
      b.classList.add('tool-color');
      const preview = el('div', { className: 'tool-contrast' });
      preview.textContent = 'Aa 正文示例';
      const out = outBox();
      const lum = (hex) => {
        const n = parseInt(hex.slice(1), 16);
        const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, bl = (n & 255) / 255;
        const f = (v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bl);
      };
      const go = () => {
        preview.style.background = a.value;
        preview.style.color = b.value;
        const L1 = lum(a.value), L2 = lum(b.value);
        const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        out.textContent = '对比度 ' + ratio.toFixed(2) + ':1\nAA 正文 ≥ 4.5，大字 ≥ 3';
      };
      a.oninput = b.oninput = go;
      box.append(row(field('背景', a), field('文字', b)), preview, out);
      go();
    }

    function playJwtlook() {
      const box = shell('JWT 查看', '仅本地拆开，不校验签名');
      const t = ta('header.payload.signature');
      const out = outBox('mono selectable');
      const b64 = (s) => {
        try {
          const pad = s + '==='.slice((s.length + 3) % 4);
          return decodeURIComponent(escape(atob(pad.replace(/-/g, '+').replace(/_/g, '/'))));
        } catch {
          return null;
        }
      };
      const go = () => {
        const parts = t.value.trim().split('.');
        if (parts.length < 2) { out.textContent = '需要至少两段'; return; }
        const head = b64(parts[0]);
        const body = b64(parts[1]);
        if (!head || !body) { out.textContent = 'Base64 解析失败'; return; }
        try {
          out.textContent =
            'Header\n' + JSON.stringify(JSON.parse(head), null, 2) +
            '\n\nPayload\n' + JSON.stringify(JSON.parse(body), null, 2);
        } catch {
          out.textContent = 'Header\n' + head + '\n\nPayload\n' + body;
        }
      };
      t.oninput = go;
      box.append(t, btn('解析', { primary: true, onClick: go }), out);
    }

    function playFocuskit() {
      const box = shell('专注套件', '番茄 + 白噪音 + 本机计时');
      const key = 'han666-focuskit';
      let left = 25 * 60, timer = null, noiseOn = false, ctxA = null, node = null;
      try {
        const saved = JSON.parse(localStorage.getItem(key) || '{}');
        if (saved.mins) left = Math.max(1, +saved.mins) * 60;
      } catch {}
      const out = outBox('big');
      const meta = el('div', { className: 'tool-meta', text: '完成一轮会震动提醒（若支持）' });
      const fmt = (n) => String(n).padStart(2, '0');
      const paint = () => { out.textContent = fmt((left / 60) | 0) + ':' + fmt(left % 60); };
      const stopNoise = () => {
        try { node && node.stop(); } catch {}
        try { ctxA && ctxA.close(); } catch {}
        node = null; ctxA = null; noiseOn = false;
        if (noiseBtn) noiseBtn.textContent = '白噪音';
      };
      const startNoise = () => {
        stopNoise();
        ctxA = new (window.AudioContext || window.webkitAudioContext)();
        const bufferSize = 2 * ctxA.sampleRate;
        const buffer = ctxA.createBuffer(1, bufferSize, ctxA.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        node = ctxA.createBufferSource();
        node.buffer = buffer; node.loop = true;
        const gain = ctxA.createGain(); gain.gain.value = 0.06;
        node.connect(gain); gain.connect(ctxA.destination); node.start();
        noiseOn = true;
        noiseBtn.textContent = '停噪音';
      };
      const stopTimer = () => { clearInterval(timer); timer = null; };
      const startBtn = btn('开始专注', {
        primary: true,
        onClick: () => {
          if (timer) { stopTimer(); startBtn.textContent = '开始专注'; return; }
          startBtn.textContent = '暂停';
          timer = setInterval(() => {
            left--; paint();
            if (left <= 0) {
              stopTimer(); startBtn.textContent = '开始专注'; left = 0; paint();
              try { navigator.vibrate && navigator.vibrate([100, 40, 100]); } catch {}
              toast('专注结束');
            }
          }, 1000);
        },
      });
      const noiseBtn = btn('白噪音', {
        onClick: () => { if (noiseOn) stopNoise(); else startNoise(); },
      });
      const presets = el('div', { className: 'tool-chips' });
      [[15, '15 分'], [25, '25 分'], [45, '45 分'], [5, '短休']].forEach(([mins, lab]) => {
        const b = el('button', { className: 'tool-chip', type: 'button', text: lab });
        b.onclick = () => {
          stopTimer(); startBtn.textContent = '开始专注';
          left = mins * 60; paint();
          try { localStorage.setItem(key, JSON.stringify({ mins })); } catch {}
        };
        presets.appendChild(b);
      });
      const fullBtn = btn('全屏大钟', {
        onClick: () => {
          const on = box.classList.toggle('focus-full');
          fullBtn.textContent = on ? '退出全屏' : '全屏大钟';
        },
      });
      paint();
      box.append(out, presets, row(startBtn, noiseBtn, fullBtn), meta);
      bag.cleanup = () => { stopTimer(); stopNoise(); };
    }

    function playJournal() {
      const storeKey = 'han666-journal';
      let data = {};
      try { data = JSON.parse(localStorage.getItem(storeKey) || '{}'); } catch { data = {}; }
      const today = new Date().toISOString().slice(0, 10);
      const box = shell('今日笔记', '按日期保存在本机');
      const dateInp = inp({ type: 'date', value: today });
      const t = ta('今天想记点什么…');
      const meta = el('div', { className: 'tool-meta', text: '' });
      const persist = () => {
        const d = dateInp.value || today;
        data[d] = t.value;
        if (!t.value.trim()) delete data[d];
        try { localStorage.setItem(storeKey, JSON.stringify(data)); } catch {}
        const n = Object.keys(data).length;
        meta.textContent = n ? ('已存 ' + n + ' 天 · 自动保存') : '输入即保存到本机';
      };
      const load = () => {
        t.value = data[dateInp.value || today] || '';
        persist();
      };
      dateInp.onchange = load;
      t.addEventListener('input', persist);
      const days = Object.keys(data).sort().reverse().slice(0, 7);
      const chips = el('div', { className: 'tool-chips' });
      days.forEach((d) => {
        const b = el('button', { className: 'tool-chip' + (d === today ? ' on' : ''), type: 'button', text: d.slice(5) });
        b.onclick = () => { dateInp.value = d; load(); };
        chips.appendChild(b);
      });
      box.append(
        field('日期', dateInp),
        days.length ? chips : el('div', { className: 'tool-meta', text: '还没有历史日子' }),
        t,
        row(
          btn('清空今天', {
            onClick: () => { t.value = ''; persist(); },
          }),
          btn('复制', { onClick: () => copyText(t.value) }),
          btn('导出全部', {
            onClick: () => {
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
              const a = document.createElement('a');
              a.href = URL.createObjectURL(blob);
              a.download = 'han666-journal.json';
              a.click();
              setTimeout(() => URL.revokeObjectURL(a.href), 1200);
              toast('已导出笔记');
            },
          }),
        ),
        meta,
      );
      load();
      bag.cleanup = () => persist();
    }

    const runners = {
      calc: playCalc,
      timer: playTimer,
      passgen: playPassgen,
      colorpick: playColorpick,
      units: playUnits,
      b64: playB64,
      jsonfmt: playJsonfmt,
      notes: playNotes,
      todo: playTodo,
      uuid: playUuid,
      stamp: playStamp,
      wordcount: playWordcount,
      markdown: playMarkdown,
      regex: playRegex,
      worldtime: playWorldtime,
      morse: playMorse,
      focus: playFocus,
      focuskit: playFocuskit,
      journal: playJournal,
      bmi: playBmi,
      rmbupper: playRmbupper,
      urlcodec: playUrlcodec,
      randnum: playRandnum,
      daysbetween: playDaysbetween,
      binhex: playBinhex,
      linetools: playLinetools,
      difftext: playDifftext,
      colorcontrast2: playColorcontrast2,
      jwtlook: playJwtlook,
    };

    api.LIST.forEach((g) => {
      if (runners[g.id]) g.run = runners[g.id];
    });
  }

  window.HanToolsInstall = install;
})();
