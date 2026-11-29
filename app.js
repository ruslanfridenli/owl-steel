(() => {
  // main.ts
  var I18N = { "en": { "controls": "Controls", "setup": "Setup", "rows": "Brick rows", "speed": "Ball speed", "score": "Score", "best": "Best", "level": "Level", "start": "\u25B6 Start", "reset": "\u21BB Reset", "press": "Move mouse / \u2190 \u2192 / touch \u2014 break all bricks", "over": "Game over", "clear": "Level clear!" }, "de": { "controls": "Steuerung", "setup": "Einstellungen", "rows": "Reihen", "speed": "Balltempo", "score": "Punkte", "best": "Rekord", "level": "Level", "start": "\u25B6 Start", "reset": "\u21BB Reset", "press": "Maus / \u2190 \u2192 / Touch \u2014 alle Steine zerst\xF6ren", "over": "Game Over", "clear": "Level geschafft!" } };
  var lang = localStorage.getItem("lang") || "en";
  var t = (k) => I18N[lang][k] || k;
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i]").forEach((el) => el.textContent = t(el.dataset.i));
    document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
  }
  document.querySelectorAll(".lang button").forEach((b) => b.onclick = () => {
    lang = b.dataset.lang;
    localStorage.setItem("lang", lang);
    applyLang();
  });
  var cv = document.getElementById("cv");
  var ctx = cv.getContext("2d");
  var $ = (id) => document.getElementById(id);
  var W;
  var H;
  var paddle;
  var ball;
  var bricks;
  var score = 0;
  var best = +(localStorage.getItem("bk-best") || 0);
  var level = 1;
  var alive = false;
  var raf = null;
  var last = 0;
  $("best").textContent = best;
  var COLS = 8;
  function resize() {
    const r = cv.parentElement.getBoundingClientRect();
    W = cv.width = r.width * devicePixelRatio;
    H = cv.height = r.height * devicePixelRatio;
    if (alive) layout();
  }
  addEventListener("resize", resize);
  resize();
  function layout() {
    paddle = { w: W * 0.16, h: H * 0.018, x: W / 2 - paddle.w / 2, y: H * 0.92 };
    const bw = W * 0.07, bh = H * 0.028, gap = W * 0.012, top = H * 0.08;
    bricks = [];
    const R = +$("rows").value;
    for (let i = 0; i < R; i++) for (let j = 0; j < COLS; j++) bricks.push({ x: W * 0.06 + j * (bw + gap), y: top + i * (bh + gap), w: bw, h: bh, hp: 1 + i % 3, alive: true });
    const br = H * 0.011;
    ball = { x: paddle.x + paddle.w / 2, y: paddle.y - br - 2, vx: (Math.random() < 0.5 ? -1 : 1) * spd(), vy: -spd() * 0.8, r: br };
  }
  function spd() {
    return (4 + level) * devicePixelRatio;
  }
  function reset() {
    score = 0;
    level = 1;
    $("score").textContent = 0;
    $("level").textContent = 1;
    alive = false;
    clearAnimationFrame(raf);
    $("overlay").style.display = "flex";
    layout();
  }
  function start() {
    alive = true;
    $("overlay").style.display = "none";
    last = performance.now();
    loop(last);
  }
  function loop(ts) {
    if (!alive) return;
    const dt = Math.min(32, ts - last) / 16.7;
    last = ts;
    paddle.x += paddle.vx * dt;
    paddle.vx *= 0.8;
    if (paddle.x < 0) paddle.x = 0;
    if (paddle.x + paddle.w > W) paddle.x = W - paddle.w;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (ball.x < ball.r || ball.x > W - ball.r) ball.vx *= -1;
    if (ball.y < ball.r) ball.vy *= -1;
    if (ball.y > H - ball.r * 3 && ball.vy > 0 && ball.x > paddle.x - ball.r && ball.x < paddle.x + paddle.w + ball.r && ball.y < paddle.y + paddle.h + ball.r * 2) {
      ball.vy = -Math.abs(ball.vy);
      ball.vx += (ball.x - (paddle.x + paddle.w / 2)) / paddle.w * spd() * 0.6;
    }
    if (ball.y > H + ball.r * 3) {
      die();
      return;
    }
    for (const b of bricks) {
      if (!b.alive) continue;
      if (ball.x > b.x && ball.x < b.x + b.w && ball.y > b.y && ball.y < b.y + b.h) {
        b.hp--;
        if (b.hp <= 0) {
          b.alive = false;
          score += 10;
        }
        const ox = Math.min(ball.x - b.x, b.x + b.w - ball.x), oy = Math.min(ball.y - b.y, b.y + b.h - ball.y);
        if (ox < oy) ball.vx *= -1;
        else ball.vy *= -1;
        break;
      }
    }
    $("score").textContent = score;
    if (bricks.every((b) => !b.alive)) {
      level++;
      $("level").textContent = level;
      layout();
    }
    draw();
    raf = requestAnimationFrame(loop);
  }
  function draw() {
    ctx.fillStyle = "#07090f";
    ctx.fillRect(0, 0, W, H);
    for (const b of bricks) {
      if (!b.alive) continue;
      ctx.fillStyle = "hsla(" + (190 + b.hp * 40) + ",90%,60%," + (0.45 + b.hp * 0.2) + ")";
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    ctx.fillStyle = "#fff";
    ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
    ctx.fillStyle = "#ff6ec7";
    ctx.shadowColor = "#ff6ec7";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  function die() {
    alive = false;
    clearAnimationFrame(raf);
    if (score > best) {
      best = score;
      localStorage.setItem("bk-best", best);
      $("best").textContent = best;
    }
    $("overlay").querySelector("p").textContent = t("over") + " \u2014 " + score;
  }
  cv.addEventListener("mousemove", (e) => {
    const r = cv.getBoundingClientRect();
    paddle.x = (e.clientX - r.left) / r.width * W - paddle.w / 2;
  });
  cv.addEventListener("touchmove", (e) => {
    e.preventDefault();
    const r = cv.getBoundingClientRect();
    paddle.x = (e.touches[0].clientX - r.left) / r.width * W - paddle.w / 2;
  }, { passive: false });
  addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") paddle.vx = -spd() * 2;
    if (e.key === "ArrowRight") paddle.vx = spd() * 2;
    if (e.key === " " && !alive) start();
  });
  $("start").onclick = start;
  $("reset").onclick = reset;
  ["rows", "speed"].forEach((id) => $(id).addEventListener("change", () => {
    layout();
    draw();
  }));
  $("speed").addEventListener("change", () => {
  });
  paddle = { w: 0, h: 0, x: 0, y: 0, vx: 0 };
  layout();
  draw();
  applyLang();
})();
