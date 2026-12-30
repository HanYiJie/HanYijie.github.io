/* han666 premium dual-input games — pointer events, light glass arena */
(function () {
  function install(api) {
    if (!api || !api.LIST) return;
    const { openArena, el, setCleanup, BEST, SETBEST, LIST, CAT_MAP } = api;

    const fine = matchMedia('(pointer: fine)').matches;

    function makeCanvas(w = 360, h = 520) {
      const canvas = el('canvas', { className: 'board board-pro', width: String(w), height: String(h) });
      canvas.style.touchAction = 'none';
      canvas.style.userSelect = 'none';
      canvas.setAttribute('data-cross', '1');
      return canvas;
    }

    function fitCanvas(canvas, baseW, baseH) {
      const host = document.getElementById('arenaBody');
      const maxW = Math.min(420, Math.max(280, (host?.clientWidth || 360) - 8));
      const scale = Math.min(1, maxW / baseW);
      canvas.style.width = Math.round(baseW * scale) + 'px';
      canvas.style.height = Math.round(baseH * scale) + 'px';
      return scale;
    }

    function ptr(canvas, baseW, baseH) {
      const map = (e) => {
        const r = canvas.getBoundingClientRect();
        return {
          x: ((e.clientX - r.left) / Math.max(1, r.width)) * baseW,
          y: ((e.clientY - r.top) / Math.max(1, r.height)) * baseH,
        };
      };
      return map;
    }

    function hushScroll(canvas) {
      const block = (e) => e.preventDefault();
      canvas.addEventListener('touchstart', block, { passive: false });
      canvas.addEventListener('touchmove', block, { passive: false });
    }

    /* —— 1. 星轨投篮 —— */
    function playHoop() {
      const W = 360, H = 540;
      openArena('星轨投篮 · <b id="sc">0</b>', fine ? '按住下拉蓄力，松手出手' : '按住下拉蓄力，松手投出');
      const canvas = makeCanvas(W, H);
      arenaBody.appendChild(canvas);
      fitCanvas(canvas, W, H);
      hushScroll(canvas);
      const ctx = canvas.getContext('2d');
      const map = ptr(canvas, W, H);

      let score = 0, streak = 0, bestStreak = 0;
      let ball = null, pulling = false, ox = 0, oy = 0, mx = 0, my = 0;
      let sparks = [], shake = 0, wonFlash = 0;
      let hoopX = 180, rimY = 118, rimR = 34;
      let raf = 0, alive = true;

      const resetBall = () => {
        ball = { x: 180, y: 455, vx: 0, vy: 0, r: 14, flying: false, scored: false };
      };
      resetBall();

      const addSpark = (x, y, n = 14) => {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2;
          const s = 1.5 + Math.random() * 3.5;
          sparks.push({
            x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
            life: 1, c: Math.random() > .4 ? '#b6f000' : '#3d6ef5'
          });
        }
      };

      const onDown = (e) => {
        if (!alive || (ball && ball.flying)) return;
        canvas.setPointerCapture?.(e.pointerId);
        const p = map(e);
        pulling = true;
        ox = ball.x; oy = ball.y;
        mx = p.x; my = p.y;
      };
      const onMove = (e) => {
        if (!pulling) return;
        const p = map(e);
        mx = p.x; my = Math.min(H - 20, Math.max(oy, p.y));
      };
      const onUp = (e) => {
        if (!pulling || !ball) return;
        pulling = false;
        try { canvas.releasePointerCapture?.(e.pointerId); } catch {}
        const p = map(e);
        mx = p.x; my = p.y;
        const dx = ox - mx;
        const dy = oy - my;
        const power = Math.min(22, Math.hypot(dx, dy) * 0.14);
        if (power < 2.2) return;
        const ang = Math.atan2(dy, dx);
        ball.vx = Math.cos(ang) * power;
        ball.vy = Math.sin(ang) * power - 2.2;
        ball.flying = true;
        ball.scored = false;
      };

      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onUp);

      const drawCourt = () => {
        const sky = ctx.createLinearGradient(0, 0, 0, H * 0.55);
        sky.addColorStop(0, '#c9daf5');
        sky.addColorStop(1, '#eef3fa');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H * 0.55);

        const floor = ctx.createLinearGradient(0, H * 0.5, 0, H);
        floor.addColorStop(0, '#d4b48a');
        floor.addColorStop(0.5, '#c49a6c');
        floor.addColorStop(1, '#a87b4f');
        ctx.fillStyle = floor;
        ctx.fillRect(0, H * 0.5, W, H * 0.5);

        // floor planks
        ctx.strokeStyle = 'rgba(90,55,25,.12)';
        ctx.lineWidth = 1;
        for (let y = H * 0.52; y < H; y += 18) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }

        // key paint
        ctx.fillStyle = 'rgba(61,110,245,.10)';
        ctx.fillRect(hoopX - 70, H * 0.55, 140, H * 0.28);
        ctx.strokeStyle = 'rgba(255,255,255,.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(hoopX - 70, H * 0.55, 140, H * 0.28);
        ctx.beginPath();
        ctx.arc(hoopX, H * 0.55 + H * 0.28, 70, 0, Math.PI);
        ctx.stroke();

        // soft ambient glow
        const glow = ctx.createRadialGradient(hoopX, rimY, 10, hoopX, rimY, 120);
        glow.addColorStop(0, 'rgba(182,240,0,.18)');
        glow.addColorStop(1, 'rgba(182,240,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(hoopX - 120, rimY - 120, 240, 240);

        // backboard
        ctx.fillStyle = 'rgba(255,255,255,.95)';
        ctx.strokeStyle = 'rgba(21,32,51,.16)';
        ctx.lineWidth = 2;
        roundRect(ctx, hoopX - 58, rimY - 72, 116, 80, 10);
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(61,110,245,.4)';
        ctx.lineWidth = 3;
        ctx.strokeRect(hoopX - 26, rimY - 50, 52, 34);

        // pole + arm
        ctx.strokeStyle = 'rgba(21,32,51,.25)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(hoopX, rimY + 8);
        ctx.lineTo(hoopX, rimY + 78);
        ctx.stroke();

        // rim
        ctx.strokeStyle = '#ff6a00';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(hoopX, rimY, rimR, Math.PI * 0.05, Math.PI * 0.95);
        ctx.stroke();
        ctx.strokeStyle = '#ff9f1c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(hoopX, rimY, rimR - 3, Math.PI * 0.08, Math.PI * 0.92);
        ctx.stroke();

        // net
        ctx.strokeStyle = 'rgba(255,255,255,.85)';
        ctx.lineWidth = 1.3;
        for (let i = -4; i <= 4; i++) {
          ctx.beginPath();
          ctx.moveTo(hoopX + i * 7.2, rimY + 3);
          ctx.quadraticCurveTo(hoopX + i * 4.5, rimY + 26, hoopX + i * 2.2, rimY + 48);
          ctx.stroke();
        }
        for (let r = 0; r < 3; r++) {
          ctx.beginPath();
          ctx.ellipse(hoopX, rimY + 14 + r * 12, rimR - 6 - r * 5, 5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      };

      const drawBall = (b) => {
        // shadow
        ctx.fillStyle = 'rgba(21,32,51,.18)';
        ctx.beginPath();
        ctx.ellipse(b.x, Math.min(H - 8, b.y + b.r + 6), b.r * 0.9, b.r * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();

        const grd = ctx.createRadialGradient(b.x - 5, b.y - 6, 2, b.x, b.y, b.r);
        grd.addColorStop(0, '#ffd166');
        grd.addColorStop(0.55, '#fb8500');
        grd.addColorStop(1, '#d00000');
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(80,20,0,.4)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * .72, -0.4, 1.1);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(b.x - b.r * .7, b.y);
        ctx.quadraticCurveTo(b.x, b.y - 4, b.x + b.r * .7, b.y);
        ctx.stroke();
      };

      const loop = () => {
        if (!alive) return;
        raf = requestAnimationFrame(loop);
        if (shake > 0) shake *= .86;
        const sx = (Math.random() - .5) * shake;
        const sy = (Math.random() - .5) * shake;
        ctx.save();
        ctx.translate(sx, sy);
        drawCourt();

        // aim guide
        if (pulling && ball && !ball.flying) {
          const dx = ox - mx, dy = oy - my;
          const power = Math.min(22, Math.hypot(dx, dy) * 0.14);
          const ang = Math.atan2(dy, dx);
          let px = ball.x, py = ball.y, vx = Math.cos(ang) * power, vy = Math.sin(ang) * power - 2.2;
          ctx.fillStyle = 'rgba(61,110,245,.45)';
          for (let i = 0; i < 16; i++) {
            vy += 0.42;
            px += vx; py += vy;
            if (i % 2 === 0) {
              ctx.beginPath();
              ctx.arc(px, py, 2.4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.strokeStyle = 'rgba(21,32,51,.2)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(ball.x, ball.y);
          ctx.lineTo(mx, my);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        if (ball) {
          if (ball.flying) {
            ball.vy += 0.42;
            ball.x += ball.vx;
            ball.y += ball.vy;
            ball.vx *= 0.998;

            // backboard bounce
            if (ball.y < rimY - 8 && ball.y > rimY - 70 && Math.abs(ball.x - hoopX) < 58 && ball.vy < 0) {
              // approaching from below board face roughly
            }
            if (ball.y < rimY - 12 && ball.y > rimY - 68 && Math.abs(ball.x - hoopX) < 55 && ball.vy < 0 && ball.y + ball.r > rimY - 70) {
              if (ball.y - ball.r < rimY - 70 + 8) {
                ball.vy *= -0.45;
                ball.y = rimY - 70 + ball.r + 1;
              }
            }

            // rim collision (sides)
            const dx = ball.x - hoopX;
            const dy = ball.y - rimY;
            const dist = Math.hypot(dx, dy);
            if (dist < rimR + ball.r && dist > rimR - 6 && ball.y < rimY + 8) {
              const nx = dx / (dist || 1), ny = dy / (dist || 1);
              const dot = ball.vx * nx + ball.vy * ny;
              if (dot < 0) {
                ball.vx -= 1.6 * dot * nx;
                ball.vy -= 1.6 * dot * ny;
                ball.vx *= 0.82;
                ball.vy *= 0.82;
              }
            }

            // score: pass through hoop downward
            if (!ball.scored && ball.vy > 0 && Math.abs(ball.x - hoopX) < rimR - 8 && ball.y > rimY && ball.y < rimY + 22) {
              ball.scored = true;
              streak++;
              bestStreak = Math.max(bestStreak, streak);
              const add = 1 + Math.min(4, Math.floor(streak / 2));
              score += add;
              const sc = document.getElementById('sc');
              if (sc) sc.textContent = String(score);
              SETBEST('hoop', score);
              SETBEST('aim', score);
              addSpark(hoopX, rimY + 10, 22);
              shake = 5;
              wonFlash = 1;
            }

            if (ball.y > H + 40 || ball.x < -40 || ball.x > W + 40) {
              if (!ball.scored) streak = 0;
              resetBall();
            }
          }
          drawBall(ball);
        }

        // sparks
        sparks = sparks.filter((s) => {
          s.x += s.vx; s.y += s.vy; s.vy += 0.12; s.life -= 0.03;
          if (s.life <= 0) return false;
          ctx.globalAlpha = s.life;
          ctx.fillStyle = s.c;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          return true;
        });

        if (wonFlash > 0) {
          ctx.fillStyle = `rgba(182,240,0,${wonFlash * 0.18})`;
          ctx.fillRect(0, 0, W, H);
          wonFlash *= 0.9;
        }

        // HUD
        ctx.fillStyle = 'rgba(21,32,51,.55)';
        ctx.font = '600 13px Manrope,sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('连击 ' + streak, 16, 28);
        ctx.textAlign = 'right';
        ctx.fillText('最佳连击 ' + bestStreak, W - 16, 28);

        ctx.restore();
      };
      loop();
      setCleanup(() => { alive = false; cancelAnimationFrame(raf); });
    }

    /* —— 2. 节拍环 —— */
    function playPulse() {
      const W = 360, H = 420;
      openArena('节拍环 · <b id="sc">0</b>', fine ? '圆环重合时点击 / 空格' : '圆环重合时点屏幕');
      const canvas = makeCanvas(W, H);
      arenaBody.appendChild(canvas);
      fitCanvas(canvas, W, H);
      hushScroll(canvas);
      const ctx = canvas.getContext('2d');

      let score = 0, combo = 0, miss = 0;
      let phase = 0, speed = 0.024, target = 0.72;
      let flash = 0, pulse = 0, raf = 0, alive = true;
      let judging = false;
      let armedAt = performance.now() + 900;

      const judge = () => {
        if (!alive || judging) return;
        judging = true;
        const err = Math.abs(phase - target);
        const hit = err < 0.07;
        const close = err < 0.12;
        if (hit) {
          combo++;
          const add = 10 + combo * 2;
          score += add;
          flash = 1;
          pulse = 1;
          speed = Math.min(0.055, speed + 0.0012);
          target = 0.55 + Math.random() * 0.3;
        } else if (close) {
          combo = Math.max(0, combo - 1);
          score += 3;
          flash = 0.45;
        } else {
          combo = 0;
          miss++;
          flash = -1;
          if (miss >= 3) {
            alive = false;
            SETBEST('pulse', score);
            arenaTip.textContent = '结束 · 得分 ' + score;
            offerRetry(playPulse);
          }
        }
        const sc = document.getElementById('sc');
        if (sc) sc.textContent = String(score);
        SETBEST('pulse', score);
        phase = 0;
        setTimeout(() => { judging = false; }, 120);
      };

      canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); judge(); });
      const onKey = (e) => {
        if (e.code === 'Space' || e.key === ' ') { e.preventDefault(); judge(); }
      };
      window.addEventListener('keydown', onKey);

      const loop = () => {
        if (!alive && flash === 0) return;
        raf = requestAnimationFrame(loop);
        if (alive) {
          if (performance.now() >= armedAt) phase += speed;
          if (phase > 1.15) {
            // auto miss after grace
            combo = 0;
            miss++;
            flash = -1;
            phase = 0;
            target = 0.55 + Math.random() * 0.3;
            if (miss >= 3) {
              alive = false;
              SETBEST('pulse', score);
              arenaTip.textContent = '结束 · 得分 ' + score;
              offerRetry(playPulse);
            }
            const sc = document.getElementById('sc');
            if (sc) sc.textContent = String(score);
          }
        }

        const g = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 220);
        g.addColorStop(0, '#f7fafc');
        g.addColorStop(1, '#dbe7f6');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        const cx = W / 2, cy = H / 2 + 10;
        const maxR = 128;
        const curR = 28 + phase * maxR;
        const tgtR = 28 + target * maxR;

        // target ring
        ctx.strokeStyle = 'rgba(61,110,245,.55)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(cx, cy, tgtR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.7)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // expanding ring
        ctx.strokeStyle = flash > 0 ? `rgba(182,240,0,${0.5 + flash * 0.5})` : 'rgba(21,32,51,.55)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, cy, curR, 0, Math.PI * 2);
        ctx.stroke();

        if (pulse > 0) {
          ctx.strokeStyle = `rgba(182,240,0,${pulse})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, tgtR + (1 - pulse) * 40, 0, Math.PI * 2);
          ctx.stroke();
          pulse *= 0.88;
        }

        if (flash !== 0) flash *= 0.85;
        if (Math.abs(flash) < 0.02) flash = 0;

        ctx.fillStyle = 'rgba(21,32,51,.6)';
        ctx.font = '700 15px Space Grotesk,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(alive ? '连击 ×' + combo : 'GAME OVER', cx, 42);
        ctx.font = '500 12px IBM Plex Mono,monospace';
        ctx.fillStyle = 'rgba(91,107,130,.9)';
        ctx.fillText('失误 ' + miss + ' / 3', cx, H - 24);

        if (!alive) {
          ctx.fillStyle = 'rgba(238,242,247,.55)';
          ctx.fillRect(0, 0, W, H);
        }
      };
      loop();
      setCleanup(() => { alive = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); });
    }

    /* —— 3. 流光穿梭 —— */
    function playRibbon() {
      const W = 360, H = 520;
      openArena('流光穿梭 · <b id="sc">0</b>', fine ? '鼠标左右移动躲避' : '手指左右滑动躲避');
      const canvas = makeCanvas(W, H);
      arenaBody.appendChild(canvas);
      fitCanvas(canvas, W, H);
      hushScroll(canvas);
      const ctx = canvas.getContext('2d');
      const map = ptr(canvas, W, H);

      let x = W / 2, score = 0, speed = 3.2, alive = true, raf = 0;
      let gates = [], particles = [], t = 0;
      const shipY = H - 88;

      const spawn = () => {
        const gap = Math.max(78, 140 - score * 0.15);
        const left = 30 + Math.random() * (W - 60 - gap);
        gates.push({ y: -40, left, gap, passed: false });
      };
      spawn(); spawn();
      gates[1].y = -260;

      const moveTo = (px) => {
        x += (px - x) * 0.35;
        x = Math.max(22, Math.min(W - 22, x));
      };
      canvas.addEventListener('pointermove', (e) => { if (alive) moveTo(map(e).x); });
      canvas.addEventListener('pointerdown', (e) => { if (alive) { canvas.setPointerCapture?.(e.pointerId); moveTo(map(e).x); } });

      const loop = () => {
        if (!alive && particles.length === 0) return;
        raf = requestAnimationFrame(loop);
        t += 1;
        if (alive) {
          score += 1;
          if (score % 8 === 0) {
            const sc = document.getElementById('sc');
            if (sc) sc.textContent = String(score);
            SETBEST('ribbon', score); // quiet while playing; celebrate on exit
          }
          speed = 3.2 + Math.min(4.5, score / 400);
        }

        // bg
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#e7eef9');
        g.addColorStop(1, '#f5f8fc');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // soft orbs
        ctx.fillStyle = 'rgba(182,240,0,.12)';
        ctx.beginPath(); ctx.arc(60, 80 + Math.sin(t / 40) * 10, 50, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(61,110,245,.10)';
        ctx.beginPath(); ctx.arc(300, 160 + Math.cos(t / 50) * 12, 60, 0, Math.PI * 2); ctx.fill();

        // gates
        gates.forEach((gate) => {
          if (alive) gate.y += speed;
          // panels
          const y = gate.y;
          ctx.fillStyle = 'rgba(21,32,51,.78)';
          roundRect(ctx, 0, y, gate.left, 22, 8); ctx.fill();
          roundRect(ctx, gate.left + gate.gap, y, W - (gate.left + gate.gap), 22, 8); ctx.fill();
          // neon edge
          ctx.fillStyle = '#b6f000';
          ctx.fillRect(gate.left - 3, y, 3, 22);
          ctx.fillRect(gate.left + gate.gap, y, 3, 22);

          if (alive && !gate.passed && gate.y > shipY) {
            gate.passed = true;
            if (x < gate.left + 12 || x > gate.left + gate.gap - 12) {
              alive = false;
              SETBEST('ribbon', score);
              arenaTip.textContent = '撞到了 · ' + score;
              offerRetry(playRibbon);
              for (let i = 0; i < 24; i++) {
                const a = Math.random() * Math.PI * 2;
                particles.push({ x, y: shipY, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, life: 1 });
              }
            } else {
              score += 25;
              const sc = document.getElementById('sc');
              if (sc) sc.textContent = String(score);
            }
          }
        });
        gates = gates.filter((g) => g.y < H + 40);
        if (alive && (gates.length === 0 || gates[gates.length - 1].y > 180)) spawn();

        // trail
        if (alive) {
          particles.push({ x, y: shipY + 10, vx: (Math.random() - .5) * .6, vy: 2 + Math.random(), life: 1, trail: true });
        }
        particles = particles.filter((p) => {
          p.x += p.vx; p.y += p.vy; p.life -= p.trail ? 0.05 : 0.025;
          if (p.life <= 0) return false;
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.trail ? '#3d6ef5' : '#b6f000';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.trail ? 2 : 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          return true;
        });

        // ship
        if (alive) {
          ctx.save();
          ctx.translate(x, shipY);
          ctx.fillStyle = '#152033';
          ctx.beginPath();
          ctx.moveTo(0, -16);
          ctx.lineTo(14, 12);
          ctx.lineTo(0, 6);
          ctx.lineTo(-14, 12);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#b6f000';
          ctx.beginPath();
          ctx.arc(0, -2, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (!alive) {
          ctx.fillStyle = 'rgba(238,242,247,.4)';
          ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#152033';
          ctx.font = '700 22px Space Grotesk,sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(score), W / 2, H / 2);
          ctx.font = '500 12px Manrope,sans-serif';
          ctx.fillStyle = '#5b6b82';
          ctx.fillText('点下方「再来一局」', W / 2, H / 2 + 28);
        }
      };
      loop();
      setCleanup(() => { alive = false; cancelAnimationFrame(raf); });
    }

    function offerRetry(fn) {
      const tip = document.getElementById('arenaTip');
      if (!tip || tip.querySelector('[data-retry]')) return;
      const btn = el('button', { className: 'gbtn primary', type: 'button', text: '再来一局', 'data-retry': '1' });
      btn.style.margin = '8px auto 0';
      btn.style.display = 'block';
      btn.onclick = () => fn();
      tip.appendChild(document.createElement('br'));
      tip.appendChild(btn);
    }

    function roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }

    const games = [
      { id: 'hoop', name: '星轨投篮', ico: '🏀', mark: '投', tag: '精品', run: playHoop },
      { id: 'pulse', name: '节拍环', ico: '◎', mark: '环', tag: '精品', run: playPulse },
      { id: 'ribbon', name: '流光穿梭', ico: '✧', mark: '光', tag: '精品', run: playRibbon },
    ];

    // Put premium games first; replace legacy 投篮 runner
    const legacyAim = LIST.find((g) => g.id === 'aim');
    if (legacyAim) {
      legacyAim.name = '投篮（经典）';
      legacyAim.tag = '娱乐';
    }
    games.reverse().forEach((g) => {
      if (!LIST.some((x) => x.id === g.id)) LIST.unshift(g);
    });
    ['hoop', 'pulse', 'ribbon'].forEach((id) => {
      if (CAT_MAP.action && !CAT_MAP.action.includes(id)) CAT_MAP.action.unshift(id);
    });
    LIST.forEach((g) => {
      if (['hoop', 'pulse', 'ribbon'].includes(g.id)) g.cat = 'action';
    });
  }

  window.HanProInstall = install;
})();
