/**
 * MaarifLab 2.5D (Derinlikli 2 Boyut) Laboratuvar Çizim ve Fizik Görselleştirme Motoru
 * - WebGL / Three.js gerektirmez; %100 donanım hızlandırmalı HTML5 2D Canvas üzerinde sıfır kasma (60-120 FPS) ile çalışır.
 * - Çok katmanlı perspektif, fare paralaksı (derinlik hissi), eliptik 2.5B silindir kesitleri,
 *   3 yüzeyli izometrik/oblik bloklar, kırılma/menisküs katmanları ve cam yansımaları üretir.
 */

export function setup25DStage(stageEl, onFrame, { onPointerDown, onPointerMove, onPointerUp } = {}) {
  // Varsa eski canvas'ı temizle
  stageEl.querySelectorAll('canvas').forEach((c) => c.remove());

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;';
  stageEl.prepend(canvas);
  const ctx = canvas.getContext('2d');

  const state = {
    w: 1200,
    h: 800,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    px: 0, // hedef paralaks X (-1..1)
    py: 0, // hedef paralaks Y (-1..1)
    sx: 0, // yumuşatılmış paralaks X
    sy: 0, // yumuşatılmış paralaks Y
    zoom: 1,
    targetZoom: 1,
    mouseX: 0,
    mouseY: 0,
    dragging: false
  };

  function resize() {
    const r = stageEl.getBoundingClientRect();
    state.w = Math.max(320, r.width);
    state.h = Math.max(240, r.height);
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(state.w * state.dpr);
    canvas.height = Math.round(state.h * state.dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  // Sahne koordinat dönüşümü: merkez (cx, benchY) ve ölçek (scale) - Telefon & Tablet uyumlu
  function getLayout() {
    const isPhone = state.w <= 768;
    const dockHidden = document.body.classList.contains('ml-hide-dock');
    const baseScale = isPhone
      ? Math.max(0.48, Math.min(state.w / 720, state.h / 660))
      : Math.min(state.w / 1180, state.h / 740);
    const scale = baseScale * state.zoom;
    const cx = state.w * 0.5 + state.sx * 8;
    const benchRatio = isPhone ? (dockHidden ? 0.74 : 0.60) : (dockHidden ? 0.78 : 0.72);
    const benchY = state.h * benchRatio + state.sy * 5;
    return { cx, benchY, scale, w: state.w, h: state.h, px: state.sx, py: state.sy };
  }

  function toLocal(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;
    const L = getLayout();
    return {
      x,
      y,
      wx: (x - L.cx) / L.scale,
      wy: (L.benchY - y) / L.scale,
      layout: L
    };
  }

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    state.px = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
    state.py = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
    const pt = toLocal(e.clientX, e.clientY);
    state.mouseX = pt.wx;
    state.mouseY = pt.wy;
    if (onPointerMove) onPointerMove(pt, e, canvas);
  });

  canvas.addEventListener('pointerdown', (e) => {
    const pt = toLocal(e.clientX, e.clientY);
    if (onPointerDown && onPointerDown(pt, e, canvas)) {
      state.dragging = true;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (state.dragging) {
      state.dragging = false;
      if (onPointerUp) onPointerUp(e, canvas);
    }
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      state.targetZoom = Math.max(0.86, Math.min(1.28, state.targetZoom - e.deltaY * 0.0007));
    },
    { passive: false }
  );

  let last = performance.now();
  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    state.sx += (state.px - state.sx) * Math.min(1, dt * 7);
    state.sy += (state.py - state.sy) * Math.min(1, dt * 7);
    state.zoom += (state.targetZoom - state.zoom) * Math.min(1, dt * 9);

    ctx.save();
    ctx.scale(state.dpr, state.dpr);
    const L = getLayout();
    drawLabEnvironment25D(ctx, L);

    ctx.save();
    ctx.translate(L.cx, L.benchY);
    ctx.scale(L.scale, L.scale);
    onFrame(ctx, {
      dt,
      now: now / 1000,
      layout: L,
      state,
      w: L.w,
      h: L.h,
      cx: 0,
      benchY: 0,
      scale: L.scale,
      px: L.px,
      py: L.py,
      sx: 0,
      sy: 0,
      zoom: 1
    });
    ctx.restore();

    ctx.restore();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  return { canvas, ctx, state, getLayout };
}

/**
 * 2.5B Derinlikli Laboratuvar Odası:
 * - Arka plan seramik fayans duvar (paralaks katmanı 1)
 * - Gün ışığı huzmesi + üst meşe raf ve cam reaktif şişeleri (paralaks katmanı 2)
 * - Perspektif derinlikli meşe deney tezgâhı ve ön pahlı kenar (paralaks katmanı 3)
 */
export function drawLabEnvironment25D(ctx, { w, h, cx, benchY, scale, px, py }) {
  // Eğer onFrame içinden (zaten translate edilmiş sahneden) tekrar çağrıldıysa atla
  if (!w || (cx === 0 && benchY === 0)) return;
  // 1. Arka duvar tabanı (sıcak gün ışığı laboratuvar tonu)
  const wallGrad = ctx.createLinearGradient(0, 0, 0, benchY);
  wallGrad.addColorStop(0, '#ebe7df');
  wallGrad.addColorStop(0.65, '#f3f0e8');
  wallGrad.addColorStop(1, '#e2ddd2');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, w, h);

  // Seramik fayans derz dokusu (hafif paralaks ile kayar)
  const tileW = 68 * scale;
  const tileH = 34 * scale;
  const ox = (cx - px * 14 * scale) % tileW;
  const oy = (benchY * 0.5 - py * 8 * scale) % tileH;
  ctx.strokeStyle = 'rgba(180, 173, 160, 0.34)';
  ctx.lineWidth = Math.max(1, 1.1 * scale);
  ctx.beginPath();
  for (let y = oy - tileH; y < benchY; y += tileH) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  let row = 0;
  for (let y = oy - tileH; y < benchY; y += tileH) {
    const shift = (row++ % 2) * (tileW * 0.5);
    for (let x = ox - tileW + shift; x < w + tileW; x += tileW) {
      ctx.moveTo(x, Math.max(0, y));
      ctx.lineTo(x, Math.min(benchY, y + tileH));
    }
  }
  ctx.stroke();

  // Sol üstten vuran yumuşak pencere gün ışığı huzmesi
  const sun = ctx.createRadialGradient(w * 0.28, h * 0.08, 20, w * 0.45, h * 0.48, w * 0.75);
  sun.addColorStop(0, 'rgba(255, 252, 242, 0.58)');
  sun.addColorStop(0.55, 'rgba(255, 250, 238, 0.16)');
  sun.addColorStop(1, 'rgba(24, 24, 27, 0.04)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, benchY);

  // 2. Arka planda derinlikli üst meşe raf ve reaktif şişeleri (orta paralaks)
  ctx.save();
  const shelfX = cx + 190 * scale - px * 10 * scale;
  const shelfY = benchY - 340 * scale - py * 6 * scale;
  const shelfW = 360 * scale;
  const shelfH = 12 * scale;

  // Raf altı duvar gölgesi
  const shGrad = ctx.createLinearGradient(0, shelfY + shelfH, 0, shelfY + shelfH + 26 * scale);
  shGrad.addColorStop(0, 'rgba(28, 25, 23, 0.16)');
  shGrad.addColorStop(1, 'rgba(28, 25, 23, 0)');
  ctx.fillStyle = shGrad;
  ctx.fillRect(shelfX - shelfW / 2 + 8 * scale, shelfY + shelfH, shelfW - 16 * scale, 26 * scale);

  // Metal L-braketler
  ctx.fillStyle = '#27272a';
  [-shelfW * 0.36, shelfW * 0.36].forEach((bx) => {
    ctx.beginPath();
    ctx.roundRect(shelfX + bx - 4 * scale, shelfY + shelfH, 8 * scale, 34 * scale, 2 * scale);
    ctx.fill();
  });

  // Raf üst perspektif yüzeyi + ön kalınlığı
  ctx.beginPath();
  ctx.moveTo(shelfX - shelfW * 0.48, shelfY - 6 * scale);
  ctx.lineTo(shelfX + shelfW * 0.48, shelfY - 6 * scale);
  ctx.lineTo(shelfX + shelfW * 0.5, shelfY);
  ctx.lineTo(shelfX - shelfW * 0.5, shelfY);
  ctx.closePath();
  ctx.fillStyle = '#c89d6c';
  ctx.fill();

  const sbGrad = ctx.createLinearGradient(0, shelfY, 0, shelfY + shelfH);
  sbGrad.addColorStop(0, '#b07d4b');
  sbGrad.addColorStop(1, '#7c5329');
  ctx.fillStyle = sbGrad;
  ctx.beginPath();
  ctx.roundRect(shelfX - shelfW * 0.5, shelfY, shelfW, shelfH, 3 * scale);
  ctx.fill();

  // Raf üzerindeki 2.5B amber/kobalt reaktif şişeleri ve Erlenmeyer balonu
  const bottles = [
    { dx: -125, col: '#92400e', col2: '#b45309', h: 54, r: 16, lbl: 'HCl' },
    { dx: -78, col: '#1e3a8a', col2: '#2563eb', h: 50, r: 15, lbl: 'CuSO₄' },
    { dx: 70, col: '#78350f', col2: '#a16207', h: 58, r: 17, lbl: 'NaOH' },
    { dx: 122, col: '#065f46', col2: '#059669', h: 46, r: 15, lbl: 'NaCl' }
  ];
  bottles.forEach((b) => {
    const bx = shelfX + b.dx * scale;
    const by = shelfY - 2 * scale;
    const br = b.r * scale;
    const bh = b.h * scale;
    const bg = ctx.createLinearGradient(bx - br, 0, bx + br, 0);
    bg.addColorStop(0, b.col);
    bg.addColorStop(0.35, b.col2);
    bg.addColorStop(1, b.col);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(bx - br, by - bh * 0.72, br * 2, bh * 0.72, [8 * scale, 8 * scale, 3 * scale, 3 * scale]);
    ctx.fill();
    // Boyun ve kapak
    ctx.fillRect(bx - br * 0.38, by - bh * 0.92, br * 0.76, bh * 0.22);
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.roundRect(bx - br * 0.46, by - bh, br * 0.92, bh * 0.14, 2 * scale);
    ctx.fill();
    // Cam parlama çizgisi ve etiket
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.fillRect(bx - br * 0.62, by - bh * 0.64, br * 0.22, bh * 0.54);
    ctx.fillStyle = 'rgba(250,248,242,0.88)';
    ctx.fillRect(bx - br * 0.68, by - bh * 0.46, br * 1.36, bh * 0.24);
  });
  ctx.restore();

  // 3. 2.5B Perspektif Meşe Laboratuvar Tezgâhı
  const topDepth = 96 * scale; // arka duvar birleşiminden öne doğru perspektif derinlik
  const backY = benchY - topDepth * 0.58;
  const frontY = benchY + topDepth * 0.42;
  const edgeH = 26 * scale;

  // Duvar-tezgâh süpürgelik (backsplash) çıtası
  ctx.fillStyle = '#d6d1c4';
  ctx.fillRect(0, backY - 10 * scale, w, 10 * scale);
  ctx.strokeStyle = 'rgba(120,113,108,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, backY - 10 * scale);
  ctx.lineTo(w, backY - 10 * scale);
  ctx.stroke();

  // Tezgâh üst yüzeyi (sıcak meşe kaplama gradyanı)
  const benchTopGrad = ctx.createLinearGradient(0, backY, 0, frontY);
  benchTopGrad.addColorStop(0, '#b98b5c');
  benchTopGrad.addColorStop(0.55, '#cfa172');
  benchTopGrad.addColorStop(1, '#d9ae80');
  ctx.fillStyle = benchTopGrad;
  ctx.fillRect(0, backY, w, frontY - backY);

  // Doğal meşe damar çizgileri (perspektif yatay dokulu)
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, backY, w, frontY - backY);
  ctx.clip();
  ctx.strokeStyle = 'rgba(105, 65, 30, 0.11)';
  ctx.lineWidth = 1.2 * scale;
  for (let i = 0; i < 18; i++) {
    const gy = backY + ((i + 0.5) / 18) * (frontY - backY);
    ctx.beginPath();
    ctx.moveTo(0, gy);
    for (let x = 0; x <= w; x += 90 * scale) {
      ctx.lineTo(x, gy + Math.sin(x * 0.012 + i * 1.7) * 2.2 * scale);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Tezgâh ön pah (bevel) parlama çizgisi
  ctx.fillStyle = '#ead0b1';
  ctx.fillRect(0, frontY - 2.5 * scale, w, 2.5 * scale);

  // Tezgâh ön kalınlık kenarı (3B et kalınlığı)
  const edgeGrad = ctx.createLinearGradient(0, frontY, 0, frontY + edgeH);
  edgeGrad.addColorStop(0, '#9a6b3e');
  edgeGrad.addColorStop(0.4, '#85582f');
  edgeGrad.addColorStop(1, '#5e3c1e');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, frontY, w, edgeH);

  // Tezgâh altı koyu antrasit gövde ve derinlik gölgesi
  const underGrad = ctx.createLinearGradient(0, frontY + edgeH, 0, h);
  underGrad.addColorStop(0, '#18181b');
  underGrad.addColorStop(0.18, '#27272a');
  underGrad.addColorStop(1, '#1f2023');
  ctx.fillStyle = underGrad;
  ctx.fillRect(0, frontY + edgeH, w, Math.max(0, h - (frontY + edgeH)));
}

/** Tezgâh üzerinde yumuşak eliptik temas gölgesi (Ambient Occlusion) */
export function drawShadow25D(ctx, x, y, rx, ry = rx * 0.26, alpha = 0.26) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / Math.max(1, rx));
  const g = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
  g.addColorStop(0, `rgba(28, 19, 10, ${alpha})`);
  g.addColorStop(0.65, `rgba(28, 19, 10, ${alpha * 0.45})`);
  g.addColorStop(1, 'rgba(28, 19, 10, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * 2.5B Eliptik Silindir Çizimi (metal çubuk, pirinç bilezik, ağırlık, bek gövdesi vb.)
 * Hem nesne ({ x, yBottom, r, h, ... }) hem de konumsal (ctx, x, yTop, r, h, opts) argüman destekler.
 */
export function drawCylinder25D(ctx, arg1, yTopArg, rArg, hArg, optsArg = {}) {
  let x, yBottom, r, h, ry, cLeft, cMid, cRight, cTop, knurled, stroke;
  if (typeof arg1 === 'object' && arg1 !== null) {
    x = arg1.x;
    yBottom = arg1.yBottom;
    r = arg1.r;
    h = arg1.h;
    ry = arg1.ry ?? r * 0.22;
    cLeft = arg1.cLeft ?? '#64748b';
    cMid = arg1.cMid ?? '#e2e8f0';
    cRight = arg1.cRight ?? '#475569';
    cTop = arg1.cTop ?? '#cbd5e1';
    knurled = arg1.knurled ?? false;
    stroke = arg1.stroke ?? 'rgba(15,23,42,0.28)';
  } else {
    x = arg1;
    r = rArg;
    h = hArg;
    // Konumsal çağrıda 3. parametre yTop (silindirin üst merkezi) olarak verilmiştir:
    yBottom = yTopArg + h;
    ry = optsArg.ry ?? r * 0.22;
    cMid = optsArg.c1 ?? '#e2e8f0';
    cLeft = optsArg.c2 ?? '#64748b';
    cRight = optsArg.c3 ?? '#334155';
    cTop = optsArg.top ?? '#cbd5e1';
    knurled = optsArg.knurled ?? false;
    stroke = optsArg.stroke ?? 'rgba(15,23,42,0.28)';
  }
  const yTop = yBottom - h;
  const grad = ctx.createLinearGradient(x - r, 0, x + r, 0);
  grad.addColorStop(0, cLeft);
  grad.addColorStop(0.32, cMid);
  grad.addColorStop(0.72, cLeft);
  grad.addColorStop(1, cRight);

  ctx.beginPath();
  ctx.ellipse(x, yBottom, r, ry, 0, 0, Math.PI);
  ctx.lineTo(x - r, yTop);
  ctx.ellipse(x, yTop, r, ry, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  if (knurled) {
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(15,23,42,0.22)';
    ctx.lineWidth = 1.1;
    const step = Math.max(3, r * 0.22);
    for (let kx = x - r + step; kx < x + r; kx += step) {
      ctx.beginPath();
      ctx.moveTo(kx, yTop - ry);
      ctx.lineTo(kx, yBottom + ry);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Üst elips kapak
  ctx.beginPath();
  ctx.ellipse(x, yTop, r, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = cTop;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/**
 * 2.5B 3-Yüzeyli Oblik/İzometrik Prizma veya Küp (Ön yüz + Üst derinlik yüzeyi + Sağ yan derinlik yüzeyi)
 * İsteğe bağlı olarak su seviyesi (waterY) altında kalan kısmı kırılma/renk katmanıyla boyar.
 */
export function drawBlock25D(
  ctx,
  {
    x,
    yBottom,
    w,
    h,
    dx = w * 0.28,
    dy = w * 0.16,
    cFront = '#cbd5e1',
    cTop = '#f1f5f9',
    cSide = '#94a3b8',
    grain = false,
    metal = false,
    waterY = null,
    waterTint = 'rgba(56, 189, 248, 0.28)'
  }
) {
  const x0 = x - w * 0.5 - dx * 0.35;
  const y0 = yBottom;
  const yTop = y0 - h;

  const drawFaces = (tint) => {
    // 1. Ön Yüzey
    ctx.beginPath();
    ctx.rect(x0, yTop, w, h);
    if (metal) {
      const mg = ctx.createLinearGradient(x0, yTop, x0 + w, y0);
      mg.addColorStop(0, cFront);
      mg.addColorStop(0.45, cTop);
      mg.addColorStop(1, cSide);
      ctx.fillStyle = mg;
    } else {
      ctx.fillStyle = cFront;
    }
    ctx.fill();

    if (grain) {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(92, 52, 20, 0.22)';
      ctx.lineWidth = 1.3;
      for (let i = 1; i <= 6; i++) {
        const gy = yTop + (i / 7) * h;
        ctx.beginPath();
        ctx.moveTo(x0, gy);
        ctx.bezierCurveTo(x0 + w * 0.3, gy - 3, x0 + w * 0.7, gy + 3, x0 + w, gy);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (tint) {
      ctx.fillStyle = tint;
      ctx.fillRect(x0, yTop, w, h);
    }
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x0, yTop, w, h);

    // 2. Üst Derinlik Yüzeyi
    ctx.beginPath();
    ctx.moveTo(x0, yTop);
    ctx.lineTo(x0 + dx, yTop - dy);
    ctx.lineTo(x0 + w + dx, yTop - dy);
    ctx.lineTo(x0 + w, yTop);
    ctx.closePath();
    ctx.fillStyle = cTop;
    ctx.fill();
    if (tint) {
      ctx.fillStyle = tint;
      ctx.fill();
    }
    ctx.stroke();

    // 3. Sağ Yan Derinlik Yüzeyi
    ctx.beginPath();
    ctx.moveTo(x0 + w, yTop);
    ctx.lineTo(x0 + w + dx, yTop - dy);
    ctx.lineTo(x0 + w + dx, y0 - dy);
    ctx.lineTo(x0 + w, y0);
    ctx.closePath();
    ctx.fillStyle = cSide;
    ctx.fill();
    if (tint) {
      ctx.fillStyle = tint;
      ctx.fill();
    }
    ctx.stroke();
  };

  drawFaces(null);

  // Eğer küp kısmen veya tamamen sıvı içindeyse su altı kısmına kırılma/renk bindirmesi uygula
  if (waterY !== null && y0 > waterY) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0 - 10, waterY, w + dx + 20, y0 - waterY + 20);
    ctx.clip();
    drawFaces(waterTint);
    ctx.restore();

    // Su yüzeyi ile cismin kesişim köpük/menisküs çizgisi
    if (yTop < waterY && y0 > waterY) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x0 - 2, waterY);
      ctx.lineTo(x0 + w, waterY);
      ctx.lineTo(x0 + w + dx, waterY - dy);
      ctx.stroke();
      ctx.restore();
    }
  }

  return {
    topCenterX: x0 + w * 0.5 + dx * 0.5,
    topCenterY: yTop - dy * 0.5
  };
}

/**
 * 2.5B Borosilikat Cam Beher / Silindir Çizimi (Arka cam -> Sıvı -> [İç Cisim] -> Ön sıvı menisküsü & Ön cam)
 */
export function drawGlassVesselBack25D(ctx, arg1, yBottomArg, rArg, hArg, optsArg = {}) {
  const o = typeof arg1 === 'object' && arg1 !== null
    ? arg1
    : { x: arg1, yBottom: yBottomArg, r: rArg, h: hArg, ...optsArg };
  const { x, yBottom, r, h, ry = r * 0.19 } = o;
  const yTop = yBottom - h;
  // Tezgâh temas gölgesi
  drawShadow25D(ctx, x, yBottom + 4, r * 1.12, ry * 1.35, 0.24);

  // Arka cam duvarı (hafif buzlu/saydam mavi-beyaz)
  const bg = ctx.createLinearGradient(x - r, 0, x + r, 0);
  bg.addColorStop(0, 'rgba(226, 242, 254, 0.26)');
  bg.addColorStop(0.5, 'rgba(255, 255, 255, 0.12)');
  bg.addColorStop(1, 'rgba(203, 230, 250, 0.28)');

  ctx.beginPath();
  ctx.ellipse(x, yBottom, r, ry, 0, 0, Math.PI);
  ctx.lineTo(x - r, yTop);
  ctx.ellipse(x, yTop, r, ry, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();

  // Kalın cam taban kırılması (eliptik disk)
  ctx.beginPath();
  ctx.ellipse(x, yBottom - 3, r * 0.96, ry * 0.88, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(240, 249, 255, 0.38)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Üst ağız arka yarım elipsi
  ctx.beginPath();
  ctx.ellipse(x, yTop, r, ry, 0, Math.PI, 0);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
}

export function drawLiquidBack25D(ctx, arg1, yBottomArg, rArg, liqHArg, colArg) {
  const o = typeof arg1 === 'object' && arg1 !== null
    ? arg1
    : { x: arg1, yBottom: yBottomArg, r: rArg, liqH: liqHArg, colorTop: colArg || 'rgba(125, 211, 252, 0.45)' };
  const { x, yBottom, r, liqH, ry = r * 0.19, colorTop = 'rgba(125, 211, 252, 0.45)' } = o;
  if (liqH <= 1) return;
  const ySurf = yBottom - liqH;
  // Sıvı üst yüzey elipsinin arka yarısı
  ctx.beginPath();
  ctx.ellipse(x, ySurf, r - 3, ry * 0.94, 0, Math.PI, 0);
  ctx.strokeStyle = colorTop;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

export function drawLiquidFront25D(ctx, arg1, yBottomArg, rArg, liqHArg) {
  const o = typeof arg1 === 'object' && arg1 !== null
    ? arg1
    : { x: arg1, yBottom: yBottomArg, r: rArg, liqH: liqHArg };
  const {
    x,
    yBottom,
    r,
    liqH,
    ry = r * 0.19,
    colorBodyTop = 'rgba(56, 189, 248, 0.36)',
    colorBodyBot = 'rgba(2, 132, 199, 0.52)',
    colorSurface = 'rgba(186, 230, 253, 0.62)'
  } = o;
  if (liqH <= 1) return;
  const ir = r - 3;
  const iry = ry * 0.94;
  const ySurf = yBottom - liqH;

  // Sıvı gövdesi
  const lg = ctx.createLinearGradient(0, ySurf, 0, yBottom);
  lg.addColorStop(0, colorBodyTop);
  lg.addColorStop(1, colorBodyBot);

  ctx.beginPath();
  ctx.ellipse(x, yBottom - 2, ir, iry, 0, 0, Math.PI);
  ctx.lineTo(x - ir, ySurf);
  ctx.ellipse(x, ySurf, ir, iry, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fillStyle = lg;
  ctx.fill();

  // Sıvı üst yüzey (eliptik menisküs diski)
  ctx.beginPath();
  ctx.ellipse(x, ySurf, ir, iry, 0, 0, Math.PI * 2);
  ctx.fillStyle = colorSurface;
  ctx.fill();

  // Ön menisküs parlak su gerilimi çizgisi
  ctx.beginPath();
  ctx.ellipse(x, ySurf, ir, iry, 0, 0, Math.PI);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawGlassVesselFront25D(ctx, arg1, yBottomArg, rArg, hArg, optsArg = {}) {
  const o = typeof arg1 === 'object' && arg1 !== null
    ? arg1
    : { x: arg1, yBottom: yBottomArg, r: rArg, h: hArg, ...optsArg };
  const { x, yBottom, r, h, ry = r * 0.19, ticks = [], title = '', spoutRightY = null, spoutTarget = null } = o;
  const yTop = yBottom - h;

  // Taşırma borusu (varsa)
  if (spoutRightY !== null && spoutTarget) {
    const sy = yBottom - spoutRightY;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + r - 2, sy - 6);
    ctx.lineTo(spoutTarget.x, spoutTarget.y - 5);
    ctx.lineTo(spoutTarget.x, spoutTarget.y + 5);
    ctx.lineTo(x + r - 2, sy + 6);
    ctx.closePath();
    ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // Sol ve sağ cam duvar konturları
  ctx.beginPath();
  ctx.moveTo(x - r, yTop);
  ctx.lineTo(x - r, yBottom);
  ctx.ellipse(x, yBottom, r, ry, 0, Math.PI, 0, true);
  ctx.lineTo(x + r, yTop);
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.68)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Ön üst ağız elipsi (kalın borosilikat dudak)
  ctx.beginPath();
  ctx.ellipse(x, yTop, r, ry, 0, 0, Math.PI);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, yTop, r, ry, 0, 0, Math.PI);
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.72)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Sol dikey kavisli cam parlama şeridi (Specular highlight)
  const spec = ctx.createLinearGradient(0, yTop + 12, 0, yBottom - 12);
  spec.addColorStop(0, 'rgba(255,255,255,0.68)');
  spec.addColorStop(0.5, 'rgba(255,255,255,0.28)');
  spec.addColorStop(1, 'rgba(255,255,255,0.55)');
  ctx.fillStyle = spec;
  ctx.beginPath();
  ctx.roundRect(x - r * 0.78, yTop + ry + 8, Math.max(4, r * 0.11), h - ry * 2 - 18, 4);
  ctx.fill();

  // Sağ ince yansıma çizgisi
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.roundRect(x + r * 0.68, yTop + ry + 14, Math.max(2.5, r * 0.05), h - ry * 2 - 28, 2);
  ctx.fill();

  // Fırınlanmış emaye ölçek çizgileri ve yazıları
  if (ticks.length || title) {
    ctx.save();
    ctx.fillStyle = 'rgba(30, 41, 59, 0.78)';
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.68)';
    ctx.lineWidth = 1.5;
    if (title) {
      ctx.font = '700 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, x, yTop + ry + 20);
    }
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ticks.forEach((t) => {
      const ty = yBottom - t.h;
      const wTick = t.major ? r * 0.28 : r * 0.15;
      ctx.beginPath();
      ctx.moveTo(x - wTick * 0.5, ty);
      ctx.lineTo(x + wTick * 0.5, ty);
      ctx.stroke();
      if (t.label) {
        ctx.fillText(t.label, x + wTick * 0.5 + 5, ty + 3.5);
      }
    });
    ctx.restore();
  }
}

/** 2.5B Damlalıklı Reaktif Şişesi */
export function drawReagentBottle25D(ctx, x, yBottom, r, h, color = '#1d4ed8', label = '') {
  const bodyH = h * 0.68;
  const yNeck = yBottom - bodyH;
  const g = ctx.createLinearGradient(x - r, 0, x + r, 0);
  g.addColorStop(0, '#0f172a');
  g.addColorStop(0.35, color);
  g.addColorStop(1, '#090d16');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x - r, yNeck, r * 2, bodyH, [10, 10, 4, 4]);
  ctx.fill();

  // Boyun + tırtıllı siyah kapak + kırmızı kauçuk damlalık puarı
  ctx.fillStyle = color;
  ctx.fillRect(x - r * 0.36, yNeck - h * 0.16, r * 0.72, h * 0.18);
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.roundRect(x - r * 0.48, yNeck - h * 0.24, r * 0.96, h * 0.12, 3);
  ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.ellipse(x, yNeck - h * 0.34, r * 0.34, h * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cam yansıma çizgisi + kağıt etiket
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(x - r * 0.68, yNeck + 6, r * 0.22, bodyH - 12);
  if (label) {
    ctx.fillStyle = '#faf8f5';
    ctx.beginPath();
    ctx.roundRect(x - r * 0.78, yNeck + bodyH * 0.28, r * 1.56, bodyH * 0.38, 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 8.5px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, yNeck + bodyH * 0.47);
  }
}

/** 2.5B Yuvarlatılmış Etiket Rozeti */
export function drawBadge25D(ctx, x, y, text, bg = 'rgba(15,23,42,0.85)', fg = '#ffffff') {
  ctx.save();
  ctx.font = '700 10.5px Inter, system-ui, sans-serif';
  const w = Math.max(48, ctx.measureText(text).width + 16);
  const h = 20;
  ctx.fillStyle = bg;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

/** 2.5B Vektör / Akış Oku (x1,y1 -> x2,y2) */
export function drawArrow25D(ctx, x1, y1, x2, y2, color = '#0284c7', label = '') {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 4) return;
  const ang = Math.atan2(dy, dx);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(ang) * 7, y2 - Math.sin(ang) * 7);
  ctx.stroke();

  ctx.beginPath();
  ctx.translate(x2, y2);
  ctx.rotate(ang);
  ctx.moveTo(0, 0);
  ctx.lineTo(-10, -5);
  ctx.lineTo(-10, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  if (label) {
    ctx.save();
    ctx.font = '700 10px Inter, system-ui, sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.fillText(label, (x1 + x2) / 2, (y1 + y2) / 2 + 14);
    ctx.restore();
  }
}

/** 2.5B Helisel Çelik Yay Çizimi (Dinamometre içi) */
export function drawCoilSpring25D(ctx, x, yTop, yBottom, r = 9, turns = 12) {
  const len = Math.max(8, yBottom - yTop);
  const step = len / turns;
  ctx.save();
  ctx.lineCap = 'round';
  // Arka sargılar (koyu çelik)
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < turns; i++) {
    const y1 = yTop + i * step;
    const y2 = y1 + step * 0.5;
    ctx.beginPath();
    ctx.moveTo(x - r, y1);
    ctx.lineTo(x + r, y2);
    ctx.stroke();
  }
  // Ön sargılar (parlak çelik)
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2.8;
  for (let i = 0; i < turns; i++) {
    const y1 = yTop + (i + 0.5) * step;
    const y2 = yTop + (i + 1) * step;
    ctx.beginPath();
    ctx.moveTo(x + r, y1);
    ctx.lineTo(x - r, y2);
    ctx.stroke();
  }
  ctx.restore();
}
