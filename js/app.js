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
    action: ['snake','tetris','flappy','breakout','pong','dodge','invader','runner','doodle','bounce','catch','stack','balloon','aim','shrink'],
    puzzle: ['2048','slide','match3','lights','memory','mines','peg','maze','sudoku','life'],
    board: ['c4','ttt','othello','bj','hilo','rps'],
    reflex: ['simon','piano','whack','color','stroop','react','tap10','clicker','stopclk','math','sort','digits'],
    casual: ['hangman','wordle','type','quiz','slots','guess','dice'],
    tools: ['calc','timer','passgen','colorpick','units','b64','jsonfmt','notes','todo','casefold','uuid','counter','decision','stamp','wordcount','percent','markdown','regex','worldtime','lorem','morse','focus','metronome','coin','bmi','rmbupper','urlcodec','slugify','randnum','randpick','validate','daysbetween','tipcalc','loan','binhex','htmlent','linetools','difftext','strength','uuidbatch','cronish','colorcontrast2','jwtlook','ascii','roman','prime','hashlite','clipboard','weekday','progressbar','invoice','morsebeep'],
    toys: ['draw','sand','bubbles','wheel','confetti','pixels','spark','balls','ripple','matrix','scramble','wrap','pendulum','orbit2','fireworks','flipcard','shake','typewriter','mirror'],
    langteng: ['rizhi-filter'],
    chill: ['breath','lantern','noise','palette','bigclock','starfield','quotes','rain','snow','candle','waves','orbit','fireplace','aquarium'],
    links: ['nav-baidu','nav-google','nav-bing','nav-bili','nav-zhihu','nav-weibo','nav-douyin','nav-xhs','nav-github','nav-gitee','nav-npm','nav-mdn','nav-so','nav-juejin','nav-csdn','nav-runoob','nav-leetcode','nav-cf','nav-wiki','nav-translate','nav-maps','nav-weather','nav-12306','nav-kuaidi','nav-taobao','nav-jd','nav-pdd','nav-ymusic','nav-ytb','nav-x','nav-reddit','nav-ph','nav-chatgpt','nav-claude','nav-grok','nav-gemini','nav-notion','nav-figma','nav-canva','nav-iconfont','nav-unsplash','nav-pexels','nav-coolors','nav-regex101','nav-jsoncn','nav-caniuse','nav-bundle','nav-archive','nav-wayback','nav-speed','nav-ip','nav-timeis','nav-wolfram','nav-oeis','nav-arxiv','nav-v2ex','nav-sspai','nav-36kr','nav-hackernews','nav-product','nav-dribbble','nav-behance','nav-codepen','nav-jsfiddle','nav-replit','nav-stackoverflow','nav-gitlab','nav-docker','nav-kaggle','nav-huggingface','nav-papers','nav-zhihu-daily'],
  };
  const CAT_DESC = {
    tools: '换算、文本、计时与日常小工具',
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
  const FEATURED = ['notes','timer','passgen','todo'];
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
  function markOf(g) {
    if (g.mark) return g.mark;
    const map = {
      calc:'计', 'rizhi-filter':'筛', timer:'时', passgen:'密', colorpick:'色', units:'换', b64:'码', jsonfmt:'{}', notes:'笔', todo:'待',
      casefold:'Aa', uuid:'ID', counter:'数', decision:'或', stamp:'戳', wordcount:'字', percent:'%', markdown:'MD',
      regex:'.*', worldtime:'钟', lorem:'文', morse:'摩', focus:'专', metronome:'拍', coin:'币',
      draw:'绘', sand:'沙', bubbles:'泡', wheel:'转', confetti:'彩', pixels:'点', spark:'芒', balls:'球',
      ripple:'波', matrix:'阵', scramble:'扰', breath:'息', lantern:'灯', noise:'声', palette:'配',
      bigclock:'钟', starfield:'空', quotes:'语', rain:'雨',
      snake:'蛇', tetris:'块', flappy:'鸟', breakout:'砖', '2048':'数', pong:'乒', dodge:'躲',
      bmi:'体', rmbupper:'元', urlcodec:'链', slugify:'SL', randnum:'随', randpick:'抽', validate:'验',
      daysbetween:'日', tipcalc:'小费', loan:'贷', binhex:'进制', htmlent:'<>', linetools:'行', difftext:'差',
      strength:'强', uuidbatch:'批', cronish:'CR', colorcontrast2:'比', jwtlook:'JW', ascii:'AS', roman:'罗',
      prime:'质', hashlite:'哈希', clipboard:'贴', weekday:'周', progressbar:'度', invoice:'票', morsebeep:'嘀',
      wrap:'膜', pendulum:'摆', orbit2:'轨', fireworks:'焰', flipcard:'翻', shake:'震', typewriter:'机', mirror:'镜',
      snow:'雪', candle:'烛', waves:'浪', orbit:'环', fireplace:'火', aquarium:'鱼'
    };
    if (map[g.id]) return map[g.id];
    return String(g.name || g.id || '?').replace(/\s/g,'').slice(0,1);
  }
  function recentIds() {
    try { return JSON.parse(localStorage.getItem('han666-recent') || '[]'); } catch { return []; }
  }
  function pushRecent(id) {
    const next = [id, ...recentIds().filter(x => x !== id)].slice(0, 8);
    localStorage.setItem('han666-recent', JSON.stringify(next));
  }
  function launch(g) {
    if (!g) return;
    pushRecent(g.id);
    if (g.href) { openHref(g.href); refreshChrome(); return; }
    if (typeof g.run === 'function') g.run();
    refreshChrome();
  }

  const BEST = (k) => +(localStorage.getItem('han666-' + k) || 0);
  const LOW = new Set(['react', 'guess', 'slide', 'stopclk', 'hold']);
  const SETBEST = (k, v) => {
    const cur = BEST(k);
    const better = !cur || (LOW.has(k) ? v < cur : v > cur);
    const n = !cur ? v : (LOW.has(k) ? Math.min(cur, v) : Math.max(cur, v));
    localStorage.setItem('han666-' + k, String(n));
    if (better && FX) FX.highscore(k, n);
    refreshChrome();
    return n;
  };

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
    document.body.classList.remove('fx-quiet');
    refreshChrome();
  }
  document.getElementById('arenaQuit').onclick = closeArena;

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
  function msgBox() {
    const m = el('div', { className: 'msg' });
    arenaBody.appendChild(m);
    return (t, bad) => { m.textContent = t; m.style.color = bad ? 'var(--rose)' : 'var(--amber)'; };
  }
  function dirPad(onDir, extra) {
    const pad = el('div', { className: 'pad' });
    [['u','0,-1','▲'],['l','-1,0','◀'],['d','0,1','▼'],['r','1,0','▶']].forEach(([c,d,t]) => {
      const b = el('button', { className: 'gbtn '+c, type: 'button', text: t });
      const go = e => { e.preventDefault(); const [x,y]=d.split(',').map(Number); onDir(x,y); };
      b.addEventListener('click', go); b.addEventListener('touchstart', go, { passive: false });
      pad.appendChild(b);
    });
    if (extra) pad.appendChild(extra);
    arenaBody.appendChild(pad);
    return pad;
  }

  /* —— games —— */
  function playSnake() {
    openArena('SNAKE · <b id="sc">0</b>', '方向按钮');
    const canvas = el('canvas', { className: 'board', width: '320', height: '320' });
    arenaBody.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const pauseBtn = el('button', { className: 'gbtn sp', type: 'button', text: '暂停 / 重开' });
    const N=16,C=20; let body,dir,next,food,score=0,alive=true,paused=false,timer;
    const sc=()=>{const n=document.getElementById('sc'); if(n)n.textContent=score;};
    const foodAt=()=>{for(;;){const p={x:Math.random()*N|0,y:Math.random()*N|0}; if(!body.some(b=>b.x===p.x&&b.y===p.y))return p;}};
    function setDir(x,y){ if(!alive||paused)return; if(dir.x+x===0&&dir.y+y===0)return; next={x,y}; }
    dirPad(setDir, pauseBtn);
    function draw(){
      ctx.fillStyle='#0b0e18'; ctx.fillRect(0,0,320,320);
      ctx.fillStyle='#ffb454'; ctx.fillRect(food.x*C+2,food.y*C+2,C-4,C-4);
      body.forEach((b,i)=>{ctx.fillStyle=i?'#3d6b8a':'#7ad7ff'; ctx.fillRect(b.x*C+1,b.y*C+1,C-2,C-2);});
      if(!alive||paused){ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,0,320,320);ctx.fillStyle='#ffb454';ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillText(alive?'PAUSED':'OVER '+score,160,160);}
    }
    function reset(){ body=[{x:8,y:8},{x:7,y:8},{x:6,y:8}]; dir=next={x:1,y:0}; food=foodAt(); score=0; alive=true; paused=false; sc(); clearInterval(timer); timer=setInterval(step,140); draw(); }
    function step(){
      if(!alive||paused)return; dir=next; const h=body[0],nx=h.x+dir.x,ny=h.y+dir.y;
      if(nx<0||ny<0||nx>=N||ny>=N||body.some(b=>b.x===nx&&b.y===ny)){alive=false;clearInterval(timer);SETBEST('snake',score);draw();return;}
      body.unshift({x:nx,y:ny}); if(nx===food.x&&ny===food.y){score++;sc();SETBEST('snake',score);food=foodAt();} else body.pop(); draw();
    }
    pauseBtn.onclick=()=>{ if(!alive)return reset(); paused=!paused; draw(); };
    cleanup=()=>clearInterval(timer); reset();
  }

  function playFlappy() {
    openArena('FLAPPY · <b id="sc">0</b>', '点屏幕跳跃');
    const canvas=el('canvas',{className:'board',width:'320',height:'400'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let y=180,vy=0,pipes=[],frame=0,score=0,alive=true,timer;
    const sc=()=>{const n=document.getElementById('sc'); if(n)n.textContent=score;};
    function flap(){ if(!alive)return restart(); vy=-5.2; }
    function restart(){ y=180;vy=0;pipes=[];frame=0;score=0;alive=true;sc(); clearInterval(timer); timer=setInterval(tickG,20); }
    function tickG(){
      if(!alive)return; frame++; vy+=.32; y+=vy;
      if(frame%70===0) pipes.push({x:320,top:40+Math.random()*180,gap:90+Math.random()*40,passed:false});
      pipes.forEach(p=>p.x-=2.4); pipes=pipes.filter(p=>p.x>-40);
      for(const p of pipes){ if(!p.passed&&p.x+36<60){p.passed=true;score++;sc();SETBEST('flappy',score);} if(60+10>p.x&&60-10<p.x+36&&(y-10<p.top||y+10>p.top+p.gap)) alive=false; }
      if(y>388||y<0) alive=false; if(!alive){clearInterval(timer);SETBEST('flappy',score);}
      ctx.fillStyle='#0b0e18';ctx.fillRect(0,0,320,400);
      ctx.fillStyle='#3d6b8a'; pipes.forEach(p=>{ctx.fillRect(p.x,0,36,p.top);ctx.fillRect(p.x,p.top+p.gap,36,400);});
      ctx.fillStyle=alive?'#7ad7ff':'#ff6b9d'; ctx.beginPath();ctx.arc(60,y,10,0,Math.PI*2);ctx.fill();
      if(!alive){ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,0,320,400);ctx.fillStyle='#ffb454';ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText('再点重来 · '+score,160,200);}
    }
    canvas.addEventListener('pointerdown',e=>{e.preventDefault();flap();});
    cleanup=()=>clearInterval(timer); restart();
  }

  function playBreakout() {
    openArena('BREAKOUT · <b id="sc">0</b>', '拖动挡板');
    const canvas=el('canvas',{className:'board',width:'320',height:'400'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let px=120,ball={x:160,y:300,vx:2.2,vy:-2.6},bricks=[],score=0,alive=true,timer;
    for(let r=0;r<5;r++) for(let c=0;c<8;c++) bricks.push({x:8+c*39,y:30+r*18,w:35,h:14,live:true});
    const sc=()=>{const n=document.getElementById('sc'); if(n)n.textContent=score;};
    const moveTo=cx=>{const rect=canvas.getBoundingClientRect(); px=((cx-rect.left)/rect.width)*320-35; px=Math.max(0,Math.min(250,px));};
    canvas.addEventListener('pointermove',e=>moveTo(e.clientX)); canvas.addEventListener('pointerdown',e=>moveTo(e.clientX));
    timer=setInterval(()=>{
      if(!alive)return; ball.x+=ball.vx; ball.y+=ball.vy;
      if(ball.x<6||ball.x>314)ball.vx*=-1; if(ball.y<6)ball.vy*=-1; if(ball.y>400){alive=false;clearInterval(timer);SETBEST('breakout',score);}
      if(ball.y>360&&ball.x>px&&ball.x<px+70){ball.vy=-Math.abs(ball.vy);ball.vx=((ball.x-(px+35))/35)*3;}
      bricks.forEach(b=>{if(!b.live)return; if(ball.x>b.x&&ball.x<b.x+b.w&&ball.y>b.y&&ball.y<b.y+b.h){b.live=false;ball.vy*=-1;score+=10;sc();SETBEST('breakout',score);}});
      if(bricks.every(b=>!b.live)){alive=false;clearInterval(timer);score+=100;sc();SETBEST('breakout',score);}
      ctx.fillStyle='#0b0e18';ctx.fillRect(0,0,320,400);
      bricks.forEach(b=>{if(b.live){ctx.fillStyle='#3d6b8a';ctx.fillRect(b.x,b.y,b.w,b.h);}});
      ctx.fillStyle='#ffb454';ctx.fillRect(px,370,70,10);
      ctx.fillStyle='#7ad7ff';ctx.beginPath();ctx.arc(ball.x,ball.y,6,0,Math.PI*2);ctx.fill();
    },16);
    cleanup=()=>clearInterval(timer);
  }

  function playPong() {
    openArena('PONG · <b id="sc">0</b>', '拖动左板 · 7 分');
    const canvas=el('canvas',{className:'board',width:'320',height:'400'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let py=160,ay=160,ball={x:160,y:200,vx:2.5,vy:1.6},you=0,ai=0,timer;
    const moveTo=cy=>{const r=canvas.getBoundingClientRect(); py=((cy-r.top)/r.height)*400-30; py=Math.max(0,Math.min(340,py));};
    canvas.addEventListener('pointermove',e=>moveTo(e.clientY)); canvas.addEventListener('pointerdown',e=>moveTo(e.clientY));
    const reset=d=>{ball={x:160,y:200,vx:2.5*d,vy:(Math.random()*2-1)*2};};
    timer=setInterval(()=>{
      ball.x+=ball.vx; ball.y+=ball.vy; if(ball.y<6||ball.y>394)ball.vy*=-1;
      ay+=Math.sign(ball.y-(ay+30))*2.1; ay=Math.max(0,Math.min(340,ay));
      if(ball.x<18&&ball.y>py&&ball.y<py+60)ball.vx=Math.abs(ball.vx);
      if(ball.x>302&&ball.y>ay&&ball.y<ay+60)ball.vx=-Math.abs(ball.vx);
      if(ball.x<0){ai++;reset(1);} if(ball.x>320){you++;reset(-1); const n=document.getElementById('sc'); if(n)n.textContent=you;}
      if(you>=7||ai>=7){clearInterval(timer);SETBEST('pong',you);}
      ctx.fillStyle='#0b0e18';ctx.fillRect(0,0,320,400);
      ctx.fillStyle='#7ad7ff';ctx.fillRect(8,py,8,60); ctx.fillStyle='#ff6b9d';ctx.fillRect(304,ay,8,60);
      ctx.fillStyle='#ffb454';ctx.beginPath();ctx.arc(ball.x,ball.y,5,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#8b93b5';ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText(you+' : '+ai,160,24);
    },16);
    cleanup=()=>clearInterval(timer);
  }

  function play2048() {
    openArena('2048 · <b id="sc">0</b>', '滑动或点按钮');
    const set=msgBox(); const grid=el('div',{className:'grid-btns g4'}); arenaBody.appendChild(grid);
    const row=el('div',{className:'row-btns'}); arenaBody.appendChild(row);
    let board=Array(16).fill(0), score=0;
    const sc=()=>{const n=document.getElementById('sc'); if(n)n.textContent=score;};
    const spawn=()=>{const e=board.map((v,i)=>v?null:i).filter(v=>v!==null); if(!e.length)return; board[e[Math.random()*e.length|0]]=Math.random()<.9?2:4;};
    const draw=()=>{grid.innerHTML=''; board.forEach(v=>{grid.appendChild(el('button',{className:'cell'+(v>=64?' on':''),type:'button',text:v?String(v):''}));});};
    const slide=line=>{const a=line.filter(Boolean); for(let i=0;i<a.length-1;i++) if(a[i]===a[i+1]){a[i]*=2;score+=a[i];a[i+1]=0;} return a.filter(Boolean).concat([0,0,0,0]).slice(0,4);};
    function move(dir){
      const old=board.slice(); const get=(r,c)=>board[r*4+c]; const setc=(r,c,v)=>{board[r*4+c]=v;};
      if(dir==='L'||dir==='R'){ for(let r=0;r<4;r++){ let line=[0,1,2,3].map(c=>get(r,c)); if(dir==='R')line.reverse(); line=slide(line); if(dir==='R')line.reverse(); line.forEach((v,c)=>setc(r,c,v)); } }
      else { for(let c=0;c<4;c++){ let line=[0,1,2,3].map(r=>get(r,c)); if(dir==='D')line.reverse(); line=slide(line); if(dir==='D')line.reverse(); line.forEach((v,r)=>setc(r,c,v)); } }
      if(board.some((v,i)=>v!==old[i])){spawn();sc();SETBEST('2048',score);draw();}
      if(board.includes(2048)) set('到 2048 了');
    }
    [['←','L'],['↑','U'],['↓','D'],['→','R']].forEach(([t,d])=>row.appendChild(el('button',{className:'gbtn',type:'button',text:t,onClick:()=>move(d)})));
    let sx,sy; arenaBody.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
    arenaBody.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy; if(Math.abs(dx)+Math.abs(dy)<24)return; Math.abs(dx)>Math.abs(dy)?move(dx>0?'R':'L'):move(dy>0?'D':'U');},{passive:true});
    spawn();spawn();draw();
  }

  function playMemory() {
    openArena('MEMORY · <b id="sc">0</b>', '翻开一对');
    const set=msgBox(); const grid=el('div',{className:'grid-btns g4'}); arenaBody.appendChild(grid);
    const icons=['◆','●','▲','■','★','✦','◎','✧'];
    let cards=icons.concat(icons).map(v=>({v,open:false,done:false})).sort(()=>Math.random()-.5);
    let first=null,lock=false,moves=0;
    function draw(){ grid.innerHTML=''; cards.forEach((c,idx)=>{ const b=el('button',{className:'cell'+(c.done?' on':''),type:'button',text:(c.open||c.done)?c.v:'?'});
      b.onclick=()=>{ if(lock||c.open||c.done)return; c.open=true; moves++; const n=document.getElementById('sc'); if(n)n.textContent=moves; draw();
        if(first===null){first=idx;return;} lock=true;
        if(cards[first].v===c.v){cards[first].done=c.done=true;first=null;lock=false;draw(); if(cards.every(x=>x.done)){SETBEST('memory',Math.max(0,100-moves));set('完成 '+moves);}}
        else setTimeout(()=>{cards[first].open=c.open=false;first=null;lock=false;draw();},450);
      }; grid.appendChild(b); }); }
    draw();
  }

  function playMines() {
    openArena('MINES · 旗 <b id="sc">10</b>', '点开 · 长按插旗');
    const set=msgBox(); const W=8,M=10; let mine=new Set(), open=new Set(), flag=new Set(), dead=false;
    while(mine.size<M) mine.add(Math.random()*64|0);
    const near=i=>{const x=i%W,y=i/W|0; let n=0; for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy; if(nx<0||ny<0||nx>=W||ny>=W)continue; if(mine.has(ny*W+nx))n++;} return n;};
    const grid=el('div',{className:'grid-btns',style:'grid-template-columns:repeat(8,1fr);width:min(100%,340px)'}); arenaBody.appendChild(grid);
    function flood(i){ if(open.has(i)||flag.has(i)||mine.has(i))return; open.add(i); if(near(i)===0){const x=i%W,y=i/W|0; for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy; if(nx<0||ny<0||nx>=W||ny>=W)continue; flood(ny*W+nx);}} }
    function draw(){ grid.innerHTML=''; document.getElementById('sc').textContent=String(M-flag.size);
      for(let i=0;i<64;i++){ const b=el('button',{className:'cell',type:'button'});
        if(flag.has(i)){b.textContent='⚑';b.classList.add('on');}
        else if(open.has(i)){ if(mine.has(i)){b.textContent='✱';b.classList.add('bad');} else {const n=near(i); b.textContent=n||''; if(n)b.classList.add('on');} }
        b.oncontextmenu=e=>{e.preventDefault(); if(dead||open.has(i))return; flag.has(i)?flag.delete(i):flag.add(i); draw();};
        let t0=0; b.ontouchstart=()=>{t0=Date.now();}; b.ontouchend=e=>{ if(Date.now()-t0>450){e.preventDefault(); if(dead||open.has(i))return; flag.has(i)?flag.delete(i):flag.add(i); draw();} };
        b.onclick=()=>{ if(dead||flag.has(i))return; if(mine.has(i)){dead=true; mine.forEach(m=>open.add(m)); set('踩雷',true); draw(); return;} flood(i); draw(); if([...Array(64).keys()].every(j=>mine.has(j)||open.has(j))){ SETBEST('mines',1); set('成功'); } };
        grid.appendChild(b);
      }
    }
    draw();
  }

  function playTTT() {
    openArena('井字棋', '你是 X');
    const set=msgBox(); const grid=el('div',{className:'grid-btns g3'}); arenaBody.appendChild(grid);
    let b=Array(9).fill(''); const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const winner=()=>{for(const [a,c,d] of wins) if(b[a]&&b[a]===b[c]&&b[a]===b[d]) return b[a]; return b.every(Boolean)?'draw':null;};
    function ai(){ const e=b.map((v,i)=>v?null:i).filter(v=>v!==null); for(const mark of ['O','X']){ for(const i of e){ b[i]=mark; if(winner()===mark){ if(mark==='X') b[i]='O'; return;} b[i]=''; } } b[e.includes(4)?4:e[Math.random()*e.length|0]]='O'; }
    function draw(){ grid.innerHTML=''; b.forEach((v,i)=>{ const btn=el('button',{className:'cell'+(v==='O'?' on':''),type:'button',text:v||''});
      btn.onclick=()=>{ if(b[i]||winner())return; b[i]='X'; let w=winner(); if(!w){ai(); w=winner();} draw(); if(w==='X'){SETBEST('ttt',BEST('ttt')+1);set('你赢');} else if(w==='O')set('AI 赢',true); else if(w==='draw')set('平'); };
      grid.appendChild(btn); }); }
    draw();
  }

  function playSimon() {
    openArena('SIMON · <b id="sc">0</b>', '跟闪光');
    const set=msgBox(); const grid=el('div',{className:'grid-btns g2',style:'width:240px'}); arenaBody.appendChild(grid);
    const colors=['#7ad7ff','#ffb454','#6dffa8','#ff6b9d']; let seq=[],expect=0,lock=true;
    const btns=colors.map((col,i)=>{ const b=el('button',{className:'cell',type:'button',style:`background:${col}33;border-color:${col}`});
      b.onclick=async()=>{ if(lock)return; flash(i); if(i!==seq[expect]){set('错了',true);lock=true;return;} expect++; if(expect>=seq.length){lock=true;set('下一关'); setTimeout(next,450);} };
      grid.appendChild(b); return b; });
    function flash(i){ btns[i].style.filter='brightness(2)'; setTimeout(()=>btns[i].style.filter='',280); }
    async function playSeq(){ lock=true; for(const i of seq){ await new Promise(r=>setTimeout(r,320)); flash(i); await new Promise(r=>setTimeout(r,320)); } expect=0; lock=false; set('你的回合'); }
    function next(){ seq.push(Math.random()*4|0); document.getElementById('sc').textContent=String(seq.length); SETBEST('simon',seq.length); playSeq(); }
    setTimeout(next,400);
  }

  function playWhack() {
    openArena('WHACK · <b id="sc">0</b>', '30 秒打亮点');
    const grid=el('div',{className:'grid-btns g3'}); arenaBody.appendChild(grid);
    let score=0,active=-1,left=30,timers=[]; const holes=[];
    for(let i=0;i<9;i++){ const b=el('button',{className:'cell',type:'button',text:'·'}); b.onclick=()=>{ if(i===active){score++; document.getElementById('sc').textContent=score; SETBEST('whack',score); active=-1; b.textContent='·'; b.classList.remove('on');}}; grid.appendChild(b); holes.push(b); }
    const tick=setInterval(()=>{ left--; arenaTip.textContent='剩余 '+left+'s'; if(left<=0){ clearInterval(tick); timers.forEach(clearTimeout); arenaTip.textContent='结束 '+score; }},1000);
    function spawn(){ if(left<=0)return; holes.forEach(h=>{h.textContent='·';h.classList.remove('on');}); active=Math.random()*9|0; holes[active].textContent='✱'; holes[active].classList.add('on'); timers.push(setTimeout(spawn,500+Math.random()*500)); }
    cleanup=()=>{clearInterval(tick);timers.forEach(clearTimeout);}; spawn();
  }

  function playReact() {
    openArena('REACTION', '变绿再点');
    const set=msgBox(); const btn=el('button',{className:'gbtn wide amber',type:'button',text:'等待…',style:'min-height:120px;width:min(100%,320px)'}); arenaBody.appendChild(btn);
    let state='wait',t0=0,timer; const arm=()=>{ state='wait'; btn.textContent='等待…'; btn.style.background='rgba(255,107,157,.15)'; timer=setTimeout(()=>{state='go';t0=performance.now();btn.textContent='现在！';btn.style.background='rgba(109,255,168,.25)';},1200+Math.random()*2500); };
    btn.onclick=()=>{ if(state==='wait'){clearTimeout(timer);set('抢跑',true);state='done';btn.textContent='再来';return;} if(state==='go'){const ms=Math.round(performance.now()-t0); set(ms+' ms'); const best=BEST('react'); if(!best||ms<best) SETBEST('react',ms); else refreshChrome(); state='done'; btn.textContent='再来'; return;} arm(); };
    cleanup=()=>clearTimeout(timer); arm();
  }

  function playRPS() {
    openArena('猜拳 · <b id="sc">0</b>', '直接点');
    const set=msgBox(); const row=el('div',{className:'row-btns'}); arenaBody.appendChild(row);
    const names=['石头','剪刀','布']; let you=0;
    names.forEach((name,i)=>row.appendChild(el('button',{className:'gbtn',type:'button',text:name,onClick:()=>{ const a=Math.random()*3|0; let res='平'; if((i+1)%3===a){res='赢';you++; SETBEST('rps',you);} else if((a+1)%3===i) res='输'; document.getElementById('sc').textContent=you; set(name+' vs '+names[a]+' → '+res); }})));
  }

  function playHangman() {
    openArena('猜词', '点字母');
    const set=msgBox(); const words=['CADDY','ANDROID','SIGNAL','ARCADE','SERVER','TAILNET','HOMEDROID','PHOSPHOR','NEON','PIXEL'];
    const word=words[Math.random()*words.length|0]; let left=new Set(word), lives=7, guessed=new Set();
    const blank=el('div',{className:'msg',style:'font-size:22px;letter-spacing:.25em'}); arenaBody.appendChild(blank);
    const grid=el('div',{className:'grid-btns g6'}); arenaBody.appendChild(grid);
    const render=()=>{ blank.textContent=word.split('').map(c=>left.has(c)?'_':c).join(' '); arenaTip.textContent='生命 '+lives; };
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(ch=>{
      const b=el('button',{className:'cell',type:'button',text:ch,style:'aspect-ratio:auto;min-height:40px;font-size:13px'});
      b.onclick=()=>{ if(guessed.has(ch)||!lives||!left.size)return; guessed.add(ch); b.classList.add('gone');
        if(left.has(ch)){ left.delete(ch); if(!left.size){ SETBEST('hangman',BEST('hangman')+1); set('中了 '+word); } }
        else { lives--; if(!lives) set('答案 '+word,true); }
        render();
      }; grid.appendChild(b);
    });
    render();
  }

  function playType() {
    openArena('打字', '屏幕键盘输入 · 点「提交」');
    const set=msgBox(); const pool=['caddy','homedroid','tailscale','android','arcade','signal','uptime','localhost','phosphor','lantern'];
    let word=pool[Math.random()*pool.length|0], ok=0;
    const show=el('div',{className:'msg',style:'font-size:28px',text:word}); arenaBody.appendChild(show);
    const inp=el('input',{style:'width:min(100%,320px);padding:14px;border-radius:12px;border:1px solid var(--line);background:#0b0e18;color:var(--ink);font:inherit;font-size:18px',autocomplete:'off',spellcheck:'false',inputmode:'text'});
    arenaBody.appendChild(inp);
    const btn=el('button',{className:'gbtn amber',type:'button',text:'提交'});
    arenaBody.appendChild(btn);
    const go=()=>{ if(inp.value.trim().toLowerCase()===word){ ok++; SETBEST('type',ok); word=pool[Math.random()*pool.length|0]; show.textContent=word; inp.value=''; set('连对 '+ok); } else set('不对',true); };
    btn.onclick=go;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  }

  function playSlots() {
    openArena('老虎机 · <b id="sc">20</b>', '点按钮');
    const set=msgBox(); const sym=['◆','●','▲','★','7']; const show=el('div',{className:'msg',style:'font-size:36px;letter-spacing:.35em',text:'· · ·'}); arenaBody.appendChild(show);
    let coins=20; const sc=()=>{document.getElementById('sc').textContent=coins;};
    arenaBody.appendChild(el('button',{className:'gbtn amber',type:'button',text:'拉一下',onClick:()=>{
      if(coins<=0){set('没币了',true);return;} coins--; sc();
      const a=[0,1,2].map(()=>sym[Math.random()*sym.length|0]); show.textContent=a.join(' ');
      if(a[0]===a[1]&&a[1]===a[2]){ const w=a[0]==='7'?20:8; coins+=w; sc(); SETBEST('slots',coins); set('中了 +'+w); }
      else if(a[0]===a[1]||a[1]===a[2]||a[0]===a[2]){ coins+=2; sc(); SETBEST('slots',coins); set('+2'); }
      else set('再来');
    }}));
  }

  function playGuess() {
    openArena('猜数字', '点数字');
    const set=msgBox();
    const n = 1 + (Math.random()*100|0);
    let tries = 0;
    const show = el('div', { className: 'msg', text: '我想了 1–100 的数' });
    arenaBody.appendChild(show);
    const row = el('div', { className: 'row-btns', style: 'max-width:340px' });
    arenaBody.appendChild(row);
    const pad = el('div', { className: 'grid-btns g3', style: 'width:240px' });
    arenaBody.appendChild(pad);
    let buf = '';
    const redraw = () => { show.textContent = buf ? ('输入: ' + buf) : '点数字，再点「猜」'; };
    '1234567890'.split('').forEach(d => {
      pad.appendChild(el('button', { className: 'cell', type: 'button', text: d, style: 'aspect-ratio:auto;min-height:48px', onClick: () => {
        if (buf.length >= 3) return;
        buf += d; redraw();
      }}));
    });
    row.appendChild(el('button', { className: 'gbtn', type: 'button', text: '清除', onClick: () => { buf = ''; redraw(); } }));
    row.appendChild(el('button', { className: 'gbtn amber', type: 'button', text: '猜', onClick: () => {
      if (!buf) return;
      const g = +buf; tries++; buf = '';
      if (g === n) { set('对了！用了 ' + tries + ' 次'); const best=BEST('guess'); if(!best||tries<best) SETBEST('guess',tries); }
      else set((g < n ? '太小 ↑' : '太大 ↓') + ' · 第 ' + tries + ' 次', true);
      redraw();
    }}));
    redraw();
  }

  function playDice() {
    openArena('骰子', '点一下');
    const show = el('div', { className: 'msg', style: 'font-size:64px', text: '⚀' });
    arenaBody.appendChild(show);
    const faces = ['⚀','⚁','⚂','⚃','⚄','⚅'];
    arenaBody.appendChild(el('button', { className: 'gbtn amber wide', type: 'button', text: '掷', onClick: () => {
      const v = 1 + (Math.random()*6|0);
      show.textContent = faces[v-1];
      SETBEST('dice', Math.max(BEST('dice'), v));
    }}));
  }

  function playTetris() {
    openArena('TETRIS · <b id="sc">0</b>', '方向移动 · 下键加速');
    const canvas=el('canvas',{className:'board',width:'200',height:'400'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d');
    const W=10,H=20,S=20;
    const SHAPES=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[0,1,1],[1,1,0]],[[1,1,0],[0,1,1]]];
    const COLORS=['#7ad7ff','#ffb454','#b49cff','#6dffa8','#ff6b9d','#8bd3ff','#ffe08a'];
    let grid=Array.from({length:H},()=>Array(W).fill(0)), piece, px,py, score=0, alive=true, timer;
    const sc=()=>{const n=document.getElementById('sc'); if(n)n.textContent=score;};
    function spawn(){ const i=Math.random()*SHAPES.length|0; piece={m:SHAPES[i].map(r=>r.slice()), c:COLORS[i]}; px=3; py=0; if(hit(0,0)) {alive=false; clearInterval(timer); SETBEST('tetris',score);} }
    function hit(dx,dy,mat=piece.m){ for(let y=0;y<mat.length;y++) for(let x=0;x<mat[y].length;x++) if(mat[y][x]&&(py+y+dy<0||py+y+dy>=H||px+x+dx<0||px+x+dx>=W||grid[py+y+dy][px+x+dx])) return true; return false; }
    function merge(){ for(let y=0;y<piece.m.length;y++) for(let x=0;x<piece.m[y].length;x++) if(piece.m[y][x]) grid[py+y][px+x]=piece.c; let cleared=0; grid=grid.filter(row=>{ if(row.every(Boolean)){cleared++; return false;} return true;}); while(grid.length<H) grid.unshift(Array(W).fill(0)); if(cleared){score+=[0,100,300,500,800][cleared]; sc(); SETBEST('tetris',score);} spawn(); }
    function rot(){ const m=piece.m; const n=m[0].map((_,i)=>m.map(r=>r[i]).reverse()); if(!hit(0,0,n)) piece.m=n; }
    function draw(){ ctx.fillStyle='#0b0e18'; ctx.fillRect(0,0,200,400);
      for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(grid[y][x]){ctx.fillStyle=grid[y][x];ctx.fillRect(x*S+1,y*S+1,S-2,S-2);}
      if(alive) for(let y=0;y<piece.m.length;y++) for(let x=0;x<piece.m[y].length;x++) if(piece.m[y][x]){ctx.fillStyle=piece.c;ctx.fillRect((px+x)*S+1,(py+y)*S+1,S-2,S-2);}
      if(!alive){ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,0,200,400);ctx.fillStyle='#ffb454';ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillText('OVER '+score,100,200);}
    }
    function step(){ if(!alive)return; if(!hit(0,1)) py++; else merge(); draw(); }
    function move(dx,dy){ if(!alive)return; if(dy>0){ while(!hit(0,1)) py++; merge(); draw(); return;} if(!hit(dx,0)) {px+=dx; draw();} }
    const drop=el('button',{className:'gbtn sp',type:'button',text:'旋转 / 下落加速用 ↓'});
    drop.onclick=()=>rot();
    dirPad((x,y)=>{ if(y<0) rot(); else if(y>0) move(0,1); else move(x,0); }, drop);
    spawn(); draw(); timer=setInterval(step,500); cleanup=()=>clearInterval(timer);
  }

  function playCatch() {
    openArena('接金币 · <b id="sc">0</b>', '拖动篮子 · 30 秒');
    const canvas=el('canvas',{className:'board',width:'320',height:'400'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let bx=140, drops=[], score=0, left=30, timer, spawnT;
    const move=cx=>{const r=canvas.getBoundingClientRect(); bx=((cx-r.left)/r.width)*320-30; bx=Math.max(0,Math.min(260,bx));};
    canvas.addEventListener('pointermove',e=>move(e.clientX)); canvas.addEventListener('pointerdown',e=>move(e.clientX));
    spawnT=setInterval(()=>drops.push({x:20+Math.random()*280,y:-10,v:2+Math.random()*2.5,good:Math.random()>.22}),420);
    const clock=setInterval(()=>{ left--; arenaTip.textContent='剩余 '+left+'s'; if(left<=0){ clearInterval(timer); clearInterval(spawnT); clearInterval(clock); SETBEST('catch',score); arenaTip.textContent='结束 '+score; }},1000);
    timer=setInterval(()=>{
      if(left<=0)return;
      ctx.fillStyle='#0b0e18';ctx.fillRect(0,0,320,400);
      drops.forEach(d=>{ d.y+=d.v; ctx.fillStyle=d.good?'#ffb454':'#ff6b9d'; ctx.beginPath(); ctx.arc(d.x,d.y,8,0,Math.PI*2); ctx.fill();
        if(d.y>360&&d.x>bx&&d.x<bx+60){ if(d.good){score++; document.getElementById('sc').textContent=score;} else {score=Math.max(0,score-2); document.getElementById('sc').textContent=score;} d.y=999; }
      });
      drops=drops.filter(d=>d.y<420);
      ctx.fillStyle='#7ad7ff'; ctx.fillRect(bx,372,60,12);
    },16);
    cleanup=()=>{clearInterval(timer);clearInterval(spawnT);clearInterval(clock);};
  }

  function playLights() {
    openArena('关灯', '点一下翻转十字');
    const set=msgBox(); const N=5; let board=Array(N*N).fill(0).map(()=>Math.random()>.5?1:0);
    const grid=el('div',{className:'grid-btns g5'}); arenaBody.appendChild(grid);
    function flip(i){ const x=i%N,y=i/N|0; [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const nx=x+dx,ny=y+dy; if(nx>=0&&ny>=0&&nx<N&&ny<N) board[ny*N+nx]^=1;}); }
    function draw(){ grid.innerHTML=''; board.forEach((v,i)=>{ const b=el('button',{className:'cell'+(v?' on':''),type:'button',text:v?'●':'○'});
      b.onclick=()=>{ flip(i); draw(); if(board.every(x=>!x)){ SETBEST('lights',BEST('lights')+1); set('全关了'); } }; grid.appendChild(b); }); }
    draw();
  }

  function playSlide() {
    openArena('华容道 · <b id="sc">0</b>', '点旁边空位的方块');
    const set=msgBox(); let tiles=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,0], moves=0;
    for(let i=0;i<200;i++){ const z=tiles.indexOf(0),x=z%4,y=z/4|0; const opts=[]; if(x)opts.push(z-1); if(x<3)opts.push(z+1); if(y)opts.push(z-4); if(y<3)opts.push(z+4); const j=opts[Math.random()*opts.length|0]; [tiles[z],tiles[j]]=[tiles[j],tiles[z]]; }
    const grid=el('div',{className:'grid-btns g4'}); arenaBody.appendChild(grid);
    function draw(){ grid.innerHTML=''; tiles.forEach((v,i)=>{ const b=el('button',{className:'cell'+(v?'':' gone'),type:'button',text:v||''});
      b.onclick=()=>{ const z=tiles.indexOf(0); const dx=Math.abs((i%4)-(z%4)), dy=Math.abs((i/4|0)-(z/4|0)); if(dx+dy!==1)return; [tiles[i],tiles[z]]=[tiles[z],tiles[i]]; moves++; document.getElementById('sc').textContent=moves; draw();
        if(tiles.every((t,idx)=>idx===15?t===0:t===idx+1)){ const best=BEST('slide'); if(!best||moves<best) SETBEST('slide',moves); set('还原！'); } };
      grid.appendChild(b); }); }
    draw();
  }

  function playConnect4() {
    openArena('四子棋', '你是黄 · AI 粉');
    const set=msgBox(); const W=7,H=6; let board=Array(W*H).fill(0), turn=1, over=false;
    const grid=el('div',{className:'grid-btns',style:'grid-template-columns:repeat(7,1fr);width:min(100%,340px)'}); arenaBody.appendChild(grid);
    const wins=(p)=>{ for(let y=0;y<H;y++) for(let x=0;x<W;x++){ for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){ let ok=true; for(let k=0;k<4;k++){const nx=x+dx*k,ny=y+dy*k; if(nx<0||ny<0||nx>=W||ny>=H||board[ny*W+nx]!==p){ok=false;break;}} if(ok)return true;} } return false; };
    function drop(col,p){ for(let y=H-1;y>=0;y--) if(!board[y*W+col]){ board[y*W+col]=p; return true; } return false; }
    function ai(){ const cols=[...Array(W).keys()].filter(c=>!board[c]); if(!cols.length)return; drop(cols[Math.random()*cols.length|0],2); }
    function draw(){ grid.innerHTML=''; for(let i=0;i<W*H;i++){ const v=board[i]; const b=el('button',{className:'cell'+(v===1?' on':v===2?' bad':''),type:'button',text:v? (v===1?'●':'●') : ''});
      b.onclick=()=>{ if(over)return; const col=i%W; if(!drop(col,1))return; if(wins(1)){over=true; SETBEST('c4',BEST('c4')+1); set('你赢'); draw(); return;} ai(); if(wins(2)){over=true; set('AI 赢',true);} draw(); };
      grid.appendChild(b); } }
    draw();
  }

  function playBlackjack() {
    openArena('BLACKJACK · <b id="sc">0</b>', '别爆 21');
    const set=msgBox(); const suits=['♠','♥','♦','♣']; const vals=[...'A23456789JQK'];
    const deck=()=>suits.flatMap(s=>vals.map(v=>({s,v,n:v==='A'?11: 'JQK'.includes(v)?10:+v}))).sort(()=>Math.random()-.5);
    let d, you, dealer, done=false, wins=0;
    const hand=el('div',{className:'msg',style:'font-size:18px;line-height:1.6'}); arenaBody.appendChild(hand);
    const row=el('div',{className:'row-btns'}); arenaBody.appendChild(row);
    const tot=h=>{ let t=h.reduce((a,c)=>a+c.n,0), ac=h.filter(c=>c.v==='A').length; while(t>21&&ac){t-=10;ac--;} return t; };
    const show=hide=>{ hand.innerHTML='你 '+you.map(c=>c.v+c.s).join(' ')+' = '+tot(you)+'<br>庄 '+ (hide? (dealer[0].v+dealer[0].s+' ??') : dealer.map(c=>c.v+c.s).join(' ')+' = '+tot(dealer)); };
    function deal(){ d=deck(); you=[d.pop(),d.pop()]; dealer=[d.pop(),d.pop()]; done=false; set(''); show(true); }
    row.appendChild(el('button',{className:'gbtn',type:'button',text:'要牌',onClick:()=>{ if(done)return; you.push(d.pop()); show(true); if(tot(you)>21){done=true; set('爆了',true); show(false);} }}));
    row.appendChild(el('button',{className:'gbtn amber',type:'button',text:'停牌',onClick:()=>{ if(done)return; while(tot(dealer)<17) dealer.push(d.pop()); done=true; show(false); const yt=tot(you),dt=tot(dealer); if(dt>21||yt>dt){wins++; document.getElementById('sc').textContent=wins; SETBEST('bj',wins); set('你赢');} else if(yt===dt) set('平'); else set('庄赢',true); }}));
    row.appendChild(el('button',{className:'gbtn',type:'button',text:'新一局',onClick:deal}));
    deal();
  }

  function playMaze() {
    openArena('迷宫', '走到右下角');
    const set=msgBox(); const N=11; const cell=Array(N*N).fill(1);
    const stack=[[0,0]]; cell[0]=0;
    while(stack.length){ const [x,y]=stack[stack.length-1]; const dirs=[[2,0],[-2,0],[0,2],[0,-2]].sort(()=>Math.random()-.5); let moved=false;
      for(const [dx,dy] of dirs){ const nx=x+dx,ny=y+dy; if(nx<0||ny<0||nx>=N||ny>=N||!cell[ny*N+nx]) continue; cell[ny*N+nx]=0; cell[(y+dy/2)*N+(x+dx/2)]=0; stack.push([nx,ny]); moved=true; break; }
      if(!moved) stack.pop();
    }
    let px=0,py=0;
    const canvas=el('canvas',{className:'board',width:'308',height:'308'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); const S=28;
    function draw(){ ctx.fillStyle='#0b0e18'; ctx.fillRect(0,0,308,308);
      for(let y=0;y<N;y++) for(let x=0;x<N;x++){ ctx.fillStyle=cell[y*N+x]?'#1a2038':'#0b0e18'; ctx.fillRect(x*S,y*S,S,S); }
      ctx.fillStyle='#6dffa8'; ctx.fillRect((N-1)*S+6,(N-1)*S+6,S-12,S-12);
      ctx.fillStyle='#7ad7ff'; ctx.beginPath(); ctx.arc(px*S+S/2,py*S+S/2,8,0,Math.PI*2); ctx.fill();
    }
    dirPad((dx,dy)=>{ const nx=px+dx,ny=py+dy; if(nx<0||ny<0||nx>=N||ny>=N||cell[ny*N+nx])return; px=nx;py=ny; draw(); if(px===N-1&&py===N-1){ SETBEST('maze',BEST('maze')+1); set('通关'); } });
    draw();
  }

  function playLife() {
    openArena('生命游戏', '点格子 · 点开始演化');
    const N=16; let board=Array(N*N).fill(0), timer=null;
    const canvas=el('canvas',{className:'board',width:'320',height:'320'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); const S=20;
    const draw=()=>{ ctx.fillStyle='#0b0e18'; ctx.fillRect(0,0,320,320); for(let i=0;i<N*N;i++) if(board[i]){ctx.fillStyle='#7ad7ff';ctx.fillRect((i%N)*S+1,(i/N|0)*S+1,S-2,S-2);} };
    canvas.addEventListener('pointerdown',e=>{ const r=canvas.getBoundingClientRect(); const x=((e.clientX-r.left)/r.width*N)|0, y=((e.clientY-r.top)/r.height*N)|0; board[y*N+x]^=1; draw(); });
    const row=el('div',{className:'row-btns'}); arenaBody.appendChild(row);
    row.appendChild(el('button',{className:'gbtn amber',type:'button',text:'演化',onClick:()=>{
      if(timer){clearInterval(timer);timer=null;return;}
      timer=setInterval(()=>{ const next=board.slice(); for(let i=0;i<N*N;i++){ const x=i%N,y=i/N|0; let n=0; for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){ if(!dx&&!dy)continue; const nx=(x+dx+N)%N,ny=(y+dy+N)%N; n+=board[ny*N+nx]; } next[i]=board[i]?(n===2||n===3)?1:0:(n===3?1:0); } board=next; draw(); },120);
    }}));
    row.appendChild(el('button',{className:'gbtn',type:'button',text:'随机',onClick:()=>{ board=board.map(()=>Math.random()>.7?1:0); draw(); }}));
    row.appendChild(el('button',{className:'gbtn',type:'button',text:'清空',onClick:()=>{ board=Array(N*N).fill(0); draw(); }}));
    cleanup=()=>{if(timer)clearInterval(timer);}; draw();
  }

  function playPiano() {
    openArena('钢琴 · <b id="sc">0</b>', '跟亮键 · 简易节奏');
    const set=msgBox(); const keys=el('div',{className:'grid-btns g4',style:'width:min(100%,320px)'}); arenaBody.appendChild(keys);
    const notes=['C','D','E','F','G','A','B','C2']; let seq=[], expect=0, lock=true;
    const btns=notes.map((n,i)=>{ const b=el('button',{className:'cell',type:'button',text:n,style:'aspect-ratio:auto;min-height:56px'});
      b.onclick=()=>{ if(lock)return; flash(i); if(i!==seq[expect]){set('错',true);lock=true;return;} expect++; if(expect>=seq.length){lock=true;set('下一句'); setTimeout(next,400);} };
      keys.appendChild(b); return b; });
    function flash(i){ btns[i].classList.add('on'); setTimeout(()=>btns[i].classList.remove('on'),220); }
    async function play(){ lock=true; for(const i of seq){ await new Promise(r=>setTimeout(r,280)); flash(i); await new Promise(r=>setTimeout(r,180)); } expect=0; lock=false; set('跟奏'); }
    function next(){ seq.push(Math.random()*8|0); document.getElementById('sc').textContent=seq.length; SETBEST('piano',seq.length); play(); }
    setTimeout(next,350);
  }

  function playBalloon() {
    openArena('扎气球 · <b id="sc">0</b>', '20 秒狂点');
    const canvas=el('canvas',{className:'board',width:'320',height:'400'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let balls=[], score=0, left=20, timer, spawnT, clock;
    canvas.addEventListener('pointerdown',e=>{
      const r=canvas.getBoundingClientRect(); const x=((e.clientX-r.left)/r.width)*320, y=((e.clientY-r.top)/r.height)*400;
      for(let i=balls.length-1;i>=0;i--){ const b=balls[i]; const dx=b.x-x,dy=b.y-y; if(dx*dx+dy*dy<b.r*b.r){ balls.splice(i,1); score++; document.getElementById('sc').textContent=score; SETBEST('balloon',score); break; } }
    });
    spawnT=setInterval(()=>balls.push({x:30+Math.random()*260,y:420,r:16+Math.random()*14,v:1.5+Math.random()*2.2,c:['#7ad7ff','#ffb454','#ff6b9d','#6dffa8','#b49cff'][Math.random()*5|0]}),380);
    clock=setInterval(()=>{ left--; arenaTip.textContent='剩余 '+left+'s'; if(left<=0){ clearInterval(timer); clearInterval(spawnT); clearInterval(clock); arenaTip.textContent='结束 '+score; }},1000);
    timer=setInterval(()=>{ if(left<=0)return; ctx.fillStyle='#0b0e18'; ctx.fillRect(0,0,320,400); balls.forEach(b=>{ b.y-=b.v; ctx.fillStyle=b.c; ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fill(); }); balls=balls.filter(b=>b.y>-40); },16);
    cleanup=()=>{clearInterval(timer);clearInterval(spawnT);clearInterval(clock);};
  }

  function playStack() {
    openArena('叠高楼 · <b id="sc">0</b>', '时机停住');
    const canvas=el('canvas',{className:'board',width:'320',height:'400'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let stack=[{x:80,w:160}], cur={x:0,w:160,dir:1}, score=0, alive=true, timer;
    const sc=()=>{document.getElementById('sc').textContent=score;};
    function draw(){ ctx.fillStyle='#0b0e18'; ctx.fillRect(0,0,320,400);
      stack.forEach((s,i)=>{ ctx.fillStyle=i%2?'#3d6b8a':'#7ad7ff'; ctx.fillRect(s.x,380-i*18,s.w,16); });
      if(alive){ ctx.fillStyle='#ffb454'; ctx.fillRect(cur.x,380-stack.length*18,cur.w,16); }
      else { ctx.fillStyle='rgba(0,0,0,.45)'; ctx.fillRect(0,0,320,400); ctx.fillStyle='#ffb454'; ctx.font='16px sans-serif'; ctx.textAlign='center'; ctx.fillText('叠了 '+score,160,200); }
    }
    timer=setInterval(()=>{ if(!alive)return; cur.x+=cur.dir*2.6; if(cur.x<=0||cur.x+cur.w>=320) cur.dir*=-1; draw(); },16);
    canvas.addEventListener('pointerdown',()=>{
      if(!alive){ stack=[{x:80,w:160}]; cur={x:0,w:160,dir:1}; score=0; alive=true; sc(); return; }
      const prev=stack[stack.length-1]; const left=Math.max(cur.x,prev.x), right=Math.min(cur.x+cur.w,prev.x+prev.w); const w=right-left;
      if(w<=4){ alive=false; SETBEST('stack',score); draw(); return; }
      stack.push({x:left,w}); cur={x:0,w,dir:1}; score++; sc(); SETBEST('stack',score); if(stack.length>16) stack.shift();
    });
    cleanup=()=>clearInterval(timer); draw();
  }

  function playColor() {
    openArena('找色差 · <b id="sc">0</b>', '点不一样的那块');
    const set=msgBox(); let level=1;
    const grid=el('div',{className:'grid-btns'}); arenaBody.appendChild(grid);
    function round(){
      const n=Math.min(2+Math.floor(level/2),6); grid.style.gridTemplateColumns=`repeat(${n},1fr)`; grid.style.width='min(100%,320px)';
      const base=`hsl(${Math.random()*360|0} 70% 55%)`; const diff=`hsl(${Math.random()*360|0} 70% ${Math.max(30,55-level)}%)`;
      const odd=Math.random()*(n*n)|0; grid.innerHTML='';
      for(let i=0;i<n*n;i++){ const b=el('button',{className:'cell',type:'button',style:`background:${i===odd?diff:base}`});
        b.onclick=()=>{ if(i===odd){ level++; document.getElementById('sc').textContent=level-1; SETBEST('color',level-1); set('下一关'); round(); } else set('错了',true); };
        grid.appendChild(b); }
    }
    round();
  }

  function playSudoku() {
    openArena('数独 4×4', '填满唯一解');
    const set=msgBox();
    const puzzle=[1,0,0,4, 0,4,1,0, 0,3,4,0, 4,0,0,2];
    const board=puzzle.slice();
    const grid=el('div',{className:'grid-btns g4'}); arenaBody.appendChild(grid);
    let sel=-1;
    function draw(){ grid.innerHTML=''; board.forEach((v,i)=>{ const fixed=puzzle[i]>0; const b=el('button',{className:'cell'+(sel===i?' on':'')+(fixed?' ok':''),type:'button',text:v||''});
      b.onclick=()=>{ if(fixed)return; sel=i; draw(); }; grid.appendChild(b); }); }
    const row=el('div',{className:'row-btns'}); arenaBody.appendChild(row);
    [1,2,3,4].forEach(n=>row.appendChild(el('button',{className:'gbtn',type:'button',text:String(n),onClick:()=>{ if(sel<0||puzzle[sel])return; board[sel]=n; draw();
      if(board.every(Boolean)){ const ok=[0,1,2,3].every(r=>new Set(board.slice(r*4,r*4+4)).size===4) && [0,1,2,3].every(c=>new Set([0,1,2,3].map(r=>board[r*4+c])).size===4); if(ok){ SETBEST('sudoku',BEST('sudoku')+1); set('完成'); } else set('有冲突',true);} }})));
    draw();
  }

  function playAim() {
    openArena('投篮 · <b id="sc">0</b>', '松手出手 · 对准篮筐');
    const canvas=el('canvas',{className:'board',width:'320',height:'400'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let ball=null, score=0, pulling=false, sx=0,sy=0, timer;
    canvas.addEventListener('pointerdown',e=>{ const r=canvas.getBoundingClientRect(); pulling=true; sx=((e.clientX-r.left)/r.width)*320; sy=((e.clientY-r.top)/r.height)*400; ball={x:160,y:360,vx:0,vy:0}; });
    canvas.addEventListener('pointerup',e=>{ if(!pulling||!ball)return; pulling=false; const r=canvas.getBoundingClientRect(); const x=((e.clientX-r.left)/r.width)*320, y=((e.clientY-r.top)/r.height)*400; ball.vx=(sx-x)*.18; ball.vy=(sy-y)*.18; });
    timer=setInterval(()=>{
      ctx.fillStyle='#0b0e18'; ctx.fillRect(0,0,320,400);
      ctx.strokeStyle='#ffb454'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(160,70,22,0,Math.PI*2); ctx.stroke();
      ctx.fillStyle='#3d6b8a'; ctx.fillRect(148,90,24,8);
      if(ball){ ball.vy+=.28; ball.x+=ball.vx; ball.y+=ball.vy; ctx.fillStyle='#ff6b9d'; ctx.beginPath(); ctx.arc(ball.x,ball.y,10,0,Math.PI*2); ctx.fill();
        if(Math.hypot(ball.x-160,ball.y-70)<18 && ball.vy>0){ score++; document.getElementById('sc').textContent=score; SETBEST('aim',score); ball=null; }
        if(ball && (ball.y>420||ball.x<-20||ball.x>340)) ball=null;
      }
    },16);
    cleanup=()=>clearInterval(timer);
  }

  function playDodge() {
    openArena('躲避 · <b id="sc">0</b>', '左右躲开陨石');
    const canvas=el('canvas',{className:'board',width:'320',height:'400'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let x=150, rocks=[], score=0, alive=true, timer, spawn;
    const move=cx=>{const r=canvas.getBoundingClientRect(); x=((cx-r.left)/r.width)*320-18; x=Math.max(0,Math.min(284,x));};
    canvas.addEventListener('pointermove',e=>move(e.clientX)); canvas.addEventListener('pointerdown',e=>move(e.clientX));
    spawn=setInterval(()=>{ if(alive) rocks.push({x:Math.random()*290,y:-20,s:14+Math.random()*16,v:2.2+Math.random()*2.5}); },420);
    timer=setInterval(()=>{
      if(!alive)return; score++; document.getElementById('sc').textContent=score; SETBEST('dodge',score);
      ctx.fillStyle='#0b0e18'; ctx.fillRect(0,0,320,400);
      ctx.fillStyle='#7ad7ff'; ctx.fillRect(x,360,36,20);
      rocks.forEach(r=>{ r.y+=r.v; ctx.fillStyle='#ff6b9d'; ctx.beginPath(); ctx.arc(r.x+r.s/2,r.y+r.s/2,r.s/2,0,Math.PI*2); ctx.fill();
        if(r.y+r.s>360&&r.x<x+36&&r.x+r.s>x){ alive=false; clearInterval(timer); clearInterval(spawn); SETBEST('dodge',score); }
      });
      rocks=rocks.filter(r=>r.y<420);
      if(!alive){ ctx.fillStyle='rgba(0,0,0,.45)'; ctx.fillRect(0,0,320,400); ctx.fillStyle='#ffb454'; ctx.font='16px sans-serif'; ctx.textAlign='center'; ctx.fillText('OVER '+score,160,200); }
    },16);
    cleanup=()=>{clearInterval(timer);clearInterval(spawn);};
  }

  function playInvader() {
    openArena('入侵者 · <b id="sc">0</b>', '拖动射击 · 清光');
    const canvas=el('canvas',{className:'board',width:'320',height:'400'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let px=140, aliens=[], shots=[], score=0, dir=1, timer, shootT=0;
    for(let r=0;r<3;r++) for(let c=0;c<7;c++) aliens.push({x:20+c*40,y:30+r*32,live:true});
    const move=cx=>{const r=canvas.getBoundingClientRect(); px=((cx-r.left)/r.width)*320-18; px=Math.max(0,Math.min(284,px));};
    canvas.addEventListener('pointermove',e=>move(e.clientX));
    canvas.addEventListener('pointerdown',e=>{ move(e.clientX); if(performance.now()-shootT>220){ shots.push({x:px+16,y:350}); shootT=performance.now(); } });
    timer=setInterval(()=>{
      ctx.fillStyle='#0b0e18'; ctx.fillRect(0,0,320,400);
      let hitEdge=false; aliens.forEach(a=>{ if(!a.live)return; a.x+=dir*0.7; if(a.x<8||a.x>292) hitEdge=true; });
      if(hitEdge){ dir*=-1; aliens.forEach(a=>{ if(a.live) a.y+=12; }); }
      shots.forEach(s=>s.y-=6); shots=shots.filter(s=>s.y>0);
      shots.forEach(s=>aliens.forEach(a=>{ if(a.live&&s.x>a.x&&s.x<a.x+24&&s.y>a.y&&s.y<a.y+18){ a.live=false; s.y=-9; score+=10; document.getElementById('sc').textContent=score; SETBEST('invader',score);} }));
      aliens.forEach(a=>{ if(a.live){ ctx.fillStyle='#6dffa8'; ctx.fillRect(a.x,a.y,24,16);} });
      shots.forEach(s=>{ ctx.fillStyle='#ffb454'; ctx.fillRect(s.x,s.y,3,10); });
      ctx.fillStyle='#7ad7ff'; ctx.fillRect(px,360,36,12);
      if(aliens.every(a=>!a.live)){ clearInterval(timer); SETBEST('invader',score+50); document.getElementById('sc').textContent=score+50; arenaTip.textContent='全灭！'; }
      if(aliens.some(a=>a.live&&a.y>340)){ clearInterval(timer); arenaTip.textContent='被入侵'; }
    },16);
    cleanup=()=>clearInterval(timer);
  }

  function playRunner() {
    openArena('跑酷 · <b id="sc">0</b>', '点跳跃');
    const canvas=el('canvas',{className:'board',width:'320',height:'240'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let y=160, vy=0, on=true, obs=[], score=0, alive=true, timer, frame=0;
    canvas.addEventListener('pointerdown',()=>{ if(!alive){ y=160;vy=0;obs=[];score=0;alive=true;frame=0; clearInterval(timer); timer=setInterval(tick,16); return;} if(on){ vy=-7.2; on=false; } });
    function tick(){
      if(!alive)return; frame++; vy+=0.35; y+=vy; if(y>=160){ y=160; vy=0; on=true; }
      if(frame%70===0) obs.push({x:320,w:18+Math.random()*16});
      obs.forEach(o=>o.x-=4); obs=obs.filter(o=>o.x>-40);
      score=frame>>2; document.getElementById('sc').textContent=score;
      for(const o of obs) if(o.x<50&&o.x+o.w>30&&y>140){ alive=false; SETBEST('runner',score); }
      ctx.fillStyle='#0b0e18'; ctx.fillRect(0,0,320,240);
      ctx.fillStyle='#3d6b8a'; ctx.fillRect(0,180,320,60);
      ctx.fillStyle='#7ad7ff'; ctx.fillRect(30,y,20,20);
      obs.forEach(o=>{ ctx.fillStyle='#ff6b9d'; ctx.fillRect(o.x,160,o.w,20); });
      if(!alive){ ctx.fillStyle='rgba(0,0,0,.45)'; ctx.fillRect(0,0,320,240); ctx.fillStyle='#ffb454'; ctx.font='14px sans-serif'; ctx.textAlign='center'; ctx.fillText('再点重来 · '+score,160,110); }
    }
    timer=setInterval(tick,16); cleanup=()=>clearInterval(timer);
  }

  function playTap10() {
    openArena('狂点 · <b id="sc">0</b>', '10 秒内狂点');
    const set=msgBox(); let n=0, left=10, started=false;
    const btn=el('button',{className:'gbtn wide amber',type:'button',text:'开始后点我',style:'min-height:140px'}); arenaBody.appendChild(btn);
    let clock;
    btn.onclick=()=>{
      if(!started){ started=true; btn.textContent='点！'; clock=setInterval(()=>{ left--; arenaTip.textContent='剩余 '+left+'s'; if(left<=0){ clearInterval(clock); SETBEST('tap10',n); set('结束 '+n); btn.textContent='再来'; started=false; left=10; n=0; }},1000); return; }
      if(left<=0){ document.getElementById('sc').textContent=0; return; }
      n++; document.getElementById('sc').textContent=n;
    };
    cleanup=()=>{if(clock)clearInterval(clock);};
  }

  function playStopClk() {
    openArena('停表', '尽量停在 3.00 秒');
    const set=msgBox(); const show=el('div',{className:'msg',style:'font-size:42px;font-family:IBM Plex Mono,monospace',text:'0.00'}); arenaBody.appendChild(show);
    let t0=0, run=false, raf;
    const btn=el('button',{className:'gbtn amber wide',type:'button',text:'开始'}); arenaBody.appendChild(btn);
    const loop=()=>{ if(!run)return; show.textContent=((performance.now()-t0)/1000).toFixed(2); raf=requestAnimationFrame(loop); };
    btn.onclick=()=>{
      if(!run){ run=true; t0=performance.now(); btn.textContent='停！'; loop(); return; }
      run=false; cancelAnimationFrame(raf); const v=+show.textContent; const err=Math.abs(v-3); set('误差 '+err.toFixed(2)+'s'); const best=BEST('stopclk'); if(!best||err<best||best===0) SETBEST('stopclk', Math.round(err*100)/100); btn.textContent='再来';
    };
    cleanup=()=>cancelAnimationFrame(raf);
  }

  function playHold() {
    openArena('长按', '按住松开尽量靠近 2 秒');
    const set=msgBox(); const show=el('div',{className:'msg',style:'font-size:36px',text:'按住…'}); arenaBody.appendChild(show);
    const btn=el('button',{className:'gbtn amber wide',type:'button',text:'按住不放',style:'min-height:100px'}); arenaBody.appendChild(btn);
    let t0=0;
    btn.addEventListener('pointerdown',e=>{ e.preventDefault(); t0=performance.now(); show.textContent='计时中'; });
    btn.addEventListener('pointerup',()=>{ if(!t0)return; const s=(performance.now()-t0)/1000; const err=Math.abs(s-2); show.textContent=s.toFixed(2)+'s'; set('误差 '+err.toFixed(2)); const best=BEST('hold'); if(!best||err<best) SETBEST('hold',Math.round(err*100)/100); t0=0; });
  }

  function playFlip() {
    openArena('抛硬币 · <b id="sc">0</b>', '猜正反连胜');
    const set=msgBox(); const show=el('div',{className:'msg',style:'font-size:48px',text:'🪙'}); arenaBody.appendChild(show);
    let streak=0; const row=el('div',{className:'row-btns'}); arenaBody.appendChild(row);
    ['正面','反面'].forEach((lab,i)=>row.appendChild(el('button',{className:'gbtn',type:'button',text:lab,onClick:()=>{
      const r=Math.random()<.5?0:1; show.textContent=r?'⚪':'⚫';
      if(r===i){ streak++; document.getElementById('sc').textContent=streak; SETBEST('flip',streak); set('对！连胜 '+streak); }
      else { streak=0; document.getElementById('sc').textContent=0; set('错了',true); }
    }})));
  }

  function playHiLo() {
    openArena('比大小 · <b id="sc">0</b>', '下一张更大还是更小');
    const set=msgBox(); let card=1+(Math.random()*13|0), score=0;
    const show=el('div',{className:'msg',style:'font-size:48px',text:String(card)}); arenaBody.appendChild(show);
    const row=el('div',{className:'row-btns'}); arenaBody.appendChild(row);
    const go=hi=>{ const n=1+(Math.random()*13|0); const ok=hi?n>=card:n<=card; show.textContent=String(n); card=n;
      if(ok){ score++; document.getElementById('sc').textContent=score; SETBEST('hilo',score); set('继续'); } else { set('断了 · '+score,true); score=0; document.getElementById('sc').textContent=0; } };
    row.appendChild(el('button',{className:'gbtn',type:'button',text:'更小',onClick:()=>go(false)}));
    row.appendChild(el('button',{className:'gbtn amber',type:'button',text:'更大',onClick:()=>go(true)}));
  }

  function playStroop() {
    openArena('色词 · <b id="sc">0</b>', '按文字的颜色点，别看字');
    const set=msgBox(); const colors=[{n:'红',c:'#ff6b9d'},{n:'蓝',c:'#7ad7ff'},{n:'绿',c:'#6dffa8'},{n:'黄',c:'#ffb454'}];
    let score=0, ink, word;
    const show=el('div',{className:'msg',style:'font-size:40px;font-weight:700'}); arenaBody.appendChild(show);
    const row=el('div',{className:'row-btns'}); arenaBody.appendChild(row);
    function next(){ ink=colors[Math.random()*4|0]; word=colors[Math.random()*4|0]; show.textContent=word.n; show.style.color=ink.c; set('点「'+ink.n+'」色'); }
    colors.forEach(col=>row.appendChild(el('button',{className:'gbtn',type:'button',text:col.n,style:`border-color:${col.c};color:${col.c}`,onClick:()=>{
      if(col.n===ink.n){ score++; document.getElementById('sc').textContent=score; SETBEST('stroop',score); next(); }
      else { set('错 · 断了',true); score=0; document.getElementById('sc').textContent=0; next(); }
    }})));
    next();
  }

  function playMath() {
    openArena('速算 · <b id="sc">0</b>', '30 秒口算');
    const set=msgBox(); let score=0, left=30, a=0,b=0,op='+', ans=0;
    const show=el('div',{className:'msg',style:'font-size:28px'}); arenaBody.appendChild(show);
    const row=el('div',{className:'grid-btns g2',style:'width:260px'}); arenaBody.appendChild(row);
    function make(){ a=1+(Math.random()*9|0); b=1+(Math.random()*9|0); op=Math.random()<.5?'+':'×'; ans=op==='+'?a+b:a*b; show.textContent=a+' '+op+' '+b+' = ?';
      const opts=new Set([ans]); while(opts.size<4) opts.add(ans+(-3+(Math.random()*7|0)));
      row.innerHTML=''; [...opts].sort(()=>Math.random()-.5).forEach(v=>row.appendChild(el('button',{className:'cell',type:'button',text:String(v),style:'aspect-ratio:auto;min-height:52px',onClick:()=>{
        if(left<=0)return; if(v===ans){ score++; document.getElementById('sc').textContent=score; SETBEST('math',score); } else set('不对',true); make();
      }}))); }
    const clock=setInterval(()=>{ left--; arenaTip.textContent='剩余 '+left+'s'; if(left<=0){ clearInterval(clock); set('结束 '+score); }},1000);
    cleanup=()=>clearInterval(clock); make();
  }

  function playScramble() {
    openArena('单词还原 · <b id="sc">0</b>', '把乱序字母排回来');
    const set=msgBox(); const pool=['arcade','signal','neon','pixel','server','phone','caddy','orbit','pulse','glow'];
    let word='', score=0;
    const show=el('div',{className:'msg',style:'font-size:26px;letter-spacing:.2em'}); arenaBody.appendChild(show);
    const inp=el('input',{style:'width:min(100%,300px);padding:14px;border-radius:12px;border:1px solid var(--line);background:#0b0e18;color:var(--ink);font:inherit;font-size:18px',autocomplete:'off'}); arenaBody.appendChild(inp);
    const btn=el('button',{className:'gbtn amber',type:'button',text:'提交'}); arenaBody.appendChild(btn);
    function next(){ word=pool[Math.random()*pool.length|0]; let s=word.split(''); for(let i=0;i<20;i++){ const a=Math.random()*s.length|0,b=Math.random()*s.length|0; [s[a],s[b]]=[s[b],s[a]]; } show.textContent=s.join(' '); inp.value=''; }
    const go=()=>{ if(inp.value.trim().toLowerCase()===word){ score++; document.getElementById('sc').textContent=score; SETBEST('scramble',score); set('对'); next(); } else set('再想想',true); };
    btn.onclick=go; inp.addEventListener('keydown',e=>{ if(e.key==='Enter') go(); }); next();
  }

  function playMatch3() {
    openArena('三消 · <b id="sc">0</b>', '点相邻同色交换 · 消三连');
    const set=msgBox(); const N=6, C=['#7ad7ff','#ffb454','#ff6b9d','#6dffa8','#b49cff'];
    let board=Array(N*N).fill(0).map(()=>Math.random()*C.length|0), sel=-1, score=0;
    const grid=el('div',{className:'grid-btns',style:`grid-template-columns:repeat(${N},1fr);width:min(100%,320px)`}); arenaBody.appendChild(grid);
    function fall(){ for(let c=0;c<N;c++){ const col=[]; for(let r=N-1;r>=0;r--) if(board[r*N+c]>=0) col.push(board[r*N+c]); while(col.length<N) col.push(Math.random()*C.length|0); for(let r=0;r<N;r++) board[(N-1-r)*N+c]=col[r]; } }
    function clear(){ const mark=Array(N*N).fill(false); let any=false;
      for(let r=0;r<N;r++) for(let c=0;c<N-2;c++){ const i=r*N+c; if(board[i]===board[i+1]&&board[i]===board[i+2]){ mark[i]=mark[i+1]=mark[i+2]=true; any=true; } }
      for(let c=0;c<N;c++) for(let r=0;r<N-2;r++){ const i=r*N+c; if(board[i]===board[i+N]&&board[i]===board[i+2*N]){ mark[i]=mark[i+N]=mark[i+2*N]=true; any=true; } }
      if(!any)return false; mark.forEach((m,i)=>{ if(m){ board[i]=-1; score+=10; }}); document.getElementById('sc').textContent=score; SETBEST('match3',score); fall(); return true; }
    function draw(){ grid.innerHTML=''; board.forEach((v,i)=>{ const b=el('button',{className:'cell'+(sel===i?' on':''),type:'button',style:`background:${C[v]}55;border-color:${C[v]}`});
      b.onclick=()=>{ if(sel<0){ sel=i; draw(); return; } const ax=sel%N,ay=sel/N|0,bx=i%N,by=i/N|0; if(Math.abs(ax-bx)+Math.abs(ay-by)===1){ [board[sel],board[i]]=[board[i],board[sel]]; sel=-1; let n=0; while(clear()&&n++<6){} draw(); } else { sel=i; draw(); } };
      grid.appendChild(b); }); }
    draw();
  }

  function playPeg() {
    openArena('跳棋孔明', '跳吃 · 留一子');
    const set=msgBox();
    const map=[
      -1,-1,1,1,1,-1,-1,
      -1,-1,1,1,1,-1,-1,
      1,1,1,1,1,1,1,
      1,1,1,0,1,1,1,
      1,1,1,1,1,1,1,
      -1,-1,1,1,1,-1,-1,
      -1,-1,1,1,1,-1,-1,
    ];
    let board=map.slice(), sel=-1;
    const grid=el('div',{className:'grid-btns',style:'grid-template-columns:repeat(7,1fr);width:min(100%,320px)'}); arenaBody.appendChild(grid);
    function left(){ return board.filter(v=>v===1).length; }
    function draw(){ grid.innerHTML=''; board.forEach((v,i)=>{
      if(v<0){ grid.appendChild(el('div')); return; }
      const b=el('button',{className:'cell'+(sel===i?' on':v===0?'':' ok'),type:'button',text:v===1?'●':''});
      b.onclick=()=>{
        if(sel<0){ if(v===1){ sel=i; draw(); } return; }
        const sx=sel%7,sy=sel/7|0,x=i%7,y=i/7|0, mx=(sx+x)/2|0, my=(sy+y)/2|0, mid=my*7+mx;
        if(v===0 && Math.abs(sx-x)+Math.abs(sy-y)===4 && (sx===x||sy===y) && board[mid]===1){
          board[sel]=0; board[mid]=0; board[i]=1; sel=-1; draw();
          if(left()===1){ SETBEST('peg',BEST('peg')+1); set('完美'); }
        } else { sel=v===1?i:-1; draw(); }
      }; grid.appendChild(b);
    }); arenaTip.textContent='剩余 '+left(); }
    draw();
  }

  function playOthello() {
    openArena('黑白棋', '你是蓝 · 6×6');
    const set=msgBox(); const N=6; let board=Array(N*N).fill(0); board[14]=board[21]=1; board[15]=board[20]=2;
    const grid=el('div',{className:'grid-btns',style:`grid-template-columns:repeat(${N},1fr);width:min(100%,320px)`}); arenaBody.appendChild(grid);
    const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    function flips(i,p){ const x=i%N,y=i/N|0, out=[]; if(board[i])return out;
      for(const [dx,dy] of dirs){ const line=[]; let cx=x+dx,cy=y+dy; while(cx>=0&&cy>=0&&cx<N&&cy<N){ const v=board[cy*N+cx]; if(!v){line.length=0;break;} if(v===p)break; line.push(cy*N+cx); cx+=dx;cy+=dy; }
        if(cx>=0&&cy>=0&&cx<N&&cy<N&&board[cy*N+cx]===p) out.push(...line); }
      return out; }
    function moves(p){ return [...Array(N*N).keys()].filter(i=>flips(i,p).length); }
    function place(i,p){ const f=flips(i,p); if(!f.length)return false; board[i]=p; f.forEach(j=>board[j]=p); return true; }
    function draw(){ grid.innerHTML=''; board.forEach((v,i)=>{ const b=el('button',{className:'cell'+(v===1?' on':v===2?' bad':''),type:'button',text:v?'●':''});
      b.onclick=()=>{ if(!place(i,1))return; const m2=moves(2); if(m2.length) place(m2[Math.random()*m2.length|0],2); draw();
        if(!moves(1).length&&!moves(2).length){ const y=board.filter(v=>v===1).length, a=board.filter(v=>v===2).length; if(y>a){ SETBEST('othello',BEST('othello')+1); set('你赢 '+y+':'+a); } else set((y===a?'平':'AI 赢')+' '+y+':'+a, y<=a); }
      }; grid.appendChild(b); }); }
    draw();
  }

  function playDoodle() {
    openArena('跳跳 · <b id="sc">0</b>', '左右倾斜 · 点左右半屏');
    const canvas=el('canvas',{className:'board',width:'320',height:'400'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let x=150,y=300,vx=0,vy=0, plats=[], score=0, alive=true, timer, cam=0;
    for(let i=0;i<8;i++) plats.push({x:Math.random()*240,y:380-i*50});
    canvas.addEventListener('pointerdown',e=>{ const r=canvas.getBoundingClientRect(); vx=((e.clientX-r.left)/r.width<.5)?-3.2:3.2; });
    timer=setInterval(()=>{
      if(!alive)return; vy+=0.25; x+=vx; y+=vy; if(x<0)x=300; if(x>300)x=0;
      if(vy>0) plats.forEach(p=>{ if(y+12>p.y&&y+12<p.y+10&&x+12>p.x&&x<p.x+70){ vy=-7.5; } });
      if(y<180){ const d=180-y; y=180; cam+=d; plats.forEach(p=>p.y+=d); score+=d|0; document.getElementById('sc').textContent=score; SETBEST('doodle',score); }
      plats=plats.filter(p=>p.y<420); while(plats.length<8) plats.push({x:Math.random()*240,y:plats.reduce((m,p)=>Math.min(m,p.y),999)-50-Math.random()*20});
      if(y>420){ alive=false; clearInterval(timer); SETBEST('doodle',score); }
      ctx.fillStyle='#0b0e18'; ctx.fillRect(0,0,320,400);
      plats.forEach(p=>{ ctx.fillStyle='#3d6b8a'; ctx.fillRect(p.x,p.y,70,8); });
      ctx.fillStyle='#ffb454'; ctx.beginPath(); ctx.arc(x+10,y+6,10,0,Math.PI*2); ctx.fill();
    },16);
    cleanup=()=>clearInterval(timer);
  }

  function playBounce() {
    openArena('弹球续命 · <b id="sc">0</b>', '拖挡板 · 别掉');
    const canvas=el('canvas',{className:'board',width:'320',height:'400'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let px=120, ball={x:160,y:200,vx:2.4,vy:-2.8}, score=0, alive=true, timer;
    const move=cx=>{const r=canvas.getBoundingClientRect(); px=((cx-r.left)/r.width)*320-40; px=Math.max(0,Math.min(240,px));};
    canvas.addEventListener('pointermove',e=>move(e.clientX)); canvas.addEventListener('pointerdown',e=>move(e.clientX));
    timer=setInterval(()=>{
      if(!alive)return; ball.x+=ball.vx; ball.y+=ball.vy;
      if(ball.x<8||ball.x>312) ball.vx*=-1; if(ball.y<8) ball.vy=Math.abs(ball.vy);
      if(ball.y>360&&ball.x>px&&ball.x<px+80){ ball.vy=-Math.abs(ball.vy); ball.vx+=(ball.x-(px+40))/40; score++; document.getElementById('sc').textContent=score; SETBEST('bounce',score); }
      if(ball.y>410){ alive=false; clearInterval(timer); SETBEST('bounce',score); }
      ctx.fillStyle='#0b0e18'; ctx.fillRect(0,0,320,400);
      ctx.fillStyle='#7ad7ff'; ctx.fillRect(px,370,80,10);
      ctx.fillStyle='#ffb454'; ctx.beginPath(); ctx.arc(ball.x,ball.y,7,0,Math.PI*2); ctx.fill();
    },16);
    cleanup=()=>clearInterval(timer);
  }

  function playShrink() {
    openArena('收圈 · <b id="sc">0</b>', '圈缩到合适时点');
    const set=msgBox(); const canvas=el('canvas',{className:'board',width:'280',height:'280'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let r=120, score=0, timer, target=40+Math.random()*40;
    function draw(){ ctx.fillStyle='#0b0e18'; ctx.fillRect(0,0,280,280); ctx.strokeStyle='#3d6b8a'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(140,140,target,0,Math.PI*2); ctx.stroke(); ctx.strokeStyle='#7ad7ff'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(140,140,r,0,Math.PI*2); ctx.stroke(); }
    timer=setInterval(()=>{ r-=1.2; if(r<8){ r=120; target=40+Math.random()*40; set('错过',true); } draw(); },16);
    canvas.addEventListener('pointerdown',()=>{ const err=Math.abs(r-target); if(err<10){ score++; document.getElementById('sc').textContent=score; SETBEST('shrink',score); set('好！'); r=120; target=40+Math.random()*40; } else set('偏了',true); });
    cleanup=()=>clearInterval(timer); draw();
  }

  function playClicker() {
    openArena('点击器 · <b id="sc">0</b>', '20 秒尽量点 · 可买加成');
    const set=msgBox(); let n=0, left=20, power=1;
    const btn=el('button',{className:'gbtn wide amber',type:'button',text:'点我 +1',style:'min-height:110px'}); arenaBody.appendChild(btn);
    const buy=el('button',{className:'gbtn',type:'button',text:'花 15 升级点击'}); arenaBody.appendChild(buy);
    btn.onclick=()=>{ if(left<=0)return; n+=power; document.getElementById('sc').textContent=n; SETBEST('clicker',n); };
    buy.onclick=()=>{ if(n>=15){ n-=15; power++; btn.textContent='点我 +'+power; document.getElementById('sc').textContent=n; set('升级 ×'+power); } else set('不够',true); };
    const clock=setInterval(()=>{ left--; arenaTip.textContent='剩余 '+left+'s'; if(left<=0){ clearInterval(clock); SETBEST('clicker',n); set('结束 '+n); }},1000);
    cleanup=()=>clearInterval(clock);
  }

  function playSort() {
    openArena('排序 · <b id="sc">0</b>', '从小到大点');
    const set=msgBox(); let level=1;
    const grid=el('div',{className:'grid-btns g3',style:'width:260px'}); arenaBody.appendChild(grid);
    function round(){ const count=Math.min(3+level,9); let nums=[...Array(count)].map((_,i)=>i+1).sort(()=>Math.random()-.5); let need=1; grid.innerHTML='';
      nums.forEach(v=>{ const b=el('button',{className:'cell',type:'button',text:String(v),style:'aspect-ratio:auto;min-height:56px'});
        b.onclick=()=>{ if(v!==need){ set('错序',true); round(); return; } b.classList.add('gone'); need++; if(need>count){ document.getElementById('sc').textContent=level; SETBEST('sort',level); level++; set('下一关'); round(); } };
        grid.appendChild(b); }); }
    round();
  }

  function playQuiz() {
    openArena('冷知识 · <b id="sc">0</b>', '选一个');
    const set=msgBox();
    const Q=[
      ['地球上最大的洋？',['太平洋','大西洋','印度洋'],0],
      ['HTTP 默认端口？',['80','443','22'],0],
      ['1 字节有几位？',['8','16','4'],0],
      ['月亮绕地球约几天？',['27','7','365'],0],
      ['Tailscale 基于？',['WireGuard','OpenVPN','IPSec'],0],
      ['Android 内核？',['Linux','Windows','BSD'],0],
    ];
    let i=0, score=0;
    const show=el('div',{className:'msg',style:'font-size:16px;line-height:1.4'}); arenaBody.appendChild(show);
    const row=el('div',{className:'gate-actions',style:'width:min(100%,320px)'}); arenaBody.appendChild(row);
    function round(){ if(i>=Q.length){ set('答完 · '+score); return; } const [q,opts,ans]=Q[i]; show.textContent=q; row.innerHTML='';
      opts.forEach((o,idx)=>row.appendChild(el('button',{type:'button',text:o,onClick:()=>{ if(idx===ans){ score++; document.getElementById('sc').textContent=score; SETBEST('quiz',score); set('对'); } else set('错',true); i++; round(); }}))); }
    round();
  }

  function playWordle() {
    openArena('猜词 5 字母', '提交试错 · 最多 6 次');
    const set=msgBox(); const words=['NEONX','PIXEL','GLOWY','ORBIX','PULSE','ARCAD','SIGNAL'.slice(0,5),'PHONE','CLOUD','LINUX'];
    const word=(words[Math.random()*words.length|0]).toUpperCase();
    let tries=0; const box=el('div',{className:'msg',style:'font-family:IBM Plex Mono,monospace;line-height:1.6'}); arenaBody.appendChild(box);
    const inp=el('input',{maxlength:'5',style:'width:180px;padding:12px;border-radius:12px;border:1px solid var(--line);background:#0b0e18;color:var(--ink);font:inherit;text-transform:uppercase;letter-spacing:.2em;text-align:center'}); arenaBody.appendChild(inp);
    const btn=el('button',{className:'gbtn amber',type:'button',text:'提交'}); arenaBody.appendChild(btn);
    const go=()=>{ const g=inp.value.trim().toUpperCase(); if(g.length!==5){ set('要 5 个字母',true); return; } tries++;
      let line=''; for(let i=0;i<5;i++){ const ch=g[i]; line+= ch===word[i]?('['+ch+']') : word.includes(ch)?('('+ch+')') : ch; line+=' '; }
      box.textContent=(box.textContent?box.textContent+'\n':'')+line; inp.value='';
      if(g===word){ SETBEST('wordle',Math.max(0,7-tries)); set('中了'); }
      else if(tries>=6) set('是 '+word,true); };
    btn.onclick=go; inp.addEventListener('keydown',e=>{ if(e.key==='Enter') go(); });
  }

  function playDigits() {
    openArena('记数字 · <b id="sc">0</b>', '看一眼再复述');
    const set=msgBox(); let len=3, showing=false;
    const show=el('div',{className:'msg',style:'font-size:32px;letter-spacing:.2em;font-family:IBM Plex Mono,monospace'}); arenaBody.appendChild(show);
    const inp=el('input',{inputmode:'numeric',style:'width:min(100%,280px);padding:14px;border-radius:12px;border:1px solid var(--line);background:#0b0e18;color:var(--ink);font:inherit;font-size:20px;text-align:center'}); arenaBody.appendChild(inp);
    const btn=el('button',{className:'gbtn amber',type:'button',text:'显示'}); arenaBody.appendChild(btn);
    let secret='';
    btn.onclick=()=>{
      if(!showing){ secret=''+Math.random().toString().slice(2,2+len); show.textContent=secret; inp.value=''; showing=true; btn.textContent='隐藏并输入'; setTimeout(()=>{ show.textContent='?'.repeat(len); btn.textContent='提交'; },800+len*200); return; }
      if(btn.textContent.startsWith('隐藏')){ show.textContent='?'.repeat(len); btn.textContent='提交'; return; }
      if(inp.value.trim()===secret){ document.getElementById('sc').textContent=len; SETBEST('digits',len); len++; set('加长！'); showing=false; btn.textContent='显示'; show.textContent=''; }
      else { set('错了',true); showing=false; btn.textContent='再来'; }
    };
  }

  function playPairsNum() {
    openArena('数字对对碰 · <b id="sc">0</b>', '翻出相同数字');
    const set=msgBox(); const vals=[1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8].sort(()=>Math.random()-.5);
    let cards=vals.map(v=>({v,open:false,done:false})), first=null, lock=false, moves=0;
    const grid=el('div',{className:'grid-btns g4'}); arenaBody.appendChild(grid);
    function draw(){ grid.innerHTML=''; cards.forEach((c,i)=>{ const b=el('button',{className:'cell'+(c.done?' ok':''),type:'button',text:(c.open||c.done)?String(c.v):'?'});
      b.onclick=()=>{ if(lock||c.open||c.done)return; c.open=true; moves++; document.getElementById('sc').textContent=moves; draw();
        if(first===null){ first=i; return; } lock=true;
        if(cards[first].v===c.v){ cards[first].done=c.done=true; first=null; lock=false; draw(); if(cards.every(x=>x.done)){ SETBEST('pairsn',Math.max(0,100-moves)); set('完成'); } }
        else setTimeout(()=>{ cards[first].open=c.open=false; first=null; lock=false; draw(); },400);
      }; grid.appendChild(b); }); }
    draw();
  }


  function toolShell(title, tip) {
    openArena(title, tip);
    const box = el('div', { className: 'tool' });
    arenaBody.appendChild(box);
    return box;
  }
  function copyText(t) {
    const s = String(t ?? '');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).catch(() => {});
    }
  }

  function playCalc() {
    const box = toolShell('计算器', '点按运算');
    const out = el('div', { className: 'out big', text: '0' });
    let cur = '0', fresh = true;
    const set = (v) => { cur = v; out.textContent = v; };
    const keys = ['7','8','9','/','4','5','6','*','1','2','3','-','0','.','=','+','C','←'];
    const grid = el('div', { className: 'row' });
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(4, 1fr)';
    keys.forEach(k => {
      const b = el('button', { className: 'gbtn', type: 'button', text: k });
      b.onclick = () => {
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
      };
      grid.appendChild(b);
    });
    box.append(out, grid);
  }

  function playTimer() {
    const box = toolShell('倒计时', '到点震动提醒（若支持）');
    let left = 5 * 60, timer = null, running = false;
    const out = el('div', { className: 'out big', text: '05:00' });
    const fmt = (n) => String(n).padStart(2, '0');
    const paint = () => { out.textContent = fmt((left / 60) | 0) + ':' + fmt(left % 60); };
    const stop = () => { clearInterval(timer); timer = null; running = false; };
    const row = el('div', { className: 'row' });
    [['1分',60],['5分',300],['10分',600],['25分',1500]].forEach(([lab, sec]) => {
      const b = el('button', { className: 'gbtn', type: 'button', text: lab });
      b.onclick = () => { stop(); left = sec; paint(); };
      row.appendChild(b);
    });
    const controls = el('div', { className: 'row' });
    const go = el('button', { className: 'gbtn sp', type: 'button', text: '开始' });
    go.onclick = () => {
      if (running) { stop(); go.textContent = '开始'; return; }
      running = true; go.textContent = '暂停';
      timer = setInterval(() => {
        left--; paint();
        if (left <= 0) {
          stop(); go.textContent = '开始'; left = 0; paint();
          try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch {}
          if (FX) FX.burst && FX.burst(innerWidth/2, innerHeight/3);
        }
      }, 1000);
    };
    const reset = el('button', { className: 'gbtn', type: 'button', text: '复位' });
    reset.onclick = () => { stop(); left = 5 * 60; paint(); go.textContent = '开始'; };
    controls.append(go, reset);
    box.append(out, row, controls);
    cleanup = () => stop();
  }

  function playPassgen() {
    const box = toolShell('密码生成', '只在本机生成，不会上传');
    const len = el('input', { type: 'number', value: '16', min: '6', max: '64' });
    const out = el('div', { className: 'out', text: '' });
    const opts = { lower: true, upper: true, num: true, sym: false };
    const chips = el('div', { className: 'chips' });
    [['lower','a-z'],['upper','A-Z'],['num','0-9'],['sym','符号']].forEach(([k, lab]) => {
      const b = el('button', { className: 'chip' + (opts[k] ? ' on' : ''), type: 'button', text: lab });
      b.onclick = () => { opts[k] = !opts[k]; b.classList.toggle('on', opts[k]); };
      chips.appendChild(b);
    });
    const gen = () => {
      const pools = { lower: 'abcdefghijklmnopqrstuvwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', num: '0123456789', sym: '!@#$%^&*-_=+' };
      let alphabet = Object.keys(opts).filter(k => opts[k]).map(k => pools[k]).join('');
      if (!alphabet) alphabet = pools.lower;
      const n = Math.max(6, Math.min(64, +len.value || 16));
      const arr = new Uint32Array(n);
      crypto.getRandomValues(arr);
      out.textContent = Array.from(arr, x => alphabet[x % alphabet.length]).join('');
    };
    const row = el('div', { className: 'row' }, [
      el('button', { className: 'gbtn sp', type: 'button', text: '生成', onClick: gen }),
      el('button', { className: 'gbtn', type: 'button', text: '复制', onClick: () => copyText(out.textContent) }),
    ]);
    box.append(el('div', {}, [el('label', { text: '长度' }), len]), chips, row, out);
    gen();
  }

  function playColorpick() {
    const box = toolShell('取色器', '点色块可复制 HEX');
    const input = el('input', { type: 'color', value: '#7dd3fc' });
    input.style.height = '52px';
    const sw = el('div', { className: 'swatch' });
    const out = el('div', { className: 'out', text: '' });
    const paint = () => {
      const hex = input.value.toUpperCase();
      const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
      sw.style.background = hex;
      out.textContent = hex + '\nrgb(' + r + ', ' + g + ', ' + b + ')';
    };
    input.oninput = paint;
    sw.onclick = () => copyText(input.value.toUpperCase());
    out.onclick = () => copyText(input.value.toUpperCase());
    box.append(input, sw, out);
    paint();
  }

  function playUnits() {
    const box = toolShell('单位换算', '长度 / 重量 / 温度');
    const kind = el('select', {}, [
      el('option', { value: 'len', text: '长度' }),
      el('option', { value: 'mass', text: '重量' }),
      el('option', { value: 'temp', text: '温度' }),
    ]);
    const inp = el('input', { type: 'number', value: '1' });
    const out = el('div', { className: 'out', text: '' });
    const calc = () => {
      const v = +inp.value;
      if (kind.value === 'len') {
        out.textContent = [
          (v) + ' m',
          (v*100).toFixed(2) + ' cm',
          (v*1000).toFixed(2) + ' mm',
          (v*3.28084).toFixed(3) + ' ft',
          (v*39.3701).toFixed(2) + ' in',
          (v/1000).toFixed(4) + ' km',
        ].join('\n');
      } else if (kind.value === 'mass') {
        out.textContent = [
          v + ' kg',
          (v*1000).toFixed(1) + ' g',
          (v*2.20462).toFixed(3) + ' lb',
          (v*35.274).toFixed(2) + ' oz',
        ].join('\n');
      } else {
        const cels = v;
        out.textContent = [
          cels + ' °C',
          ((cels*9/5)+32).toFixed(2) + ' °F',
          (cels+273.15).toFixed(2) + ' K',
        ].join('\n');
      }
    };
    kind.onchange = calc; inp.oninput = calc;
    box.append(el('div', {}, [el('label', { text: '类型' }), kind]), el('div', {}, [el('label', { text: '数值（米/千克/摄氏）' }), inp]), out);
    calc();
  }

  function playB64() {
    const box = toolShell('Base64', '编码 / 解码文本');
    const ta = el('textarea', { placeholder: '输入文本…' });
    const out = el('div', { className: 'out', text: '' });
    const enc = el('button', { className: 'gbtn sp', type: 'button', text: '编码' });
    const dec = el('button', { className: 'gbtn', type: 'button', text: '解码' });
    enc.onclick = () => {
      try { out.textContent = btoa(unescape(encodeURIComponent(ta.value))); }
      catch { out.textContent = '编码失败'; }
    };
    dec.onclick = () => {
      try { out.textContent = decodeURIComponent(escape(atob(ta.value.trim()))); }
      catch { out.textContent = '解码失败'; }
    };
    box.append(ta, el('div', { className: 'row' }, [enc, dec, el('button', { className: 'gbtn', type: 'button', text: '复制结果', onClick: () => copyText(out.textContent) })]), out);
  }

  function playJsonfmt() {
    const box = toolShell('JSON 格式化', '美化或压缩');
    const ta = el('textarea', { placeholder: '{"hello":"han666"}' });
    const out = el('div', { className: 'out', text: '' });
    const pretty = el('button', { className: 'gbtn sp', type: 'button', text: '美化' });
    const mini = el('button', { className: 'gbtn', type: 'button', text: '压缩' });
    pretty.onclick = () => { try { out.textContent = JSON.stringify(JSON.parse(ta.value), null, 2); } catch(e) { out.textContent = String(e.message || e); } };
    mini.onclick = () => { try { out.textContent = JSON.stringify(JSON.parse(ta.value)); } catch(e) { out.textContent = String(e.message || e); } };
    box.append(ta, el('div', { className: 'row' }, [pretty, mini]), out);
  }

  function playNotes() {
    const key = 'han666-notes';
    const box = toolShell('便签', '自动保存在本机');
    const ta = el('textarea', { placeholder: '写点什么…' });
    try { ta.value = localStorage.getItem(key) || ''; } catch {}
    const save = () => { try { localStorage.setItem(key, ta.value); } catch {} };
    ta.addEventListener('input', save);
    const row = el('div', { className: 'row' }, [
      el('button', { className: 'gbtn', type: 'button', text: '清空', onClick: () => { ta.value=''; save(); } }),
      el('button', { className: 'gbtn', type: 'button', text: '复制', onClick: () => copyText(ta.value) }),
    ]);
    box.append(ta, row);
    cleanup = () => save();
  }

  function playTodo() {
    const key = 'han666-todo';
    const box = toolShell('待办', '勾掉会留在本机');
    let items = [];
    try { items = JSON.parse(localStorage.getItem(key) || '[]'); } catch { items = []; }
    const list = el('div', { className: 'chips' });
    list.style.flexDirection = 'column';
    list.style.alignItems = 'stretch';
    const persist = () => localStorage.setItem(key, JSON.stringify(items));
    const draw = () => {
      list.innerHTML = '';
      items.forEach((it, idx) => {
        const b = el('button', { className: 'chip', type: 'button', text: (it.done ? '✓ ' : '○ ') + it.t });
        b.style.textAlign = 'left';
        b.style.opacity = it.done ? .55 : 1;
        b.onclick = () => { items[idx].done = !items[idx].done; persist(); draw(); };
        list.appendChild(b);
      });
    };
    const inp = el('input', { type: 'text', placeholder: '新待办…' });
    const add = el('button', { className: 'gbtn sp', type: 'button', text: '添加' });
    add.onclick = () => {
      const t = inp.value.trim(); if (!t) return;
      items.unshift({ t, done: false }); inp.value = ''; persist(); draw();
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') add.onclick(); });
    box.append(el('div', { className: 'row' }, [inp, add]), list,
      el('button', { className: 'gbtn', type: 'button', text: '清除已完成', onClick: () => { items = items.filter(x => !x.done); persist(); draw(); } }));
    draw();
  }

  function playCasefold() {
    const box = toolShell('大小写转换', '文本处理');
    const ta = el('textarea', { placeholder: 'Hello Han666' });
    const out = el('div', { className: 'out', text: '' });
    const apply = (fn) => { out.textContent = fn(ta.value); };
    box.append(ta, el('div', { className: 'chips' }, [
      el('button', { className: 'chip', type: 'button', text: 'UPPER', onClick: () => apply(s => s.toUpperCase()) }),
      el('button', { className: 'chip', type: 'button', text: 'lower', onClick: () => apply(s => s.toLowerCase()) }),
      el('button', { className: 'chip', type: 'button', text: 'Title', onClick: () => apply(s => s.replace(/\w\S*/g, w => w[0].toUpperCase()+w.slice(1).toLowerCase())) }),
      el('button', { className: 'chip', type: 'button', text: '反转', onClick: () => apply(s => [...s].reverse().join('')) }),
    ]), out);
  }

  function playUuid() {
    const box = toolShell('随机 ID', 'UUID / 短码');
    const out = el('div', { className: 'out', text: '' });
    const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random()*16|0; return (c==='x'?r:(r&0x3|0x8)).toString(16);
    }));
    const short = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
    const paint = (t) => { out.textContent = t; };
    box.append(el('div', { className: 'row' }, [
      el('button', { className: 'gbtn sp', type: 'button', text: 'UUID', onClick: () => paint(uuid()) }),
      el('button', { className: 'gbtn', type: 'button', text: '短码', onClick: () => paint(short()) }),
      el('button', { className: 'gbtn', type: 'button', text: '复制', onClick: () => copyText(out.textContent) }),
    ]), out);
    paint(uuid());
  }

  function playCounter() {
    const key = 'han666-counter';
    let n = +(localStorage.getItem(key) || 0);
    const box = toolShell('计数器', '点一下 +1，长按可连加');
    const out = el('div', { className: 'out big', text: String(n) });
    const save = () => localStorage.setItem(key, String(n));
    const paint = () => { out.textContent = String(n); save(); };
    box.append(out, el('div', { className: 'row' }, [
      el('button', { className: 'gbtn sp', type: 'button', text: '+1', onClick: () => { n++; paint(); } }),
      el('button', { className: 'gbtn', type: 'button', text: '-1', onClick: () => { n--; paint(); } }),
      el('button', { className: 'gbtn', type: 'button', text: '归零', onClick: () => { n=0; paint(); } }),
    ]));
  }

  function playDecision() {
    const box = toolShell('二选一', '帮你随便定');
    const a = el('input', { type: 'text', value: '吃火锅' });
    const b = el('input', { type: 'text', value: '吃面条' });
    const out = el('div', { className: 'out big', text: '?' });
    out.style.fontSize = '42px';
    const go = el('button', { className: 'gbtn sp', type: 'button', text: '抽一个' });
    go.onclick = () => {
      const picks = [a.value.trim() || 'A', b.value.trim() || 'B'];
      let i = 0;
      const t = setInterval(() => { out.textContent = picks[i++ % 2]; }, 70);
      setTimeout(() => { clearInterval(t); out.textContent = picks[Math.random() < .5 ? 0 : 1]; }, 900);
    };
    box.append(el('div', {}, [el('label', { text: '选项 A' }), a]), el('div', {}, [el('label', { text: '选项 B' }), b]), go, out);
  }

  function playDraw() {
    openArena('涂鸦板', '手指或鼠标涂抹');
    const canvas = el('canvas', { className: 'draw-board', width: '360', height: '360' });
    arenaBody.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0b0d12'; ctx.fillRect(0,0,360,360);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 4;
    let drawing = false, last = null;
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = (('touches' in e ? e.touches[0].clientX : e.clientX) - r.left) * (canvas.width / r.width);
      const y = (('touches' in e ? e.touches[0].clientY : e.clientY) - r.top) * (canvas.height / r.height);
      return { x, y };
    };
    const down = (e) => { e.preventDefault(); drawing = true; last = pos(e); };
    const move = (e) => {
      if (!drawing) return; e.preventDefault();
      const p = pos(e); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p;
    };
    const up = () => { drawing = false; };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    const row = el('div', { className: 'row' });
    row.style.width = 'min(100%, 360px)';
    ['#f8fafc','#fb7185','#38bdf8','#a3e635','#fbbf24'].forEach(col => {
      const b = el('button', { className: 'gbtn', type: 'button', text: '●' });
      b.style.color = col; b.onclick = () => { ctx.strokeStyle = col; };
      row.appendChild(b);
    });
    const clear = el('button', { className: 'gbtn', type: 'button', text: '清空' });
    clear.onclick = () => { ctx.fillStyle='#0b0d12'; ctx.fillRect(0,0,360,360); };
    row.appendChild(clear);
    arenaBody.appendChild(row);
    cleanup = () => { window.removeEventListener('pointerup', up); };
  }

  function playSand() {
    openArena('流沙', '按住倾倒');
    const W=90, H=120, S=3;
    const canvas = el('canvas', { className: 'sand-board', width: String(W*S), height: String(H*S) });
    arenaBody.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const grid = Array.from({length:H}, () => Array(W).fill(0));
    let pouring = false, px=W/2, color = 1;
    const colors = ['#0000','#f59e0b','#38bdf8','#fb7185','#a3e635','#c084fc'];
    const pour = () => {
      if (!pouring) return;
      for (let i=0;i<6;i++) {
        const x = Math.max(0, Math.min(W-1, (px + (Math.random()*5-2))|0));
        if (!grid[0][x]) grid[0][x] = color;
      }
    };
    const step = () => {
      for (let y=H-2; y>=0; y--) for (let x=0; x<W; x++) {
        if (!grid[y][x]) continue;
        if (!grid[y+1][x]) { grid[y+1][x]=grid[y][x]; grid[y][x]=0; }
        else {
          const dir = Math.random() < .5 ? -1 : 1;
          if (x+dir>=0 && x+dir<W && !grid[y+1][x+dir]) { grid[y+1][x+dir]=grid[y][x]; grid[y][x]=0; }
        }
      }
    };
    const draw = () => {
      ctx.clearRect(0,0,W*S,H*S);
      for (let y=0;y<H;y++) for (let x=0;x<W;x++) if (grid[y][x]) {
        ctx.fillStyle = colors[grid[y][x]];
        ctx.fillRect(x*S, y*S, S, S);
      }
    };
    let raf;
    const loop = () => { pour(); step(); draw(); raf = requestAnimationFrame(loop); };
    loop();
    const setPos = (e) => {
      const r = canvas.getBoundingClientRect();
      const cx = ('touches' in e ? e.touches[0].clientX : e.clientX);
      px = ((cx - r.left) / r.width) * W;
    };
    canvas.onpointerdown = (e) => { pouring = true; setPos(e); canvas.setPointerCapture(e.pointerId); };
    canvas.onpointermove = (e) => setPos(e);
    canvas.onpointerup = () => { pouring = false; };
    const row = el('div', { className: 'row' });
    row.style.width = 'min(100%, 360px)';
    colors.slice(1).forEach((col, i) => {
      const b = el('button', { className: 'gbtn', type: 'button', text: '沙' });
      b.style.background = col; b.onclick = () => { color = i+1; };
      row.appendChild(b);
    });
    arenaBody.appendChild(row);
    cleanup = () => cancelAnimationFrame(raf);
  }

  function playBubbles() {
    openArena('泡泡', '点破它们');
    const canvas = el('canvas', { className: 'sand-board', width: '360', height: '420' });
    arenaBody.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    let bubbles = [], raf, score=0;
    const spawn = () => {
      bubbles.push({ x: 20+Math.random()*320, y: 420, r: 12+Math.random()*22, v: 1.2+Math.random()*1.8, hue: Math.random()*360 });
    };
    for (let i=0;i<10;i++) spawn();
    const loop = () => {
      ctx.clearRect(0,0,360,420);
      bubbles.forEach(b => {
        b.y -= b.v; b.x += Math.sin((420-b.y)/20)*0.6;
        ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2);
        ctx.strokeStyle = 'hsla('+b.hue+',80%,70%,.9)'; ctx.lineWidth=2; ctx.stroke();
        ctx.fillStyle = 'hsla('+b.hue+',80%,70%,.12)'; ctx.fill();
      });
      bubbles = bubbles.filter(b => b.y + b.r > 0);
      if (bubbles.length < 12 && Math.random() < .08) spawn();
      ctx.fillStyle = '#fff'; ctx.font = '14px sans-serif'; ctx.fillText('破掉 '+score, 12, 22);
      raf = requestAnimationFrame(loop);
    };
    loop();
    canvas.onclick = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) * (360/r.width), y = (e.clientY - r.top) * (420/r.height);
      const before = bubbles.length;
      bubbles = bubbles.filter(b => ((b.x-x)**2 + (b.y-y)**2) > b.r*b.r);
      const got = before - bubbles.length;
      if (got) { score += got; if (FX && FX.pop) FX.pop(e.clientX, e.clientY); }
    };
    cleanup = () => cancelAnimationFrame(raf);
  }

  function playWheel() {
    openArena('转盘', '点转一次');
    const canvas = el('canvas', { className: 'sand-board', width: '320', height: '320' });
    arenaBody.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const items = ['再来一次','喝水','休息','走走','摸鱼','冲刺','发呆','好运'];
    const colors = ['#fb7185','#38bdf8','#a3e635','#fbbf24','#c084fc','#2dd4bf','#f97316','#60a5fa'];
    let ang = 0, spinV = 0, raf;
    const draw = () => {
      ctx.clearRect(0,0,320,320);
      const cx=160, cy=160, r=140, slice = Math.PI*2/items.length;
      items.forEach((lab, i) => {
        const a0 = ang + i*slice, a1 = a0 + slice;
        ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,r,a0,a1); ctx.closePath();
        ctx.fillStyle = colors[i%colors.length]; ctx.fill();
        ctx.save(); ctx.translate(cx,cy); ctx.rotate(a0+slice/2); ctx.fillStyle='#111'; ctx.font='bold 13px sans-serif'; ctx.fillText(lab, r*0.45, 4); ctx.restore();
      });
      ctx.beginPath(); ctx.moveTo(160,18); ctx.lineTo(148,42); ctx.lineTo(172,42); ctx.closePath(); ctx.fillStyle='#fff'; ctx.fill();
    };
    const loop = () => {
      if (spinV > 0.001) { ang += spinV; spinV *= 0.985; }
      else spinV = 0;
      draw(); raf = requestAnimationFrame(loop);
    };
    loop();
    const btn = el('button', { className: 'gbtn sp', type: 'button', text: '转！' });
    btn.onclick = () => { spinV = 0.35 + Math.random()*0.35; };
    arenaBody.appendChild(btn);
    cleanup = () => cancelAnimationFrame(raf);
  }

  function playConfetti() {
    openArena('彩带炮', '连点更热闹');
    const btn = el('button', { className: 'gbtn sp', type: 'button', text: '放彩带' });
    btn.style.margin = '40px auto';
    btn.style.display = 'block';
    btn.onclick = (e) => {
      if (FX && FX.burst) FX.burst(e.clientX, e.clientY);
      else if (FX && FX.pop) FX.pop(e.clientX, e.clientY);
      for (let i=0;i<8;i++) setTimeout(() => {
        if (FX && FX.burst) FX.burst(innerWidth*(.2+Math.random()*.6), innerHeight*(.2+Math.random()*.4));
      }, i*40);
    };
    arenaBody.appendChild(btn);
    arenaBody.appendChild(el('p', { text: '适合庆祝一下小事。', className: 'arena-tip' }));
  }

  function playPixels() {
    openArena('像素画', '点格子上色');
    const N=16, S=20;
    const canvas = el('canvas', { className: 'draw-board', width: String(N*S), height: String(N*S) });
    arenaBody.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    let col = '#38bdf8';
    const cells = Array.from({length:N*N}, () => '');
    const draw = () => {
      for (let i=0;i<cells.length;i++) {
        const x=i%N, y=(i/N)|0;
        ctx.fillStyle = cells[i] || ((x+y)%2 ? '#141820' : '#0f131a');
        ctx.fillRect(x*S,y*S,S,S);
      }
    };
    draw();
    canvas.onclick = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX-r.left)/r.width*N)|0, y=((e.clientY-r.top)/r.height*N)|0;
      cells[y*N+x] = cells[y*N+x] === col ? '' : col; draw();
    };
    const row = el('div', { className: 'row' });
    row.style.width = 'min(100%, 320px)';
    ['#38bdf8','#fb7185','#a3e635','#fbbf24','#f8fafc','#111827'].forEach(c => {
      const b = el('button', { className: 'gbtn', type: 'button', text: '■' });
      b.style.color = c; b.onclick = () => { col = c; };
      row.appendChild(b);
    });
    arenaBody.appendChild(row);
  }

  function playSpark() {
    openArena('火花', '移动指针留下轨迹');
    const canvas = el('canvas', { className: 'sand-board', width: '360', height: '420' });
    arenaBody.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    let parts = [], raf, mx=180, my=210;
    const loop = () => {
      ctx.fillStyle = 'rgba(8,10,14,.2)'; ctx.fillRect(0,0,360,420);
      parts.push({ x: mx, y: my, vx: (Math.random()-.5)*2, vy: (Math.random()-.5)*2, life: 1, hue: (performance.now()/20)%360 });
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.life -= 0.02;
        ctx.beginPath(); ctx.arc(p.x,p.y,2.5*p.life,0,Math.PI*2);
        ctx.fillStyle = 'hsla('+p.hue+',90%,65%,'+p.life+')'; ctx.fill();
      });
      parts = parts.filter(p => p.life > 0);
      raf = requestAnimationFrame(loop);
    };
    loop();
    canvas.onpointermove = (e) => {
      const r = canvas.getBoundingClientRect();
      mx = (e.clientX - r.left) * (360/r.width);
      my = (e.clientY - r.top) * (420/r.height);
    };
    cleanup = () => cancelAnimationFrame(raf);
  }

  function playBreath() {
    const box = toolShell('呼吸圆', '跟节奏放大缩小');
    const ring = el('div', { className: 'breath-ring' }, [el('span', { text: '吸气' })]);
    const label = ring.querySelector('span');
    let phase = 0, timer;
    const tickBreath = () => {
      phase = 1 - phase;
      label.textContent = phase ? '呼气' : '吸气';
      ring.style.transform = phase ? 'scale(.72)' : 'scale(1.08)';
    };
    tickBreath();
    timer = setInterval(tickBreath, 4000);
    box.append(ring, el('p', { text: '大概 4 秒一拍，随便来几轮。', className: 'arena-tip' }));
    cleanup = () => clearInterval(timer);
  }

  function playLantern() {
    openArena('屏幕灯', '点颜色当手电筒');
    const layer = el('div', {});
    layer.style.cssText = 'position:absolute;inset:0;background:#fff7ed;transition:background .2s';
    arenaBody.style.position = 'relative';
    arenaBody.appendChild(layer);
    const row = el('div', { className: 'row' });
    row.style.position = 'relative'; row.style.zIndex = 2; row.style.margin = '12px';
    [['暖白','#fff7ed'],['冷白','#f8fafc'],['红','#fecaca'],['琥珀','#fde68a'],['关灯','#020617']].forEach(([lab, col]) => {
      const b = el('button', { className: 'gbtn', type: 'button', text: lab });
      b.onclick = () => { layer.style.background = col; };
      row.appendChild(b);
    });
    arenaBody.appendChild(row);
  }

  function playNoise() {
    const box = toolShell('白噪音', '再点一次停止');
    let ctxA = null, node = null, gain = null;
    const btn = el('button', { className: 'gbtn sp', type: 'button', text: '播放' });
    const stop = () => {
      try { node && node.stop(); } catch {}
      try { ctxA && ctxA.close(); } catch {}
      node = null; ctxA = null; btn.textContent = '播放';
    };
    btn.onclick = async () => {
      if (ctxA) { stop(); return; }
      ctxA = new (window.AudioContext || window.webkitAudioContext)();
      const bufferSize = 2 * ctxA.sampleRate;
      const buffer = ctxA.createBuffer(1, bufferSize, ctxA.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i=0;i<bufferSize;i++) data[i] = Math.random()*2-1;
      node = ctxA.createBufferSource();
      node.buffer = buffer; node.loop = true;
      gain = ctxA.createGain(); gain.gain.value = 0.08;
      node.connect(gain); gain.connect(ctxA.destination); node.start();
      btn.textContent = '停止';
    };
    box.append(btn, el('p', { text: '适合盖过一点环境噪音。', className: 'arena-tip' }));
    cleanup = () => stop();
  }

  function playPalette() {
    const box = toolShell('配色抽卡', '点色块复制 HEX');
    const grid = el('div', { className: 'palette' });
    const regen = () => {
      grid.innerHTML = '';
      for (let i=0;i<10;i++) {
        const hex = '#' + Math.floor(Math.random()*0xffffff).toString(16).padStart(6,'0');
        const b = el('button', { type: 'button', title: hex });
        b.style.background = hex;
        b.onclick = () => copyText(hex.toUpperCase());
        grid.appendChild(b);
      }
    };
    box.append(el('button', { className: 'gbtn sp', type: 'button', text: '换一套', onClick: regen }), grid);
    regen();
  }

  function playBigclock() {
    const box = toolShell('大时钟', '全屏看时间');
    const out = el('div', { className: 'out big', text: '' });
    const sub = el('div', { className: 'out', text: '' });
    const tickClock = () => {
      const d = new Date();
      out.textContent = d.toLocaleTimeString('zh-CN', { hour12: false });
      sub.textContent = d.toLocaleDateString('zh-CN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    };
    tickClock();
    const t = setInterval(tickClock, 1000);
    box.append(out, sub);
    cleanup = () => clearInterval(t);
  }



  function playStamp() {
    const box = toolShell('时间戳', 'Unix 秒 / 毫秒互转');
    const now = el('div', { className: 'out', text: '' });
    const inp = el('input', { type: 'text', placeholder: '输入时间戳或日期' });
    const out = el('div', { className: 'out', text: '' });
    const paintNow = () => {
      const d = Date.now();
      now.textContent = '现在\n' + d + ' ms\n' + Math.floor(d/1000) + ' s\n' + new Date(d).toLocaleString('zh-CN');
    };
    paintNow(); const t = setInterval(paintNow, 1000);
    const go = () => {
      const v = inp.value.trim();
      if (!v) return;
      if (/^\d+$/.test(v)) {
        let n = +v; if (v.length <= 10) n *= 1000;
        out.textContent = new Date(n).toLocaleString('zh-CN') + '\nISO ' + new Date(n).toISOString();
      } else {
        const d = new Date(v); if (isNaN(+d)) { out.textContent = '无法解析'; return; }
        out.textContent = d.getTime() + ' ms\n' + Math.floor(d.getTime()/1000) + ' s';
      }
    };
    box.append(now, inp, el('div', { className: 'row' }, [
      el('button', { className: 'gbtn sp', type: 'button', text: '转换', onClick: go }),
      el('button', { className: 'gbtn', type: 'button', text: '填入现在', onClick: () => { inp.value = String(Date.now()); go(); } }),
    ]), out);
    cleanup = () => clearInterval(t);
  }

  function playWordcount() {
    const box = toolShell('字数统计', '中英混合也行');
    const ta = el('textarea', { placeholder: '粘贴文本…' });
    const out = el('div', { className: 'out', text: '' });
    const calc = () => {
      const s = ta.value;
      const chars = s.length;
      const noSpace = s.replace(/\s/g,'').length;
      const words = (s.trim().match(/[A-Za-z0-9_]+|[\u4e00-\u9fff]/g) || []).length;
      const lines = s ? s.split(/\n/).length : 0;
      out.textContent = '字符 ' + chars + '\n不含空白 ' + noSpace + '\n词/字约 ' + words + '\n行 ' + lines;
    };
    ta.oninput = calc; box.append(ta, out); calc();
  }

  function playPercent() {
    const box = toolShell('百分比', '占比 / 增减');
    const a = el('input', { type: 'number', value: '25' });
    const b = el('input', { type: 'number', value: '200' });
    const out = el('div', { className: 'out', text: '' });
    const calc = () => {
      const x=+a.value, y=+b.value;
      out.textContent = x + ' 是 ' + y + ' 的 ' + (y ? ((x/y)*100).toFixed(2) : '—') + '%\n' +
        y + ' 的 ' + x + '% = ' + ((y*x)/100).toFixed(2) + '\n从 ' + x + ' 到 ' + y + ' 变化 ' + (x ? (((y-x)/x)*100).toFixed(2) : '—') + '%';
    };
    a.oninput = b.oninput = calc;
    box.append(el('div', {}, [el('label',{text:'A'}), a]), el('div', {}, [el('label',{text:'B'}), b]), out); calc();
  }

  function playMarkdown() {
    const box = toolShell('Markdown', '极简预览（标题/粗体/代码）');
    const ta = el('textarea', { placeholder: '# 标题\n**粗体** 与 `code`' });
    ta.value = '# han666\n\n这是 **本机** 预览。\n\n- 条目一\n- 条目二\n\n`code`';
    const out = el('div', { className: 'out', html: '' });
    out.style.whiteSpace = 'normal';
    const render = () => {
      let s = ta.value
        .replace(/&/g,'&amp;').replace(/</g,'&lt;')
        .replace(/^### (.*)$/gm,'<h3>$1</h3>')
        .replace(/^## (.*)$/gm,'<h2>$1</h2>')
        .replace(/^# (.*)$/gm,'<h1>$1</h1>')
        .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
        .replace(/`([^`]+)`/g,'<code>$1</code>')
        .replace(/^\- (.*)$/gm,'<li>$1</li>')
        .replace(/\n/g,'<br>');
      out.innerHTML = s;
    };
    ta.oninput = render; box.append(ta, out); render();
  }

  function playRegex() {
    const box = toolShell('正则测试', '本机匹配，不上传');
    const pat = el('input', { type: 'text', value: 'han\\d+' });
    const flags = el('input', { type: 'text', value: 'gi' });
    const ta = el('textarea', {}); ta.value = 'han666 and HAN777';
    const out = el('div', { className: 'out', text: '' });
    const run = () => {
      try {
        const re = new RegExp(pat.value, flags.value);
        const m = ta.value.match(re);
        out.textContent = m ? ('匹配 ' + m.length + ' 处\n' + m.join('\n')) : '无匹配';
      } catch(e) { out.textContent = String(e.message || e); }
    };
    ;[pat, flags, ta].forEach(n => n.addEventListener('input', run));
    box.append(el('div', {}, [el('label',{text:'模式'}), pat]), el('div', {}, [el('label',{text:'标志'}), flags]), ta, out); run();
  }

  function playWorldtime() {
    const box = toolShell('世界时钟', '常用城市（固定时区偏移）');
    const zones = [
      ['北京', 8], ['东京', 9], ['德里', 5.5], ['莫斯科', 3], ['柏林', 1], ['伦敦', 0], ['纽约', -5], ['洛杉矶', -8],
    ];
    const out = el('div', { className: 'out', text: '' });
    const paint = () => {
      const now = Date.now();
      out.textContent = zones.map(([name, off]) => {
        const d = new Date(now + off*3600*1000 + new Date().getTimezoneOffset()*60000);
        return name.padEnd(4, '　') + ' ' + d.toISOString().slice(11,19);
      }).join('\n');
    };
    paint(); const t = setInterval(paint, 1000);
    box.append(out);
    cleanup = () => clearInterval(t);
  }

  function playLorem() {
    const box = toolShell('占位文案', '生成一点废话');
    const words = '项目 进度 同步 对齐 闭环 颗粒度 抓手 链路 沉淀 赋能 心智 路径 场景 体验 方案 验证 迭代 里程碑 风险 资源'.split(' ');
    const out = el('div', { className: 'out', text: '' });
    const gen = () => {
      const n = 40 + (Math.random()*40|0);
      let s = '';
      for (let i=0;i<n;i++) s += words[Math.random()*words.length|0] + (i%8===7 ? '。' : '');
      out.textContent = s;
    };
    box.append(el('button', { className: 'gbtn sp', type: 'button', text: '生成', onClick: gen }),
      el('button', { className: 'gbtn', type: 'button', text: '复制', onClick: () => copyText(out.textContent) }), out);
    gen();
  }

  function playMorse() {
    const box = toolShell('摩斯电码', '字母数字互转');
    const map = {A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..','0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.'};
    const inv = Object.fromEntries(Object.entries(map).map(([k,v]) => [v,k]));
    const ta = el('textarea', { placeholder: 'HELLO 或 .... . .-.. .-.. ---' });
    const out = el('div', { className: 'out', text: '' });
    box.append(ta, el('div', { className: 'row' }, [
      el('button', { className: 'gbtn sp', type: 'button', text: '→ 电码', onClick: () => {
        out.textContent = ta.value.toUpperCase().split('').map(ch => ch===' ' ? '/' : (map[ch] || ch)).join(' ');
      }}),
      el('button', { className: 'gbtn', type: 'button', text: '→ 文本', onClick: () => {
        out.textContent = ta.value.trim().split(/\s+/).map(tok => tok==='/' ? ' ' : (inv[tok] || '?')).join('');
      }}),
    ]), out);
  }

  function playFocus() {
    const box = toolShell('专注钟', '25 分钟一轮');
    let left = 25*60, timer=null;
    const out = el('div', { className: 'out big', text: '25:00' });
    const fmt = n => String(n).padStart(2,'0');
    const paint = () => { out.textContent = fmt((left/60)|0) + ':' + fmt(left%60); };
    const stop = () => { clearInterval(timer); timer=null; };
    const start = el('button', { className: 'gbtn sp', type: 'button', text: '开始专注' });
    start.onclick = () => {
      if (timer) { stop(); start.textContent='开始专注'; return; }
      start.textContent='暂停';
      timer = setInterval(() => { left--; paint(); if (left<=0){ stop(); start.textContent='开始专注'; try{navigator.vibrate&&navigator.vibrate([80,40,80]);}catch{} } }, 1000);
    };
    box.append(out, el('div', { className: 'row' }, [
      start,
      el('button', { className: 'gbtn', type: 'button', text: '复位', onClick: () => { stop(); left=25*60; paint(); start.textContent='开始专注'; } }),
    ]));
    paint(); cleanup = () => stop();
  }

  function playMetronome() {
    const box = toolShell('节拍器', 'WebAudio 嘀嗒');
    let ctxA=null, timer=null, bpm=100;
    const out = el('div', { className: 'out big', text: '100' });
    const range = el('input', { type: 'range', min:'40', max:'208', value:'100' });
    range.oninput = () => { bpm=+range.value; out.textContent=String(bpm); };
    const click = () => {
      if (!ctxA) ctxA = new (window.AudioContext||window.webkitAudioContext)();
      const o = ctxA.createOscillator(), g = ctxA.createGain();
      o.frequency.value = 1000; g.gain.value = 0.05;
      o.connect(g); g.connect(ctxA.destination); o.start(); o.stop(ctxA.currentTime+0.05);
    };
    const stop = () => { clearInterval(timer); timer=null; };
    const btn = el('button', { className: 'gbtn sp', type: 'button', text: '开始' });
    btn.onclick = () => {
      if (timer) { stop(); btn.textContent='开始'; return; }
      btn.textContent='停止'; click();
      timer = setInterval(click, Math.max(50, 60000/bpm));
      // adjust interval when bpm changes roughly by restart
    };
    box.append(out, range, btn);
    cleanup = () => { stop(); try{ctxA&&ctxA.close();}catch{} };
  }

  function playCoin() {
    const box = toolShell('抛硬币', '正面 / 反面');
    const out = el('div', { className: 'out big', text: '?' });
    out.style.fontSize = '64px';
    const btn = el('button', { className: 'gbtn sp', type: 'button', text: '抛一次' });
    btn.onclick = () => {
      let i=0; const t=setInterval(()=>{ out.textContent = i++%2 ? '反' : '正'; }, 50);
      setTimeout(()=>{ clearInterval(t); out.textContent = Math.random()<0.5 ? '正' : '反'; }, 700);
    };
    box.append(out, btn);
  }

  function playBalls() {
    openArena('弹球池', '拖一下搅动');
    const canvas = el('canvas', { className: 'sand-board', width:'360', height:'420' });
    arenaBody.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const balls = Array.from({length:18}, () => ({
      x: 40+Math.random()*280, y: 40+Math.random()*200,
      vx: (Math.random()-.5)*2.5, vy: (Math.random()-.5)*2.5,
      r: 8+Math.random()*10, hue: Math.random()*360
    }));
    let raf;
    const loop = () => {
      ctx.fillStyle='rgba(8,10,14,.25)'; ctx.fillRect(0,0,360,420);
      balls.forEach(b => {
        b.vy += 0.05; b.x += b.vx; b.y += b.vy;
        if (b.x<b.r||b.x>360-b.r) b.vx*=-0.95;
        if (b.y<b.r||b.y>420-b.r) { b.vy*=-0.92; b.y=Math.min(420-b.r, Math.max(b.r,b.y)); }
        ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2);
        ctx.fillStyle='hsla('+b.hue+',80%,60%,.9)'; ctx.fill();
      });
      raf=requestAnimationFrame(loop);
    };
    loop();
    canvas.onpointermove = (e) => {
      if (e.buttons===0) return;
      const r=canvas.getBoundingClientRect();
      const x=(e.clientX-r.left)*(360/r.width), y=(e.clientY-r.top)*(420/r.height);
      balls.forEach(b => { b.vx += (x-b.x)*0.0008; b.vy += (y-b.y)*0.0008; });
    };
    cleanup = () => cancelAnimationFrame(raf);
  }

  function playRipple() {
    openArena('水波', '点击荡开');
    const canvas = el('canvas', { className: 'sand-board', width:'360', height:'420' });
    arenaBody.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    let ripples=[], raf;
    const loop = () => {
      ctx.fillStyle='rgba(6,12,20,.22)'; ctx.fillRect(0,0,360,420);
      ripples.forEach(r => {
        r.r += 2.2; r.a *= 0.965;
        ctx.beginPath(); ctx.arc(r.x,r.y,r.r,0,Math.PI*2);
        ctx.strokeStyle='rgba(125,211,252,'+r.a+')'; ctx.lineWidth=2; ctx.stroke();
      });
      ripples = ripples.filter(r => r.a > 0.03);
      raf=requestAnimationFrame(loop);
    };
    loop();
    canvas.onclick = (e) => {
      const r=canvas.getBoundingClientRect();
      ripples.push({ x:(e.clientX-r.left)*(360/r.width), y:(e.clientY-r.top)*(420/r.height), r:4, a:0.9 });
    };
    cleanup = () => cancelAnimationFrame(raf);
  }

  function playMatrix() {
    openArena('字符雨', '经典绿雨');
    const canvas = el('canvas', { className: 'sand-board', width:'360', height:'420' });
    arenaBody.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const cols = 24, drops = Array(cols).fill(1);
    const chars = 'ﾊﾐﾋｰｳｼﾅﾓﾆﾗ012345789ｱｶｻﾀﾅHAM666';
    let raf;
    const loop = () => {
      ctx.fillStyle='rgba(0,0,0,.08)'; ctx.fillRect(0,0,360,420);
      ctx.fillStyle='#34d399'; ctx.font='14px monospace';
      drops.forEach((y,i) => {
        const t = chars[(Math.random()*chars.length)|0];
        ctx.fillText(t, i*15, y*16);
        if (y*16 > 420 && Math.random()>0.975) drops[i]=0;
        drops[i]++;
      });
      raf=requestAnimationFrame(loop);
    };
    loop(); cleanup = () => cancelAnimationFrame(raf);
  }

  function playScramble() {
    const box = toolShell('文字扰码', '看着它自己跳');
    const phrases = ['保持专注','喝口水吧','先完成再完美','han666','还好吗','出去走走'];
    const out = el('div', { className: 'out big', text: '' });
    out.style.fontSize='28px';
    let target = phrases[0], frame=0, timer;
    const scramble = () => {
      frame++;
      const prog = Math.min(1, frame/40);
      out.textContent = [...target].map((ch,i) => i < prog*target.length ? ch : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.random()*26|0]).join('');
      if (prog>=1) { clearInterval(timer); setTimeout(next, 900); }
    };
    const next = () => { target = phrases[Math.random()*phrases.length|0]; frame=0; timer=setInterval(scramble, 30); };
    next();
    box.append(out, el('button', { className: 'gbtn', type: 'button', text: '换一句', onClick: () => { clearInterval(timer); next(); } }));
    cleanup = () => clearInterval(timer);
  }

  function playStarfield() {
    openArena('星空', '轻轻移动视角');
    const canvas = el('canvas', { className: 'sand-board', width:'360', height:'420' });
    arenaBody.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const stars = Array.from({length:120}, () => ({ x:Math.random()*360, y:Math.random()*420, z:Math.random()*3+0.2 }));
    let mx=180, my=210, raf;
    const loop = () => {
      ctx.fillStyle='#05070c'; ctx.fillRect(0,0,360,420);
      stars.forEach(s => {
        const dx=(s.x-mx)/80, dy=(s.y-my)/80;
        s.x += dx*s.z*0.2; s.y += dy*s.z*0.2;
        if (s.x<0)s.x=360; if(s.x>360)s.x=0; if(s.y<0)s.y=420; if(s.y>420)s.y=0;
        ctx.fillStyle='rgba(255,255,255,'+(0.35+s.z/4)+')';
        ctx.fillRect(s.x, s.y, s.z, s.z);
      });
      raf=requestAnimationFrame(loop);
    };
    loop();
    canvas.onpointermove = (e) => { const r=canvas.getBoundingClientRect(); mx=(e.clientX-r.left)*(360/r.width); my=(e.clientY-r.top)*(420/r.height); };
    cleanup = () => cancelAnimationFrame(raf);
  }

  function playQuotes() {
    const box = toolShell('语录卡片', '本机随机，不联网');
    const list = [
      ['先做完，再做好。', '工作台'],
      ['休息也是进度的一部分。', '节奏'],
      ['小步前进，比完美计划管用。', '行动'],
      ['你不需要每天都爆发。', '稳定'],
      ['把难事拆小，就没那么难。', '方法'],
      ['保存体力，也是一种策略。', '长期'],
      ['打开这个站，就算打卡成功。', 'han666'],
    ];
    const out = el('div', { className: 'out', text: '' });
    out.style.fontSize='18px'; out.style.lineHeight='1.6';
    const go = () => { const [q,t]=list[Math.random()*list.length|0]; out.textContent = '「'+q+'」\n— '+t; };
    box.append(out, el('button', { className: 'gbtn sp', type: 'button', text: '换一条', onClick: go }));
    go();
  }

  function playRain() {
    openArena('雨声屏', '看雨，可选嘀嗒');
    const canvas = el('canvas', { className: 'sand-board', width:'360', height:'420' });
    arenaBody.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const drops = Array.from({length:80}, () => ({ x:Math.random()*360, y:Math.random()*420, v:4+Math.random()*6, len:8+Math.random()*12 }));
    let raf, audio=null, node=null;
    const loop = () => {
      ctx.fillStyle='rgba(8,12,20,.35)'; ctx.fillRect(0,0,360,420);
      ctx.strokeStyle='rgba(150,180,220,.55)'; ctx.lineWidth=1;
      drops.forEach(d => {
        ctx.beginPath(); ctx.moveTo(d.x,d.y); ctx.lineTo(d.x, d.y+d.len); ctx.stroke();
        d.y += d.v; if (d.y>420) { d.y=-10; d.x=Math.random()*360; }
      });
      raf=requestAnimationFrame(loop);
    };
    loop();
    const btn = el('button', { className: 'gbtn', type: 'button', text: '雨声：关' });
    btn.onclick = async () => {
      if (audio) { try{node.stop(); audio.close();}catch{} audio=null; node=null; btn.textContent='雨声：关'; return; }
      audio = new (window.AudioContext||window.webkitAudioContext)();
      const buffer = audio.createBuffer(1, audio.sampleRate*2, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i=0;i<data.length;i++) data[i] = (Math.random()*2-1)*0.15;
      node = audio.createBufferSource(); node.buffer=buffer; node.loop=true;
      const g=audio.createGain(); g.gain.value=0.2; node.connect(g); g.connect(audio.destination); node.start();
      btn.textContent='雨声：开';
    };
    arenaBody.appendChild(btn);
    cleanup = () => { cancelAnimationFrame(raf); try{node&&node.stop(); audio&&audio.close();}catch{} };
  }



  function playBmi() {
    const box = toolShell('BMI', '身高体重指数');
    const h = el('input', { type: 'number', value: '170', placeholder: '身高 cm' });
    const w = el('input', { type: 'number', value: '60', placeholder: '体重 kg' });
    const out = el('div', { className: 'out', text: '' });
    const go = () => {
      const m = (+h.value)/100, kg=+w.value; if (!m || !kg) return;
      const bmi = kg/(m*m);
      let tip = '偏瘦'; if (bmi>=18.5) tip='正常'; if (bmi>=24) tip='偏高'; if (bmi>=28) tip='较高';
      out.textContent = 'BMI ' + bmi.toFixed(1) + '\n参考：' + tip;
    };
    h.oninput=w.oninput=go; box.append(el('div',{},[el('label',{text:'身高 cm'}),h]), el('div',{},[el('label',{text:'体重 kg'}),w]), out); go();
  }
  function playRmbupper() {
    const box = toolShell('金额大写', '人民币大写');
    const inp = el('input', { type: 'number', value: '1234.56', step: '0.01' });
    const out = el('div', { className: 'out', text: '' });
    const digits = '零壹贰叁肆伍陆柒捌玖';
    const go = () => {
      let n = Math.round((+inp.value||0)*100);
      if (n>1e12) { out.textContent='太大了'; return; }
      const frac = n % 100; n = (n/100)|0;
      const units = ['元','万','亿'];
      const secs = [];
      let i=0;
      while (n>0 && i<3) { secs.push(n%10000); n=(n/10000)|0; i++; }
      const four = (x) => {
        const u=['','拾','佰','仟']; let s='', z=false;
        for (let k=0;k<4;k++){ const d=x%10; x=(x/10)|0; if(!d){z=!!s; continue;} if(z)s='零'+s; s=digits[d]+u[k]+s; z=false; }
        return s || '';
      };
      let s=''; secs.forEach((v,i)=>{ if(!v && !s) return; const p=four(v); if(p) s=p+units[i]+s; else if(s && !s.startsWith('零')) s='零'+s; });
      if (!s) s='零元'; else if (!s.includes('元')) s+='元';
      const j=(frac/10)|0, f=frac%10;
      if (!frac) s+='整'; else { if(j) s+=digits[j]+'角'; else s+='零'; if(f) s+=digits[f]+'分'; }
      out.textContent = s;
    };
    inp.oninput=go; box.append(inp, out, el('button',{className:'gbtn',type:'button',text:'复制',onClick:()=>copyText(out.textContent)})); go();
  }
  function playUrlcodec() {
    const box = toolShell('URL 编解码', 'encodeURIComponent');
    const ta = el('textarea', {}); ta.value='你好 han666';
    const out = el('div', { className:'out', text:'' });
    box.append(ta, el('div',{className:'row'},[
      el('button',{className:'gbtn sp',type:'button',text:'编码',onClick:()=>{ out.textContent=encodeURIComponent(ta.value); }}),
      el('button',{className:'gbtn',type:'button',text:'解码',onClick:()=>{ try{out.textContent=decodeURIComponent(ta.value.trim());}catch(e){out.textContent=String(e.message||e);} }}),
    ]), out);
  }
  function playSlugify() {
    const box = toolShell('Slug', '标题转链接片段');
    const inp = el('input', { type:'text', value:'Hello HAN 666 工作台' });
    const out = el('div', { className:'out', text:'' });
    const go = () => { out.textContent = inp.value.toLowerCase().trim().replace(/[\s_]+/g,'-').replace(/[^a-z0-9\u4e00-\u9fff-]/g,'').replace(/-+/g,'-'); };
    inp.oninput=go; box.append(inp,out); go();
  }
  function playRandnum() {
    const box = toolShell('随机数', '闭区间');
    const a=el('input',{type:'number',value:'1'}), b=el('input',{type:'number',value:'100'});
    const out=el('div',{className:'out big',text:'?'}); out.style.fontSize='48px';
    const go=()=>{ const lo=+a.value, hi=+b.value; const x=Math.min(lo,hi), y=Math.max(lo,hi); out.textContent=String((Math.random()*(y-x+1)+x)|0); };
    box.append(el('div',{className:'row'},[a,b]), el('button',{className:'gbtn sp',type:'button',text:'抽一个',onClick:go}), out);
  }
  function playRandpick() {
    const box = toolShell('随机抽签', '一行一个选项');
    const ta=el('textarea',{}); ta.value='火锅\n面条\n自己做';
    const out=el('div',{className:'out big',text:'?'}); out.style.fontSize='28px';
    box.append(ta, el('button',{className:'gbtn sp',type:'button',text:'抽',onClick:()=>{
      const arr=ta.value.split(/\n+/).map(s=>s.trim()).filter(Boolean); out.textContent = arr.length? arr[Math.random()*arr.length|0] : '?';
    }}), out);
  }
  function playValidate() {
    const box = toolShell('格式校验', '手机 / 邮箱 / 网址');
    const inp=el('input',{type:'text',placeholder:'粘贴内容'});
    const out=el('div',{className:'out',text:''});
    const go=()=>{
      const s=inp.value.trim();
      out.textContent = [
        '手机：' + (/^1\d{10}$/.test(s)?'像是':'不像'),
        '邮箱：' + (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)?'像是':'不像'),
        '网址：' + (/^https?:\/\/\S+$/i.test(s)?'像是':'不像'),
      ].join('\n');
    };
    inp.oninput=go; box.append(inp,out);
  }
  function playDaysbetween() {
    const box = toolShell('日期间隔', '两个日期差几天');
    const a=el('input',{type:'date'}), b=el('input',{type:'date'});
    const t=new Date(); a.value=b.value=t.toISOString().slice(0,10);
    const out=el('div',{className:'out',text:''});
    const go=()=>{ const d1=new Date(a.value), d2=new Date(b.value); if(isNaN(+d1)||isNaN(+d2))return; const days=Math.round((d2-d1)/86400000); out.textContent='相差 '+days+' 天'; };
    a.onchange=b.onchange=go; box.append(a,b,out); go();
  }
  function playTipcalc() {
    const box = toolShell('小费拆分', '人均多少');
    const bill=el('input',{type:'number',value:'200'}), tip=el('input',{type:'number',value:'10'}), n=el('input',{type:'number',value:'3'});
    const out=el('div',{className:'out',text:''});
    const go=()=>{ const b=+bill.value||0, t=(+tip.value||0)/100, p=Math.max(1,+n.value||1); const total=b*(1+t); out.textContent='总额 '+total.toFixed(2)+'\n人均 '+(total/p).toFixed(2); };
    ;[bill,tip,n].forEach(x=>x.oninput=go); box.append(el('label',{text:'账单'}),bill,el('label',{text:'小费%'}),tip,el('label',{text:'人数'}),n,out); go();
  }
  function playLoan() {
    const box = toolShell('月供估算', '等额本息近似');
    const amt=el('input',{type:'number',value:'1000000'}), years=el('input',{type:'number',value:'30'}), rate=el('input',{type:'number',value:'3.5'});
    const out=el('div',{className:'out',text:''});
    const go=()=>{
      const P=+amt.value||0, n=Math.max(1,(+years.value||1)*12), r=(+rate.value||0)/100/12;
      const m = r===0? P/n : P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
      out.textContent='月供约 '+m.toFixed(2)+'\n总还款约 '+(m*n).toFixed(2);
    };
    ;[amt,years,rate].forEach(x=>x.oninput=go); box.append(el('label',{text:'本金'}),amt,el('label',{text:'年限'}),years,el('label',{text:'年利率%'}),rate,out); go();
  }
  function playBinhex() {
    const box = toolShell('进制转换', '十 / 二 / 十六');
    const inp=el('input',{type:'text',value:'255'});
    const out=el('div',{className:'out',text:''});
    const go=()=>{ const n=parseInt(inp.value.trim(), 10); if(Number.isNaN(n)){out.textContent='无效';return;} out.textContent='十进制 '+n+'\n二进制 '+n.toString(2)+'\n十六进制 '+n.toString(16).toUpperCase(); };
    inp.oninput=go; box.append(inp,out); go();
  }
  function playHtmlent() {
    const box = toolShell('HTML 实体', '转义 / 还原基础');
    const ta=el('textarea',{}); ta.value='<div class="x">A&B</div>';
    const out=el('div',{className:'out',text:''});
    box.append(ta, el('div',{className:'row'},[
      el('button',{className:'gbtn sp',type:'button',text:'转义',onClick:()=>{ out.textContent=ta.value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }}),
      el('button',{className:'gbtn',type:'button',text:'还原',onClick:()=>{ const d=document.createElement('textarea'); d.innerHTML=ta.value; out.textContent=d.value; }}),
    ]), out);
  }
  function playLinetools() {
    const box = toolShell('行处理', '排序 / 去重 / 反转');
    const ta=el('textarea',{}); ta.value='b\na\nc\na';
    const out=el('div',{className:'out',text:''});
    const lines=()=>ta.value.split(/\n/);
    box.append(ta, el('div',{className:'chips'},[
      el('button',{className:'chip',type:'button',text:'排序',onClick:()=>{ out.textContent=lines().slice().sort((a,b)=>a.localeCompare(b,'zh')).join('\n'); }}),
      el('button',{className:'chip',type:'button',text:'去重',onClick:()=>{ out.textContent=[...new Set(lines())].join('\n'); }}),
      el('button',{className:'chip',type:'button',text:'反转',onClick:()=>{ out.textContent=lines().slice().reverse().join('\n'); }}),
      el('button',{className:'chip',type:'button',text:'去空行',onClick:()=>{ out.textContent=lines().filter(s=>s.trim()).join('\n'); }}),
    ]), out);
  }
  function playDifftext() {
    const box = toolShell('两段对比', '按行找不同');
    const a=el('textarea',{}), b=el('textarea',{}); a.value='一\n二\n三'; b.value='一\n二改\n三';
    const out=el('div',{className:'out',text:''});
    const go=()=>{
      const A=a.value.split(/\n/), B=b.value.split(/\n/), n=Math.max(A.length,B.length); const rows=[];
      for(let i=0;i<n;i++){ if((A[i]||'')===(B[i]||'')) continue; rows.push('L'+(i+1)+'\n- '+(A[i]||'')+'\n+ '+(B[i]||'')); }
      out.textContent = rows.length? rows.join('\n\n') : '完全相同';
    };
    a.oninput=b.oninput=go; box.append(a,b,out); go();
  }
  function playStrength() {
    const box = toolShell('密码强度', '本地粗评');
    const inp=el('input',{type:'text',value:'Han666!'});
    const out=el('div',{className:'out',text:''});
    const go=()=>{ const s=inp.value; let sc=0; if(s.length>=8)sc++; if(s.length>=12)sc++; if(/[a-z]/.test(s)&&/[A-Z]/.test(s))sc++; if(/\d/.test(s))sc++; if(/[^A-Za-z0-9]/.test(s))sc++; const tip=['很弱','弱','一般','较好','强','很强'][sc]||'很弱'; out.textContent=tip+'（'+sc+'/5）'; };
    inp.oninput=go; box.append(inp,out); go();
  }
  function playUuidbatch() {
    const box = toolShell('批量 UUID', '一次 10 个');
    const out=el('div',{className:'out',text:''});
    const gen=()=>{ const mk=()=> (crypto.randomUUID?crypto.randomUUID():Math.random().toString(16).slice(2)); out.textContent=Array.from({length:10},mk).join('\n'); };
    box.append(el('button',{className:'gbtn sp',type:'button',text:'生成',onClick:gen}), el('button',{className:'gbtn',type:'button',text:'复制',onClick:()=>copyText(out.textContent)}), out); gen();
  }
  function playCronish() {
    const box = toolShell('Cron 说明', '五段表达式白话');
    const inp=el('input',{type:'text',value:'0 9 * * 1-5'});
    const out=el('div',{className:'out',text:''});
    const go=()=>{ const p=inp.value.trim().split(/\s+/); if(p.length<5){out.textContent='需要 5 段：分 时 日 月 周';return;} out.textContent=['分: '+p[0],'时: '+p[1],'日: '+p[2],'月: '+p[3],'周: '+p[4],'（仅帮助阅读，不是完整解析器）'].join('\n'); };
    inp.oninput=go; box.append(inp,out); go();
  }
  function playColorcontrast2() {
    const box = toolShell('对比度', 'WCAG 粗算');
    const a=el('input',{type:'color',value:'#000000'}), b=el('input',{type:'color',value:'#d6ff4b'});
    const out=el('div',{className:'out',text:''});
    const lum=(hex)=>{ const n=parseInt(hex.slice(1),16), r=(n>>16)/255,g=((n>>8)&255)/255,bl=(n&255)/255; const f=v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4); return 0.2126*f(r)+0.7152*f(g)+0.0722*f(bl); };
    const go=()=>{ const L1=lum(a.value),L2=lum(b.value); const ratio=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05); out.textContent='对比度 '+ratio.toFixed(2)+':1\nAA 正文≥4.5，大字≥3'; };
    a.oninput=b.oninput=go; box.append(el('div',{className:'row'},[a,b]),out); go();
  }
  function playJwtlook() {
    const box = toolShell('JWT 查看', '只拆 payload，不验证签名');
    const ta=el('textarea',{placeholder:'header.payload.sig'});
    const out=el('div',{className:'out',text:''});
    const b64=(s)=>{ try{ return decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))); }catch(e){ return null; } };
    box.append(ta, el('button',{className:'gbtn sp',type:'button',text:'解析',onClick:()=>{
      const parts=ta.value.trim().split('.'); if(parts.length<2){out.textContent='格式不对';return;}
      const h=b64(parts[0]), p=b64(parts[1]);
      try{ out.textContent = JSON.stringify({header:JSON.parse(h),payload:JSON.parse(p)},null,2); }catch(e){ out.textContent=(h||'')+'\n---\n'+(p||'解析失败'); }
    }}), out);
  }
  function playAscii() {
    const box = toolShell('ASCII 表', '32–126');
    const out=el('div',{className:'out',text:''});
    out.textContent = Array.from({length:95},(_,i)=>{ const n=i+32; return n+'\t'+String.fromCharCode(n); }).join('\n');
    box.append(out);
  }
  function playRoman() {
    const box = toolShell('罗马数字', '1–3999');
    const inp=el('input',{type:'number',value:'2026',min:'1',max:'3999'});
    const out=el('div',{className:'out',text:''});
    const table=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
    const go=()=>{ let n=Math.max(1,Math.min(3999,+inp.value||1)), s=''; for(const [v,sym] of table){ while(n>=v){s+=sym;n-=v;} } out.textContent=s; };
    inp.oninput=go; box.append(inp,out); go();
  }
  function playPrime() {
    const box = toolShell('质数判断', '本地计算');
    const inp=el('input',{type:'number',value:'97'});
    const out=el('div',{className:'out',text:''});
    const go=()=>{ const n=Math.floor(+inp.value); if(n<2){out.textContent='不是质数';return;} let ok=true; for(let i=2;i*i<=n;i++) if(n%i===0){ok=false;break;} out.textContent=ok?'是质数':'不是质数'; };
    inp.oninput=go; box.append(inp,out); go();
  }
  function playHashlite() {
    const box = toolShell('简易指纹', '非加密，仅本地字符串摘要');
    const ta=el('textarea',{}); ta.value='han666';
    const out=el('div',{className:'out',text:''});
    const go=()=>{ let h=2166136261>>>0; const s=ta.value; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } out.textContent='FNV-1a 32bit: '+(h>>>0).toString(16).padStart(8,'0'); };
    ta.oninput=go; box.append(ta,out); go();
  }
  function playClipboard() {
    const box = toolShell('剪贴板', '读取需你允许权限');
    const out=el('div',{className:'out',text:''});
    box.append(el('div',{className:'row'},[
      el('button',{className:'gbtn sp',type:'button',text:'读取',onClick:async()=>{ try{ out.textContent=await navigator.clipboard.readText(); }catch(e){ out.textContent='无法读取：'+e; } }}),
      el('button',{className:'gbtn',type:'button',text:'写入示例',onClick:async()=>{ try{ await navigator.clipboard.writeText('来自 han666'); out.textContent='已写入'; }catch(e){ out.textContent=String(e); } }}),
    ]), out);
  }
  function playWeekday() {
    const box = toolShell('星期查询', '任意日期');
    const inp=el('input',{type:'date'}); inp.value=new Date().toISOString().slice(0,10);
    const out=el('div',{className:'out',text:''});
    const names=['日','一','二','三','四','五','六'];
    const go=()=>{ const d=new Date(inp.value+'T00:00:00'); out.textContent='星期'+names[d.getDay()]+'\n今年第 ' + (Math.floor((d - new Date(d.getFullYear(),0,1))/86400000)+1) + ' 天'; };
    inp.onchange=go; box.append(inp,out); go();
  }
  function playProgressbar() {
    const box = toolShell('进度条', '百分比可视化');
    const inp = el('input', { type: 'range', min: '0', max: '100', value: '36' });
    const bar = el('div', {});
    bar.setAttribute('style', 'height:14px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden');
    const fill = el('div', {});
    fill.setAttribute('style', 'height:100%;width:36%;background:var(--accent)');
    bar.appendChild(fill);
    const out = el('div', { className: 'out', text: '36%' });
    inp.oninput = () => { fill.style.width = inp.value + '%'; out.textContent = inp.value + '%'; };
    box.append(inp, bar, out);
  }
  function playInvoice() {
    const box = toolShell('报价小条', '本机草稿');
    const name=el('input',{type:'text',value:'设计调整'}), price=el('input',{type:'number',value:'800'}), qty=el('input',{type:'number',value:'1'});
    const out=el('div',{className:'out',text:''});
    const go=()=>{ const t=(+price.value||0)*(+qty.value||0); out.textContent=name.value+'\n单价 '+price.value+' × '+qty.value+'\n合计 '+t.toFixed(2)+'\n——\nhan666 本机草稿'; };
    ;[name,price,qty].forEach(x=>x.oninput=go); box.append(name,price,qty,out); go();
  }
  function playMorsebeep() {
    const box = toolShell('摩斯播报', '短句转嘀嘀');
    const inp=el('input',{type:'text',value:'HI'});
    let ctxA=null;
    const beep=(ms,f=700)=>{ if(!ctxA) ctxA=new (window.AudioContext||window.webkitAudioContext)(); const o=ctxA.createOscillator(),g=ctxA.createGain(); o.frequency.value=f; g.gain.value=0.04; o.connect(g); g.connect(ctxA.destination); o.start(); setTimeout(()=>o.stop(),ms); };
    const map={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..'};
    box.append(inp, el('button',{className:'gbtn sp',type:'button',text:'播放',onClick:async()=>{
      const s=inp.value.toUpperCase();
      for(const ch of s){ if(ch===' '){ await new Promise(r=>setTimeout(r,400)); continue; } const code=map[ch]; if(!code) continue;
        for(const d of code){ beep(d==='.'?90:240); await new Promise(r=>setTimeout(r,d==='.'?180:360)); }
        await new Promise(r=>setTimeout(r,240));
      }
    }}));
    cleanup=()=>{ try{ctxA&&ctxA.close();}catch{} };
  }

  function playWrap() {
    openArena('气泡膜', '点破');
    const grid=el('div',{}); grid.style.cssText='display:grid;grid-template-columns:repeat(8,1fr);gap:8px;width:min(360px,100%)';
    for(let i=0;i<48;i++){ const b=el('button',{className:'gbtn',type:'button',text:'●'}); b.style.borderRadius='50%'; b.onclick=()=>{ b.textContent='·'; b.disabled=true; if(FX&&FX.pop)FX.pop(innerWidth/2,innerHeight/2); }; grid.appendChild(b); }
    arenaBody.appendChild(grid);
  }
  function playPendulum() {
    openArena('钟摆', '跟着晃');
    const canvas=el('canvas',{className:'sand-board',width:'360',height:'360'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let t=0,raf;
    const loop=()=>{ t+=0.04; ctx.fillStyle='#0b0d12'; ctx.fillRect(0,0,360,360); const ang=Math.sin(t)*0.7; const x=180+Math.sin(ang)*140, y=40+Math.cos(ang)*140; ctx.strokeStyle='#d6ff4b'; ctx.beginPath(); ctx.moveTo(180,40); ctx.lineTo(x,y); ctx.stroke(); ctx.beginPath(); ctx.arc(x,y,14,0,Math.PI*2); ctx.fillStyle='#d6ff4b'; ctx.fill(); raf=requestAnimationFrame(loop); };
    loop(); cleanup=()=>cancelAnimationFrame(raf);
  }
  function playOrbit2() {
    openArena('轨道', '小球环绕');
    const canvas=el('canvas',{className:'sand-board',width:'360',height:'360'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let t=0,raf;
    const loop=()=>{ t+=0.02; ctx.fillStyle='rgba(8,10,14,.3)'; ctx.fillRect(0,0,360,360); ctx.beginPath(); ctx.arc(180,180,16,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill();
      for(let i=0;i<3;i++){ const a=t+i*2.1, r=50+i*40; ctx.beginPath(); ctx.arc(180+Math.cos(a)*r,180+Math.sin(a)*r,6,0,Math.PI*2); ctx.fillStyle='hsl('+(i*60+120)+',80%,60%)'; ctx.fill(); }
      raf=requestAnimationFrame(loop); };
    loop(); cleanup=()=>cancelAnimationFrame(raf);
  }
  function playFireworks() {
    openArena('烟花', '点击绽放');
    const canvas=el('canvas',{className:'sand-board',width:'360',height:'420'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let parts=[],raf;
    const boom=(x,y)=>{ for(let i=0;i<40;i++){ const a=Math.random()*Math.PI*2,v=1+Math.random()*3; parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,hue:Math.random()*360}); } };
    const loop=()=>{ ctx.fillStyle='rgba(5,6,10,.25)'; ctx.fillRect(0,0,360,420); parts.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vy+=0.04; p.life-=0.015; ctx.fillStyle='hsla('+p.hue+',90%,60%,'+p.life+')'; ctx.fillRect(p.x,p.y,2,2); }); parts=parts.filter(p=>p.life>0); raf=requestAnimationFrame(loop); };
    loop(); canvas.onclick=(e)=>{ const r=canvas.getBoundingClientRect(); boom((e.clientX-r.left)*(360/r.width),(e.clientY-r.top)*(420/r.height)); };
    cleanup=()=>cancelAnimationFrame(raf);
  }
  function playFlipcard() {
    const box=toolShell('翻卡片', '记一下再翻');
    let front=true; const card=el('button',{className:'gbtn sp',type:'button',text:'正面：深呼吸'});
    card.style.minHeight='120px'; card.style.width='100%';
    card.onclick=()=>{ front=!front; card.textContent=front?'正面：深呼吸':'背面：你已经慢了一拍'; };
    box.append(card);
  }
  function playShake() {
    openArena('振动板', '晃一下（若设备支持）');
    const btn=el('button',{className:'gbtn sp',type:'button',text:'振动'});
    btn.onclick=()=>{ try{ navigator.vibrate&&navigator.vibrate([40,30,40,30,80]); }catch{} if(FX&&FX.burst) FX.burst(innerWidth/2,innerHeight/2); };
    arenaBody.appendChild(btn);
  }
  function playTypewriter() {
    const box=toolShell('打字机', '看着字跳出来');
    const lines=['工作台已就绪。','先做完，再做好。','HAN666'];
    const out=el('div',{className:'out',text:''}); let timer;
    const run=()=>{ clearInterval(timer); const s=lines[Math.random()*lines.length|0]; let i=0; out.textContent=''; timer=setInterval(()=>{ out.textContent=s.slice(0,++i); if(i>=s.length) clearInterval(timer); },40); };
    box.append(out, el('button',{className:'gbtn sp',type:'button',text:'再来一句',onClick:run})); run(); cleanup=()=>clearInterval(timer);
  }
  function playMirror() {
    const box=toolShell('镜像文本', '左右翻转观感');
    const ta=el('textarea',{}); ta.value='HAN666';
    const out=el('div',{className:'out',text:''}); out.style.transform='scaleX(-1)'; out.style.fontSize='28px';
    const go=()=>{ out.textContent=ta.value; }; ta.oninput=go; box.append(ta,out); go();
  }
  function playSnow() {
    openArena('下雪', '静静看');
    const canvas=el('canvas',{className:'sand-board',width:'360',height:'420'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); const flakes=Array.from({length:80},()=>({x:Math.random()*360,y:Math.random()*420,r:1+Math.random()*2,v:0.5+Math.random()*1.5})); let raf;
    const loop=()=>{ ctx.fillStyle='rgba(8,12,20,.35)'; ctx.fillRect(0,0,360,420); ctx.fillStyle='#fff'; flakes.forEach(f=>{ f.y+=f.v; f.x+=Math.sin(f.y/30)*0.3; if(f.y>420){f.y=-2;f.x=Math.random()*360;} ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2); ctx.fill(); }); raf=requestAnimationFrame(loop); };
    loop(); cleanup=()=>cancelAnimationFrame(raf);
  }
  function playCandle() {
    openArena('烛光', '暖一点');
    const layer=el('div',{}); layer.style.cssText='width:min(280px,80vw);height:280px;border-radius:50%;background:radial-gradient(circle at 50% 60%, #ffe08a, #ff7a18 45%, #1a0a00 70%);box-shadow:0 0 60px rgba(255,140,40,.35);';
    arenaBody.appendChild(layer);
  }
  function playWaves() {
    openArena('波浪', '慢起伏');
    const canvas=el('canvas',{className:'sand-board',width:'360',height:'220'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let t=0,raf;
    const loop=()=>{ t+=0.05; ctx.fillStyle='#071018'; ctx.fillRect(0,0,360,220); ctx.beginPath(); for(let x=0;x<=360;x++){ const y=110+Math.sin(x*0.03+t)*28+Math.sin(x*0.01+t*0.7)*12; x?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.lineTo(360,220); ctx.lineTo(0,220); ctx.closePath(); ctx.fillStyle='rgba(125,211,252,.35)'; ctx.fill(); raf=requestAnimationFrame(loop); };
    loop(); cleanup=()=>cancelAnimationFrame(raf);
  }
  function playOrbit() {
    playOrbit2();
  }
  function playFireplace() {
    openArena('壁炉', '假火光');
    const canvas=el('canvas',{className:'sand-board',width:'360',height:'280'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); let parts=[],raf;
    const loop=()=>{ if(Math.random()<0.5) parts.push({x:140+Math.random()*80,y:240,vy:-(1+Math.random()*2),life:1,w:6+Math.random()*10}); ctx.fillStyle='#100806'; ctx.fillRect(0,0,360,280); parts.forEach(p=>{ p.y+=p.vy; p.life-=0.02; ctx.fillStyle='rgba(255,'+((120+p.life*80)|0)+',40,'+p.life+')'; ctx.fillRect(p.x,p.y,p.w,p.w*1.4); }); parts=parts.filter(p=>p.life>0); raf=requestAnimationFrame(loop); };
    loop(); cleanup=()=>cancelAnimationFrame(raf);
  }
  function playAquarium() {
    openArena('小鱼缸', '游来游去');
    const canvas=el('canvas',{className:'sand-board',width:'360',height:'240'}); arenaBody.appendChild(canvas);
    const ctx=canvas.getContext('2d'); const fish=Array.from({length:6},()=>({x:Math.random()*360,y:40+Math.random()*160,vx:0.6+Math.random(),hue:Math.random()*360})); let raf;
    const loop=()=>{ ctx.fillStyle='#062033'; ctx.fillRect(0,0,360,240); fish.forEach(f=>{ f.x+=f.vx; if(f.x>380){f.x=-20;f.y=40+Math.random()*160;} ctx.fillStyle='hsl('+f.hue+',70%,60%)'; ctx.beginPath(); ctx.ellipse(f.x,f.y,12,7,0,0,Math.PI*2); ctx.fill(); }); raf=requestAnimationFrame(loop); };
    loop(); cleanup=()=>cancelAnimationFrame(raf);
  }


  LIST = [
    { id: 'rizhi-filter', name: '日志筛选', ico: '📦', mark: '筛', tag: '郎腾', run: function(){} },
    { id: 'snake', name: '贪吃蛇', ico: '🐍', run: playSnake },
    { id: 'tetris', name: '方块', ico: '🟦', run: playTetris },
    { id: 'flappy', name: '飞鸟', ico: '🐦', run: playFlappy },
    { id: 'breakout', name: '打砖块', ico: '🧱', run: playBreakout },
    { id: 'pong', name: '乒乓', ico: '🏓', run: playPong },
    { id: 'dodge', name: '躲避', ico: '☄️', run: playDodge },
    { id: 'invader', name: '入侵者', ico: '👾', run: playInvader },
    { id: 'runner', name: '跑酷', ico: '🏃', run: playRunner },
    { id: 'doodle', name: '跳跳', ico: '🦘', run: playDoodle },
    { id: 'bounce', name: '弹球', ico: '⚽', run: playBounce },
    { id: 'catch', name: '接金币', ico: '🪙', run: playCatch },
    { id: 'stack', name: '叠高楼', ico: '🏙️', run: playStack },
    { id: 'balloon', name: '扎气球', ico: '🎈', run: playBalloon },
    { id: 'aim', name: '投篮', ico: '🏀', run: playAim },
    { id: 'shrink', name: '收圈', ico: '⭕', run: playShrink },
    { id: '2048', name: '2048', ico: '🔢', run: play2048 },
    { id: 'slide', name: '华容道', ico: '🧩', run: playSlide },
    { id: 'match3', name: '三消', ico: '🍬', run: playMatch3 },
    { id: 'lights', name: '关灯', ico: '💡', run: playLights },
    { id: 'memory', name: '翻牌', ico: '🃏', run: playMemory },
    { id: 'mines', name: '扫雷', ico: '💣', run: playMines },
    { id: 'peg', name: '孔明棋', ico: '⚪', run: playPeg },
    { id: 'c4', name: '四子棋', ico: '🟡', run: playConnect4 },
    { id: 'ttt', name: '井字棋', ico: '❎', run: playTTT },
    { id: 'othello', name: '黑白棋', ico: '⚫', run: playOthello },
    { id: 'maze', name: '迷宫', ico: '🗺️', run: playMaze },
    { id: 'sudoku', name: '数独', ico: '4️⃣', run: playSudoku },
    { id: 'simon', name: '西蒙说', ico: '🎵', run: playSimon },
    { id: 'piano', name: '钢琴', ico: '🎹', run: playPiano },
    { id: 'whack', name: '打地鼠', ico: '🐹', run: playWhack },
    { id: 'color', name: '找色差', ico: '🎨', run: playColor },
    { id: 'stroop', name: '色词', ico: '🧠', run: playStroop },
    { id: 'react', name: '反应力', ico: '⚡', run: playReact },
    { id: 'tap10', name: '狂点', ico: '👆', run: playTap10 },
    { id: 'clicker', name: '点击器', ico: '🖱️', run: playClicker },
    { id: 'stopclk', name: '停表', ico: '⏱️', run: playStopClk },
    { id: 'math', name: '速算', ico: '➗', run: playMath },
    { id: 'sort', name: '排序', ico: '📶', run: playSort },
    { id: 'digits', name: '记数字', ico: '📲', run: playDigits },
    { id: 'bj', name: 'Blackjack', ico: '🂡', run: playBlackjack },
    { id: 'hilo', name: '比大小', ico: '🃏', run: playHiLo },
    { id: 'rps', name: '猜拳', ico: '✊', run: playRPS },
    { id: 'hangman', name: '猜词', ico: '🔤', run: playHangman },
    { id: 'wordle', name: '五字母', ico: '🟩', run: playWordle },
    { id: 'type', name: '打字', ico: '⌨️', run: playType },
    { id: 'quiz', name: '冷知识', ico: '❓', run: playQuiz },
    { id: 'slots', name: '老虎机', ico: '🎰', run: playSlots },
    { id: 'guess', name: '猜数字', ico: '❔', run: playGuess },
    { id: 'dice', name: '骰子', ico: '🎲', run: playDice },
    { id: 'life', name: '生命游戏', ico: '🧬', run: playLife },
    { id: 'calc', name: '计算器', ico: '🧮', tag: '工具', run: playCalc },
    { id: 'timer', name: '倒计时', ico: '⏱️', tag: '工具', run: playTimer },
    { id: 'passgen', name: '密码', ico: '🔐', tag: '工具', run: playPassgen },
    { id: 'colorpick', name: '取色', ico: '🎨', tag: '工具', run: playColorpick },
    { id: 'units', name: '换算', ico: '📐', tag: '工具', run: playUnits },
    { id: 'b64', name: 'Base64', ico: '🧬', tag: '工具', run: playB64 },
    { id: 'jsonfmt', name: 'JSON', ico: '{ }', tag: '工具', run: playJsonfmt },
    { id: 'notes', name: '便签', ico: '📝', tag: '工具', run: playNotes },
    { id: 'todo', name: '待办', ico: '✅', tag: '工具', run: playTodo },
    { id: 'casefold', name: '大小写', ico: 'Aa', tag: '工具', run: playCasefold },
    { id: 'uuid', name: '随机ID', ico: '🪪', tag: '工具', run: playUuid },
    { id: 'counter', name: '计数', ico: '🔢', tag: '工具', run: playCounter },
    { id: 'decision', name: '二选一', ico: '🤞', tag: '工具', run: playDecision },
    { id: 'draw', name: '涂鸦', ico: '✏️', tag: '玩具', run: playDraw },
    { id: 'sand', name: '流沙', ico: '⌛', tag: '玩具', run: playSand },
    { id: 'bubbles', name: '泡泡', ico: '🫧', tag: '玩具', run: playBubbles },
    { id: 'wheel', name: '转盘', ico: '🎡', tag: '玩具', run: playWheel },
    { id: 'confetti', name: '彩带', ico: '🎉', tag: '玩具', run: playConfetti },
    { id: 'pixels', name: '像素画', ico: '🟦', tag: '玩具', run: playPixels },
    { id: 'spark', name: '火花', ico: '✨', tag: '玩具', run: playSpark },
    { id: 'breath', name: '呼吸', ico: '🌬️', tag: '氛围', run: playBreath },
    { id: 'lantern', name: '屏幕灯', ico: '🏮', tag: '氛围', run: playLantern },
    { id: 'noise', name: '白噪音', ico: '📻', tag: '氛围', run: playNoise },
    { id: 'palette', name: '配色', ico: '🌈', tag: '氛围', run: playPalette },
    { id: 'bigclock', name: '大时钟', ico: '🕰️', tag: '氛围', run: playBigclock },
    { id: 'stamp', name: '时间戳', ico: '🕒', tag: '工具', run: playStamp },
    { id: 'wordcount', name: '字数', ico: '🔤', tag: '工具', run: playWordcount },
    { id: 'percent', name: '百分比', ico: '%', tag: '工具', run: playPercent },
    { id: 'markdown', name: 'MD预览', ico: 'MD', tag: '工具', run: playMarkdown },
    { id: 'regex', name: '正则', ico: '.*', tag: '工具', run: playRegex },
    { id: 'worldtime', name: '世界钟', ico: '🌍', tag: '工具', run: playWorldtime },
    { id: 'lorem', name: '占位文', ico: '📄', tag: '工具', run: playLorem },
    { id: 'morse', name: '摩斯码', ico: '📡', tag: '工具', run: playMorse },
    { id: 'focus', name: '专注钟', ico: '🍅', tag: '工具', run: playFocus },
    { id: 'metronome', name: '节拍器', ico: '🥁', tag: '工具', run: playMetronome },
    { id: 'coin', name: '抛硬币', ico: '🪙', tag: '工具', run: playCoin },
    { id: 'balls', name: '弹球池', ico: '⚪', tag: '玩具', run: playBalls },
    { id: 'ripple', name: '水波', ico: '💧', tag: '玩具', run: playRipple },
    { id: 'matrix', name: '字符雨', ico: '🟩', tag: '玩具', run: playMatrix },
    { id: 'scramble', name: '扰码', ico: 'ABC', tag: '玩具', run: playScramble },
    { id: 'starfield', name: '星空', ico: '🌌', tag: '氛围', run: playStarfield },
    { id: 'quotes', name: '语录', ico: '💬', tag: '氛围', run: playQuotes },
    { id: 'rain', name: '雨声屏', ico: '🌧️', tag: '氛围', run: playRain },

    { id: 'bmi', name: 'BMI', ico: '体', tag: '工具', run: playBmi },
    { id: 'rmbupper', name: '金额大写', ico: '元', tag: '工具', run: playRmbupper },
    { id: 'urlcodec', name: 'URL编解码', ico: '链', tag: '工具', run: playUrlcodec },
    { id: 'slugify', name: 'Slug', ico: 'SL', tag: '工具', run: playSlugify },
    { id: 'randnum', name: '随机数', ico: '随', tag: '工具', run: playRandnum },
    { id: 'randpick', name: '抽签', ico: '抽', tag: '工具', run: playRandpick },
    { id: 'validate', name: '格式校验', ico: '验', tag: '工具', run: playValidate },
    { id: 'daysbetween', name: '日期间隔', ico: '日', tag: '工具', run: playDaysbetween },
    { id: 'tipcalc', name: '小费拆分', ico: '费', tag: '工具', run: playTipcalc },
    { id: 'loan', name: '月供估算', ico: '贷', tag: '工具', run: playLoan },
    { id: 'binhex', name: '进制转换', ico: '进', tag: '工具', run: playBinhex },
    { id: 'htmlent', name: 'HTML实体', ico: '<>', tag: '工具', run: playHtmlent },
    { id: 'linetools', name: '行处理', ico: '行', tag: '工具', run: playLinetools },
    { id: 'difftext', name: '文本对比', ico: '差', tag: '工具', run: playDifftext },
    { id: 'strength', name: '密码强度', ico: '强', tag: '工具', run: playStrength },
    { id: 'uuidbatch', name: '批量UUID', ico: '批', tag: '工具', run: playUuidbatch },
    { id: 'cronish', name: 'Cron说明', ico: 'CR', tag: '工具', run: playCronish },
    { id: 'colorcontrast2', name: '对比度', ico: '比', tag: '工具', run: playColorcontrast2 },
    { id: 'jwtlook', name: 'JWT查看', ico: 'JW', tag: '工具', run: playJwtlook },
    { id: 'ascii', name: 'ASCII表', ico: 'AS', tag: '工具', run: playAscii },
    { id: 'roman', name: '罗马数字', ico: '罗', tag: '工具', run: playRoman },
    { id: 'prime', name: '质数判断', ico: '质', tag: '工具', run: playPrime },
    { id: 'hashlite', name: '简易指纹', ico: '哈', tag: '工具', run: playHashlite },
    { id: 'clipboard', name: '剪贴板', ico: '贴', tag: '工具', run: playClipboard },
    { id: 'weekday', name: '星期查询', ico: '周', tag: '工具', run: playWeekday },
    { id: 'progressbar', name: '进度条', ico: '度', tag: '工具', run: playProgressbar },
    { id: 'invoice', name: '报价小条', ico: '票', tag: '工具', run: playInvoice },
    { id: 'morsebeep', name: '摩斯播报', ico: '嘀', tag: '工具', run: playMorsebeep },
    { id: 'wrap', name: '气泡膜', ico: '膜', tag: '玩具', run: playWrap },
    { id: 'pendulum', name: '钟摆', ico: '摆', tag: '玩具', run: playPendulum },
    { id: 'orbit2', name: '轨道', ico: '轨', tag: '玩具', run: playOrbit2 },
    { id: 'fireworks', name: '烟花', ico: '焰', tag: '玩具', run: playFireworks },
    { id: 'flipcard', name: '翻卡片', ico: '翻', tag: '玩具', run: playFlipcard },
    { id: 'shake', name: '振动板', ico: '震', tag: '玩具', run: playShake },
    { id: 'typewriter', name: '打字机', ico: '机', tag: '玩具', run: playTypewriter },
    { id: 'mirror', name: '镜像文本', ico: '镜', tag: '玩具', run: playMirror },
    { id: 'snow', name: '下雪', ico: '雪', tag: '氛围', run: playSnow },
    { id: 'candle', name: '烛光', ico: '烛', tag: '氛围', run: playCandle },
    { id: 'waves', name: '波浪', ico: '浪', tag: '氛围', run: playWaves },
    { id: 'orbit', name: '星环', ico: '环', tag: '氛围', run: playOrbit },
    { id: 'fireplace', name: '壁炉', ico: '火', tag: '氛围', run: playFireplace },
    { id: 'aquarium', name: '小鱼缸', ico: '鱼', tag: '氛围', run: playAquarium },
,
    { id: 'nav-baidu', name: '百度', ico: '🔗', mark: '百', tag: '导航', href: 'https://www.baidu.com', run: function(){ openHref('https://www.baidu.com'); } },
    { id: 'nav-google', name: 'Google', ico: '🔗', mark: 'G', tag: '导航', href: 'https://www.google.com', run: function(){ openHref('https://www.google.com'); } },
    { id: 'nav-bing', name: 'Bing', ico: '🔗', mark: 'B', tag: '导航', href: 'https://www.bing.com', run: function(){ openHref('https://www.bing.com'); } },
    { id: 'nav-bili', name: '哔哩哔哩', ico: '🔗', mark: 'B站', tag: '导航', href: 'https://www.bilibili.com', run: function(){ openHref('https://www.bilibili.com'); } },
    { id: 'nav-zhihu', name: '知乎', ico: '🔗', mark: '知', tag: '导航', href: 'https://www.zhihu.com', run: function(){ openHref('https://www.zhihu.com'); } },
    { id: 'nav-weibo', name: '微博', ico: '🔗', mark: '微', tag: '导航', href: 'https://weibo.com', run: function(){ openHref('https://weibo.com'); } },
    { id: 'nav-douyin', name: '抖音', ico: '🔗', mark: '抖', tag: '导航', href: 'https://www.douyin.com', run: function(){ openHref('https://www.douyin.com'); } },
    { id: 'nav-xhs', name: '小红书', ico: '🔗', mark: '红', tag: '导航', href: 'https://www.xiaohongshu.com', run: function(){ openHref('https://www.xiaohongshu.com'); } },
    { id: 'nav-github', name: 'GitHub', ico: '🔗', mark: 'GH', tag: '导航', href: 'https://github.com', run: function(){ openHref('https://github.com'); } },
    { id: 'nav-gitee', name: 'Gitee', ico: '🔗', mark: 'GT', tag: '导航', href: 'https://gitee.com', run: function(){ openHref('https://gitee.com'); } },
    { id: 'nav-npm', name: 'npm', ico: '🔗', mark: 'npm', tag: '导航', href: 'https://www.npmjs.com', run: function(){ openHref('https://www.npmjs.com'); } },
    { id: 'nav-mdn', name: 'MDN', ico: '🔗', mark: 'MDN', tag: '导航', href: 'https://developer.mozilla.org', run: function(){ openHref('https://developer.mozilla.org'); } },
    { id: 'nav-so', name: 'Stack Overflow', ico: '🔗', mark: 'SO', tag: '导航', href: 'https://stackoverflow.com', run: function(){ openHref('https://stackoverflow.com'); } },
    { id: 'nav-juejin', name: '掘金', ico: '🔗', mark: '掘', tag: '导航', href: 'https://juejin.cn', run: function(){ openHref('https://juejin.cn'); } },
    { id: 'nav-csdn', name: 'CSDN', ico: '🔗', mark: 'CSDN', tag: '导航', href: 'https://www.csdn.net', run: function(){ openHref('https://www.csdn.net'); } },
    { id: 'nav-runoob', name: '菜鸟教程', ico: '🔗', mark: '菜', tag: '导航', href: 'https://www.runoob.com', run: function(){ openHref('https://www.runoob.com'); } },
    { id: 'nav-leetcode', name: 'LeetCode', ico: '🔗', mark: 'LC', tag: '导航', href: 'https://leetcode.cn', run: function(){ openHref('https://leetcode.cn'); } },
    { id: 'nav-cf', name: 'Codeforces', ico: '🔗', mark: 'CF', tag: '导航', href: 'https://codeforces.com', run: function(){ openHref('https://codeforces.com'); } },
    { id: 'nav-wiki', name: '维基百科', ico: '🔗', mark: '维', tag: '导航', href: 'https://zh.wikipedia.org', run: function(){ openHref('https://zh.wikipedia.org'); } },
    { id: 'nav-translate', name: 'Google 翻译', ico: '🔗', mark: '译', tag: '导航', href: 'https://translate.google.com', run: function(){ openHref('https://translate.google.com'); } },
    { id: 'nav-maps', name: '谷歌地图', ico: '🔗', mark: '图', tag: '导航', href: 'https://maps.google.com', run: function(){ openHref('https://maps.google.com'); } },
    { id: 'nav-weather', name: '中国天气', ico: '🔗', mark: '天', tag: '导航', href: 'https://www.weather.com.cn', run: function(){ openHref('https://www.weather.com.cn'); } },
    { id: 'nav-12306', name: '12306', ico: '🔗', mark: '票', tag: '导航', href: 'https://www.12306.cn', run: function(){ openHref('https://www.12306.cn'); } },
    { id: 'nav-kuaidi', name: '快递100', ico: '🔗', mark: '递', tag: '导航', href: 'https://www.kuaidi100.com', run: function(){ openHref('https://www.kuaidi100.com'); } },
    { id: 'nav-taobao', name: '淘宝', ico: '🔗', mark: '淘', tag: '导航', href: 'https://www.taobao.com', run: function(){ openHref('https://www.taobao.com'); } },
    { id: 'nav-jd', name: '京东', ico: '🔗', mark: '京', tag: '导航', href: 'https://www.jd.com', run: function(){ openHref('https://www.jd.com'); } },
    { id: 'nav-pdd', name: '拼多多', ico: '🔗', mark: '拼', tag: '导航', href: 'https://www.pinduoduo.com', run: function(){ openHref('https://www.pinduoduo.com'); } },
    { id: 'nav-ymusic', name: '网易云音乐', ico: '🔗', mark: '云', tag: '导航', href: 'https://music.163.com', run: function(){ openHref('https://music.163.com'); } },
    { id: 'nav-ytb', name: 'YouTube', ico: '🔗', mark: 'YT', tag: '导航', href: 'https://www.youtube.com', run: function(){ openHref('https://www.youtube.com'); } },
    { id: 'nav-x', name: 'X / Twitter', ico: '🔗', mark: 'X', tag: '导航', href: 'https://x.com', run: function(){ openHref('https://x.com'); } },
    { id: 'nav-reddit', name: 'Reddit', ico: '🔗', mark: 'R', tag: '导航', href: 'https://www.reddit.com', run: function(){ openHref('https://www.reddit.com'); } },
    { id: 'nav-ph', name: 'Product Hunt', ico: '🔗', mark: 'PH', tag: '导航', href: 'https://www.producthunt.com', run: function(){ openHref('https://www.producthunt.com'); } },
    { id: 'nav-chatgpt', name: 'ChatGPT', ico: '🔗', mark: 'GPT', tag: '导航', href: 'https://chatgpt.com', run: function(){ openHref('https://chatgpt.com'); } },
    { id: 'nav-claude', name: 'Claude', ico: '🔗', mark: 'CL', tag: '导航', href: 'https://claude.ai', run: function(){ openHref('https://claude.ai'); } },
    { id: 'nav-grok', name: 'Grok', ico: '🔗', mark: 'GK', tag: '导航', href: 'https://grok.com', run: function(){ openHref('https://grok.com'); } },
    { id: 'nav-gemini', name: 'Gemini', ico: '🔗', mark: 'GM', tag: '导航', href: 'https://gemini.google.com', run: function(){ openHref('https://gemini.google.com'); } },
    { id: 'nav-notion', name: 'Notion', ico: '🔗', mark: 'NO', tag: '导航', href: 'https://www.notion.so', run: function(){ openHref('https://www.notion.so'); } },
    { id: 'nav-figma', name: 'Figma', ico: '🔗', mark: 'FG', tag: '导航', href: 'https://www.figma.com', run: function(){ openHref('https://www.figma.com'); } },
    { id: 'nav-canva', name: 'Canva', ico: '🔗', mark: 'CV', tag: '导航', href: 'https://www.canva.com', run: function(){ openHref('https://www.canva.com'); } },
    { id: 'nav-iconfont', name: 'iconfont', ico: '🔗', mark: '图', tag: '导航', href: 'https://www.iconfont.cn', run: function(){ openHref('https://www.iconfont.cn'); } },
    { id: 'nav-unsplash', name: 'Unsplash', ico: '🔗', mark: '图', tag: '导航', href: 'https://unsplash.com', run: function(){ openHref('https://unsplash.com'); } },
    { id: 'nav-pexels', name: 'Pexels', ico: '🔗', mark: '图', tag: '导航', href: 'https://www.pexels.com', run: function(){ openHref('https://www.pexels.com'); } },
    { id: 'nav-coolors', name: 'Coolors', ico: '🔗', mark: '色', tag: '导航', href: 'https://coolors.co', run: function(){ openHref('https://coolors.co'); } },
    { id: 'nav-regex101', name: 'Regex101', ico: '🔗', mark: 'RE', tag: '导航', href: 'https://regex101.com', run: function(){ openHref('https://regex101.com'); } },
    { id: 'nav-jsoncn', name: 'JSON.cn', ico: '🔗', mark: 'JS', tag: '导航', href: 'https://www.json.cn', run: function(){ openHref('https://www.json.cn'); } },
    { id: 'nav-caniuse', name: 'Can I use', ico: '🔗', mark: 'CI', tag: '导航', href: 'https://caniuse.com', run: function(){ openHref('https://caniuse.com'); } },
    { id: 'nav-bundle', name: 'Bundlephobia', ico: '🔗', mark: 'BP', tag: '导航', href: 'https://bundlephobia.com', run: function(){ openHref('https://bundlephobia.com'); } },
    { id: 'nav-archive', name: 'Internet Archive', ico: '🔗', mark: 'IA', tag: '导航', href: 'https://archive.org', run: function(){ openHref('https://archive.org'); } },
    { id: 'nav-wayback', name: 'Wayback Machine', ico: '🔗', mark: 'WB', tag: '导航', href: 'https://web.archive.org', run: function(){ openHref('https://web.archive.org'); } },
    { id: 'nav-speed', name: 'Fast.com', ico: '🔗', mark: '速', tag: '导航', href: 'https://fast.com', run: function(){ openHref('https://fast.com'); } },
    { id: 'nav-ip', name: 'IP 查询', ico: '🔗', mark: 'IP', tag: '导航', href: 'https://www.ipip.net', run: function(){ openHref('https://www.ipip.net'); } },
    { id: 'nav-timeis', name: 'time.is', ico: '🔗', mark: '时', tag: '导航', href: 'https://time.is', run: function(){ openHref('https://time.is'); } },
    { id: 'nav-wolfram', name: 'WolframAlpha', ico: '🔗', mark: 'WA', tag: '导航', href: 'https://www.wolframalpha.com', run: function(){ openHref('https://www.wolframalpha.com'); } },
    { id: 'nav-oeis', name: 'OEIS', ico: '🔗', mark: 'OE', tag: '导航', href: 'https://oeis.org', run: function(){ openHref('https://oeis.org'); } },
    { id: 'nav-arxiv', name: 'arXiv', ico: '🔗', mark: 'ar', tag: '导航', href: 'https://arxiv.org', run: function(){ openHref('https://arxiv.org'); } },
    { id: 'nav-v2ex', name: 'V2EX', ico: '🔗', mark: 'V2', tag: '导航', href: 'https://www.v2ex.com', run: function(){ openHref('https://www.v2ex.com'); } },
    { id: 'nav-sspai', name: '少数派', ico: '🔗', mark: '少', tag: '导航', href: 'https://sspai.com', run: function(){ openHref('https://sspai.com'); } },
    { id: 'nav-36kr', name: '36氪', ico: '🔗', mark: '氪', tag: '导航', href: 'https://36kr.com', run: function(){ openHref('https://36kr.com'); } },
    { id: 'nav-hackernews', name: 'Hacker News', ico: '🔗', mark: 'HN', tag: '导航', href: 'https://news.ycombinator.com', run: function(){ openHref('https://news.ycombinator.com'); } },
    { id: 'nav-product', name: '少数备忘', ico: '🔗', mark: '站', tag: '导航', href: 'https://han666.online', run: function(){ openHref('https://han666.online'); } },
    { id: 'nav-dribbble', name: 'Dribbble', ico: '🔗', mark: 'DR', tag: '导航', href: 'https://dribbble.com', run: function(){ openHref('https://dribbble.com'); } },
    { id: 'nav-behance', name: 'Behance', ico: '🔗', mark: 'BE', tag: '导航', href: 'https://www.behance.net', run: function(){ openHref('https://www.behance.net'); } },
    { id: 'nav-codepen', name: 'CodePen', ico: '🔗', mark: 'CP', tag: '导航', href: 'https://codepen.io', run: function(){ openHref('https://codepen.io'); } },
    { id: 'nav-jsfiddle', name: 'JSFiddle', ico: '🔗', mark: 'JF', tag: '导航', href: 'https://jsfiddle.net', run: function(){ openHref('https://jsfiddle.net'); } },
    { id: 'nav-replit', name: 'Replit', ico: '🔗', mark: 'RP', tag: '导航', href: 'https://replit.com', run: function(){ openHref('https://replit.com'); } },
    { id: 'nav-stackoverflow', name: 'StackOverflow', ico: '🔗', mark: 'SO', tag: '导航', href: 'https://stackoverflow.com', run: function(){ openHref('https://stackoverflow.com'); } },
    { id: 'nav-gitlab', name: 'GitLab', ico: '🔗', mark: 'GL', tag: '导航', href: 'https://gitlab.com', run: function(){ openHref('https://gitlab.com'); } },
    { id: 'nav-docker', name: 'Docker Hub', ico: '🔗', mark: 'DK', tag: '导航', href: 'https://hub.docker.com', run: function(){ openHref('https://hub.docker.com'); } },
    { id: 'nav-kaggle', name: 'Kaggle', ico: '🔗', mark: 'KG', tag: '导航', href: 'https://www.kaggle.com', run: function(){ openHref('https://www.kaggle.com'); } },
    { id: 'nav-huggingface', name: 'Hugging Face', ico: '🔗', mark: 'HF', tag: '导航', href: 'https://huggingface.co', run: function(){ openHref('https://huggingface.co'); } },
    { id: 'nav-papers', name: 'Papers with Code', ico: '🔗', mark: 'PC', tag: '导航', href: 'https://paperswithcode.com', run: function(){ openHref('https://paperswithcode.com'); } },
    { id: 'nav-zhihu-daily', name: '知乎日报', ico: '🔗', mark: '报', tag: '导航', href: 'https://daily.zhihu.com', run: function(){ openHref('https://daily.zhihu.com'); } }



  ];

  LIST.forEach(g => { g.cat = catOf(g.id); });
  if (typeof window.HanProInstall === 'function') {
    window.HanProInstall({
      openArena,
      closeArena,
      el,
      setCleanup: (fn) => { cleanup = fn; },
      BEST,
      SETBEST,
      LIST,
      CAT_MAP,
    });
    LIST.forEach(g => { if (!g.cat) g.cat = catOf(g.id); });
  }
  if (typeof window.HanRizhiInstall === 'function') {
    window.HanRizhiInstall({
      openArena,
      closeArena,
      el,
      setCleanup: (fn) => { cleanup = fn; },
      LIST,
      CAT_MAP,
    });
    LIST.forEach(g => { if (!g.cat) g.cat = catOf(g.id); });
  }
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
  function renderFilters() {
    filtersEl.innerHTML = '';
    const primary = CATS.filter(c => ['all','tools','langteng','links','toys','chill','play'].includes(c.id));
    primary.forEach(c => {
      const n = c.id === 'all' ? LIST.length
        : c.id === 'play' ? LIST.filter(isPlayish).length
        : LIST.filter(g => g.cat === c.id).length;
      const on = filterCat === c.id || (c.id === 'play' && PLAY_CATS.has(filterCat));
      const b = el('button', {
        type: 'button', className: on ? 'on' : '',
        text: c.label + ' ' + n, role: 'tab', 'aria-selected': on ? 'true' : 'false',
        onClick: () => { setFilterCat(c.id, { scroll: 'catalog' }); },
      });
      filtersEl.appendChild(b);
    });
  }
  function catLabel(cat) {
    return (CATS.find(c => c.id === cat) || {}).label || cat;
  }
  function iconNode(g) {
    return el('span', { className: 'ico-mark cat-' + (g.cat || 'tools'), text: markOf(g) });
  }
  function gameButton(g) {
    const best = BEST(g.id);
    if (isToolish(g) || isLinkish(g)) {
      const sub = isLinkish(g) ? linkHost(g) : (best ? ('成绩 ' + best) : (g.tag || catLabel(g.cat) || '工具'));
      const b = el('button', { className: 'row-item' + (isLinkish(g) ? ' is-link' : '') + (best ? ' has-best' : ''), type: 'button', 'data-id': g.id }, [
        iconNode(g),
        el('span', { className: 'row-main' }, [
          el('span', { className: 'name', text: g.name }),
          el('span', { className: 'sub', text: sub }),
        ]),
        el('span', { className: 'row-go', 'aria-hidden': 'true', text: '›' }),
      ]);
      b.addEventListener('click', () => launch(g));
      return b;
    }
    const kind = g.cat === 'toys' ? 'is-toy' : g.cat === 'chill' ? 'is-chill' : 'is-play';
    const sub = best ? ('最佳 ' + best) : (catLabel(g.cat) || g.tag || '娱乐');
    const b = el('button', { className: ('game ' + kind + (best ? ' has-best' : '')).trim(), type: 'button', 'data-id': g.id }, [
      iconNode(g),
      el('span', { className: 'name', text: g.name }),
      el('span', { className: 'sub', text: sub }),
    ]);
    b.addEventListener('click', () => launch(g));
    return b;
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
    const paintGroup = (title, desc, list, asList) => {
      if (!list.length) return;
      const sec = el('div', { className: 'sec' }, [
        el('div', {}, [
          el('strong', { text: title }),
          desc ? el('span', { className: 'sec-desc', text: desc }) : '',
        ].filter(Boolean)),
        el('span', { text: String(list.length) }),
      ]);
      const wrap = el('div', { className: asList ? 'rows' : 'games' });
      list.forEach(g => wrap.appendChild(gameButton(g)));
      catalogEl.appendChild(sec);
      catalogEl.appendChild(wrap);
    };
    if (filterCat !== 'all' || filterQ) {
      const label = filterQ ? ('搜索「' + filterQ.trim() + '」') : (CATS.find(c => c.id === filterCat)?.label || '');
      const desc = (!filterQ && filterCat !== 'all') ? (CAT_DESC[filterCat] || '') : '';
      const tools = items.filter(isToolish);
      const rest = items.filter(g => !isToolish(g));
      const linkItems = items.filter(isLinkish);
      const toolItems = items.filter(isToolish);
      const other = items.filter(g => !isToolish(g) && !isLinkish(g));
      if (filterCat === 'tools' || filterCat === 'langteng') paintGroup(label, desc, items, true);
      else if (filterCat === 'links') paintGroup(label, desc, items, true);
      else if (toolItems.length || linkItems.length) {
        if (toolItems.length) paintGroup('工具', CAT_DESC.tools, toolItems, true);
        if (linkItems.length) paintGroup('导航', CAT_DESC.links, linkItems, true);
        if (other.length) paintGroup(filterQ ? '其他结果' : label, desc, other, false);
      } else paintGroup(label, desc, items, false);
      return;
    }
    paintGroup('工具', CAT_DESC.tools, LIST.filter(isToolish), true);
    paintGroup('导航', CAT_DESC.links, LIST.filter(isLinkish), true);
    paintGroup('玩具', CAT_DESC.toys, LIST.filter(g => g.cat === 'toys'), false);
    paintGroup('氛围', CAT_DESC.chill, LIST.filter(g => g.cat === 'chill'), false);
    CATS.filter(c => PLAY_CATS.has(c.id)).forEach(c => {
      paintGroup(c.label, CAT_DESC[c.id] || '', LIST.filter(g => g.cat === c.id), false);
    });
  }

  function byId(id) { return LIST.find(g => g.id === id); }
  function renderZones() {
    const host = document.getElementById('zones');
    if (!host) return;
    host.innerHTML = '';
    const zones = [
      { cat: 'tools', title: '工具', desc: '换算、便签、计时、文本', tip: '进入' },
      { cat: 'langteng', title: '郎腾', desc: '外勤日志筛选', tip: '进入' },
      { cat: 'links', title: '导航', desc: '常用网站外链跳转', tip: '进入' },
      { cat: 'toys', title: '玩具', desc: '涂鸦、流沙、转盘', tip: '进入' },
      { cat: 'chill', title: '氛围', desc: '呼吸、声景、星空', tip: '进入' },
      { cat: 'play', title: '娱乐', desc: '短局游戏合集', tip: '进入' },
    ];
    zones.forEach(z => {
      const n = z.cat === 'play' ? LIST.filter(isPlayish).length : LIST.filter(g => g.cat === z.cat).length;
      const b = el('button', { className: 'zone', type: 'button' }, [
        el('strong', { text: z.title }),
        el('span', { text: z.desc }),
        el('em', { text: z.tip + ' · ' + n }),
      ]);
      b.onclick = () => { setFilterCat(z.cat); };
      host.appendChild(b);
    });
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
    catalogEl.querySelectorAll('.game, .row-item').forEach(btn => {
      const id = btn.dataset.id;
      const sub = btn.querySelector('.sub');
      if (!sub || !id) return;
      const g = LIST.find(x => x.id === id);
      const v = BEST(id);
      btn.classList.toggle('has-best', !!v);
      sub.textContent = v ? ((isToolish(g) ? '成绩 ' : '最佳 ') + v) : (g ? (isLinkish(g) ? linkHost(g) : (catLabel(g.cat) || g.tag || '')) : '');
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
/* Boot must dismiss even if FX/audio init fails */
  (function dismissBoot() {
    const boot = document.getElementById('boot');
    const page = document.getElementById('pageRoot');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finish = () => {
      if (!boot || boot.classList.contains('hide')) return;
      boot.classList.add('hide');
      if (page) page.classList.add('enter');
      setTimeout(() => boot.classList.add('gone'), 420);
    };
    if (reduce) finish();
    else setTimeout(finish, 180);
    setTimeout(finish, 600); // hard failsafe
  })();

  /* —— FX / sound: 奶龙大笑 + 黄色果冻点击特效 —— */
  try {
  FX = (() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const layer = document.getElementById('fx');
    const toasts = document.getElementById('toasts');
    const boot = document.getElementById('boot');
    const page = document.getElementById('pageRoot');
    let soundOn = localStorage.getItem('han666-sound') !== '0';
    let fxOn = localStorage.getItem('han666-fx') !== '0' && !reduce;
    let audioCtx = null;
    let sparkBudget = 0;
    let lastLaugh = 0;
    const NAI = ['#FFE14A', '#FFD12E', '#FFF7C2', '#FF7B9A', '#5BB85A', '#FFB020', '#fff'];
    // v20261230b: fuller ~2.2s 奶龙大笑; only .game cards trigger it
    const LAUGH_DATA = 'data:audio/mpeg;base64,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';
    const assetBase = (location.href.replace(/[#?].*$/, '').replace(/[^/]+$/, '') || './') + 'nailong-cur/';
    const laughUrls = [LAUGH_DATA, LAUGH_DATA, assetBase + 'laugh.mp3'];
    let laughBufShort = null;
    let laughBuf = null;
    let laughLoading = null;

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
        if (!laughBuf && !laughBufShort) {
          return decodeUrl(laughUrls[2]).then(b => { laughBuf = b; return b; });
        }
        return laughBufShort || laughBuf;
      }).catch(() => null).finally(() => { laughLoading = null; });
      return laughLoading;
    }
    loadLaugh();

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
    function ripple(x, y, size = 28) {
      if (!canSpark()) return;
      const n = document.createElement('div');
      n.className = 'fx-ripple';
      n.style.left = x + 'px'; n.style.top = y + 'px';
      n.style.width = n.style.height = size + 'px';
      addTemp(n, 560);
    }
    function burst(x, y, count = 12) {
      if (!canSpark()) return;
      const n = Math.min(count, 18);
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.35;
        const d = 22 + Math.random() * 42;
        const kind = i % 3;
        if (kind === 0) {
          const s = document.createElement('div');
          s.className = 'fx-spark';
          s.style.left = x + 'px'; s.style.top = y + 'px';
          s.style.setProperty('--tx', Math.cos(a) * d + 'px');
          s.style.setProperty('--ty', Math.sin(a) * d + 'px');
          s.style.background = NAI[i % NAI.length];
          s.style.width = s.style.height = (5 + Math.random() * 5) + 'px';
          addTemp(s, 560);
        } else if (kind === 1) {
          const b = document.createElement('div');
          b.className = 'fx-blob';
          b.style.left = x + 'px'; b.style.top = y + 'px';
          b.style.setProperty('--tx', Math.cos(a) * d * 0.85 + 'px');
          b.style.setProperty('--ty', Math.sin(a) * d * 0.85 + 'px');
          b.style.width = b.style.height = (10 + Math.random() * 10) + 'px';
          addTemp(b, 680);
        } else {
          const ar = document.createElement('div');
          ar.className = 'fx-arrow';
          ar.style.left = x + 'px'; ar.style.top = y + 'px';
          ar.style.setProperty('--tx', Math.cos(a) * d + 'px');
          ar.style.setProperty('--ty', Math.sin(a) * d + 'px');
          ar.style.setProperty('--rot', (Math.random() * 80 - 40) + 'deg');
          ar.style.borderBottomColor = NAI[i % 3];
          addTemp(ar, 620);
        }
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
      const interactive = !!e.target.closest?.('button,.game,.hall-row,.recent-chip,.filters button,.icon-btn');
      ripple(e.clientX, e.clientY, interactive ? 34 : 22);
      burst(e.clientX, e.clientY, interactive ? 14 : 8);
      // 只有点游戏卡片才播奶龙大笑
      if (card) laugh(1, 0.58, true);
    }

    document.addEventListener('pointerdown', click, { passive: true });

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
      toast(fxOn ? '果冻特效开' : '点击特效关');
      if (fxOn) {
        const r = document.getElementById('btnFx').getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, 16);
      }
    };
    /* skip ready toast — less noise on every visit */

    syncToggles();
    return { toast, confetti, highscore, burst, beep, laugh };
  })();
  } catch (err) {
    console.warn('FX init failed', err);
    const boot = document.getElementById('boot');
    if (boot) { boot.classList.add('hide'); setTimeout(() => boot.classList.add('gone'), 420); }
  }
})();
