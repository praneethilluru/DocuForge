import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------------------
// 1. Header compact scroll state & quick menu
// ---------------------------------------------------------------------------
function initHeader(): void {
  const header = document.getElementById('site-header');
  const leftPill = document.getElementById('header-left-pill');
  const moreBtn = document.getElementById('header-more-btn');
  const moreMenu = document.getElementById('header-more-menu');
  if (!header || !leftPill) return;

  const updateCompact = () => {
    const isCompact = window.scrollY > 40;
    leftPill.classList.toggle('is-compact', isCompact);
    if (isCompact && moreMenu) {
      moreMenu.classList.remove('is-open');
      moreBtn?.setAttribute('aria-expanded', 'false');
    }
  };
  window.addEventListener('scroll', updateCompact, { passive: true });
  updateCompact();

  if (moreBtn && moreMenu) {
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = moreMenu.classList.toggle('is-open');
      moreBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => {
      if (!moreMenu.contains(e.target as Node) && e.target !== moreBtn) {
        moreMenu.classList.remove('is-open');
        moreBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const backToGridIfNeeded = () => {
    const toolInterface = document.getElementById('tool-interface');
    const backBtn = document.getElementById('back-to-grid');
    if (toolInterface && !toolInterface.classList.contains('hidden') && backBtn) {
      backBtn.click();
    }
  };

  document.querySelectorAll('[data-scroll-tools]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      backToGridIfNeeded();
      const target = document.getElementById('tools-header');
      if (target) {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        setTimeout(() => {
          const search = document.getElementById('search-bar') as HTMLInputElement | null;
          if (search && el.hasAttribute('data-focus-search')) {
            search.focus({ preventScroll: true });
          }
        }, 550);
      }
    });
  });

  document.querySelectorAll('[data-scroll-section]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const id = el.getAttribute('data-scroll-section');
      if (!id) return;
      e.preventDefault();
      backToGridIfNeeded();
      moreMenu?.classList.remove('is-open');
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });
}

// ---------------------------------------------------------------------------
// 2. Logo Ticker (steady, lag-free rAF marquee)
// ---------------------------------------------------------------------------
function initTicker(): void {
  const section = document.getElementById('ticker-section');
  const track = document.getElementById('ticker-track');
  const primaryList = document.getElementById('ticker-list-primary');
  if (!section || !track || !primaryList || reducedMotion) return;

  let isVisible = false;
  let offsetX = 0;
  let listWidth = primaryList.offsetWidth;
  let scale = window.innerWidth <= 820 ? (window.innerWidth / 1536) * 2.0 : window.innerWidth / 1536;
  let lastTime = performance.now();

  const updateMetrics = () => {
    listWidth = primaryList.offsetWidth;
    scale = window.innerWidth <= 820 ? (window.innerWidth / 1536) * 2.0 : window.innerWidth / 1536;
  };

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(updateMetrics);
    ro.observe(primaryList);
  }
  window.addEventListener('resize', updateMetrics, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateMetrics);
  }

  const obs = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
      if (isVisible) lastTime = performance.now();
    },
    { threshold: 0 }
  );
  obs.observe(section);

  function frame(now: number) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (!isVisible || !track || listWidth <= 0) return;

    offsetX -= 68 * dt * scale;
    if (offsetX <= -listWidth) {
      offsetX += listWidth;
    }
    track.style.transform = `translate3d(${offsetX}px, 0, 0)`;
  }
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------------------
// 3. Procedural Animated PDF-Service Squircle Tiles + Timeline & FLIP Flight
// ---------------------------------------------------------------------------
function createSquircleClipPath(): void {
  if (document.getElementById('df-squircle-clip')) return;
  const n = 4.2;
  const steps = 160;
  const pts: string[] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const x = 0.5 + 0.5 * Math.sign(cos) * Math.pow(Math.abs(cos), 2 / n);
    const y = 0.5 + 0.5 * Math.sign(sin) * Math.pow(Math.abs(sin), 2 / n);
    pts.push(`${x.toFixed(4)} ${y.toFixed(4)}`);
  }
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.position = 'absolute';
  svg.style.pointerEvents = 'none';
  svg.setAttribute('aria-hidden', 'true');

  const defs = document.createElementNS(svgNS, 'defs');
  const clip = document.createElementNS(svgNS, 'clipPath');
  clip.setAttribute('id', 'df-squircle-clip');
  clip.setAttribute('clipPathUnits', 'objectBoundingBox');

  const poly = document.createElementNS(svgNS, 'polygon');
  poly.setAttribute('points', pts.join(','));
  clip.appendChild(poly);
  defs.appendChild(clip);
  svg.appendChild(defs);
  document.body.appendChild(svg);
}

function drawTile1Merge(ctx: CanvasRenderingContext2D, s: number, t: number): void {
  const bg = ctx.createRadialGradient(s * 0.5, s * 0.36, s * 0.05, s * 0.5, s * 0.5, s * 0.72);
  bg.addColorStop(0, '#eef7ff');
  bg.addColorStop(0.55, '#bddbff');
  bg.addColorStop(1, '#79aef7');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  const pulse = Math.sin(t * 2.2) * 0.04;
  ctx.save();
  ctx.translate(s * 0.5, s * 0.5);

  const slide = (Math.sin(t * 2.1) * 0.5 + 0.5) * s * 0.08;
  for (let k = -1; k <= 1; k += 2) {
    ctx.save();
    ctx.translate(k * (s * 0.09 + slide), k * -s * 0.03);
    ctx.rotate(k * 0.14);
    ctx.fillStyle = k === -1 ? 'rgba(255,255,255,0.88)' : 'rgba(20,48,224,0.88)';
    ctx.beginPath();
    ctx.roundRect(-s * 0.17, -s * 0.22, s * 0.34, s * 0.44, s * 0.05);
    ctx.fill();
    ctx.restore();
  }

  ctx.rotate(t * 0.45);
  ctx.scale(1 + pulse, 1 + pulse);
  const starGrad = ctx.createRadialGradient(-s * 0.06, -s * 0.08, s * 0.02, 0, 0, s * 0.32);
  starGrad.addColorStop(0, '#ff9c5c');
  starGrad.addColorStop(0.45, '#ff5512');
  starGrad.addColorStop(1, '#b82d00');
  ctx.fillStyle = starGrad;
  ctx.beginPath();
  const spikes = 4;
  const outer = s * 0.3;
  const inner = s * 0.115;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / spikes;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.quadraticCurveTo(0, 0, px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(-s * 0.04, -s * 0.07, s * 0.05, s * 0.024, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTile2Compress(ctx: CanvasRenderingContext2D, s: number, t: number): void {
  const bg = ctx.createLinearGradient(0, 0, s, s);
  bg.addColorStop(0, '#1024b5');
  bg.addColorStop(0.55, '#193ef0');
  bg.addColorStop(1, '#09156e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  for (let i = 0; i < 4; i++) {
    const phase = (t * 0.65 + i * 0.25) % 1;
    const radius = s * (0.48 - phase * 0.36);
    ctx.strokeStyle = `rgba(140, 196, 255, ${(1 - phase) * 0.32})`;
    ctx.lineWidth = s * 0.018;
    ctx.beginPath();
    ctx.arc(s * 0.5, s * 0.5, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${s * 0.27}px "Inter Tight", system-ui, sans-serif`;
  ctx.shadowColor = 'rgba(180, 220, 255, 0.95)';
  ctx.shadowBlur = s * (0.09 + Math.sin(t * 2.4) * 0.025);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('forge', s * 0.5, s * 0.51);
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fillText('forge', s * 0.5, s * 0.51);
  ctx.restore();
}

function drawTile3HalftoneOCR(ctx: CanvasRenderingContext2D, s: number, t: number): void {
  ctx.fillStyle = '#0f1632';
  ctx.fillRect(0, 0, s, s);

  const glow = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.04, s * 0.5, s * 0.5, s * 0.55);
  glow.addColorStop(0, 'rgba(255, 85, 18, 0.45)');
  glow.addColorStop(0.55, 'rgba(20, 48, 224, 0.35)');
  glow.addColorStop(1, 'rgba(15, 22, 50, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, s, s);

  const cols = 12;
  const step = s / (cols + 1);
  const cx = s * 0.5 + Math.cos(t * 1.4) * s * 0.08;
  const cy = s * 0.5 + Math.sin(t * 1.8) * s * 0.08;

  for (let r = 1; r <= cols; r++) {
    for (let c = 1; c <= cols; c++) {
      const x = c * step;
      const y = r * step;
      const dist = Math.hypot(x - cx, y - cy) / (s * 0.52);
      const wave = Math.sin(dist * 5.5 - t * 3.4) * 0.5 + 0.5;
      const rad = Math.max(0.08, (1 - dist * 0.85) * (0.45 + 0.55 * wave)) * step * 0.42;
      ctx.fillStyle = dist < 0.46 ? '#ff5512' : '#3a66ff';
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const scanY = ((t * 0.42) % 1) * s;
  const scanGrad = ctx.createLinearGradient(0, scanY - s * 0.08, 0, scanY + s * 0.02);
  scanGrad.addColorStop(0, 'rgba(130, 220, 255, 0)');
  scanGrad.addColorStop(0.85, 'rgba(130, 220, 255, 0.45)');
  scanGrad.addColorStop(1, 'rgba(255, 255, 255, 0.95)');
  ctx.fillStyle = scanGrad;
  ctx.fillRect(0, scanY - s * 0.08, s, s * 0.1);
}

function drawTile4SignStreaks(ctx: CanvasRenderingContext2D, s: number, t: number): void {
  ctx.fillStyle = '#09102b';
  ctx.fillRect(0, 0, s, s);

  for (let i = 0; i < 14; i++) {
    const x = (((i / 14 + t * 0.08 * ((i % 3) + 1)) % 1.2) - 0.1) * s;
    const w = s * (0.04 + (i % 4) * 0.025);
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, 'rgba(20, 48, 224, 0)');
    g.addColorStop(0.4, 'rgba(42, 118, 255, 0.65)');
    g.addColorStop(0.7, 'rgba(110, 230, 255, 0.55)');
    g.addColorStop(1, 'rgba(255, 85, 18, 0.25)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, w, s);
  }

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${s * 0.27}px "Archivo Black", "Inter Tight", sans-serif`;

  ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.fillText('SIGN', s * 0.485, s * 0.36);
  ctx.fillText('PDF', s * 0.485, s * 0.64);

  ctx.fillStyle = '#ff5512';
  ctx.fillText('SIGN', s * 0.5, s * 0.36);
  ctx.fillText('PDF', s * 0.5, s * 0.64);
  ctx.restore();
}

function drawTile5KineticConvert(ctx: CanvasRenderingContext2D, s: number, t: number): void {
  const bg = ctx.createLinearGradient(0, 0, s, s);
  bg.addColorStop(0, '#ff6826');
  bg.addColorStop(1, '#e63e00');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${s * 0.22}px "Archivo Black", "Inter Tight", sans-serif`;

  const rows = 5;
  for (let i = 0; i < rows; i++) {
    const y = s * (0.14 + i * 0.18);
    const wave = Math.sin(t * 3.1 + i * 0.85) * s * 0.08;
    const sx = 1 + Math.cos(t * 2.5 + i * 0.7) * 0.08;
    ctx.save();
    ctx.translate(s * 0.5 + wave, y);
    ctx.scale(sx, 1);
    ctx.globalAlpha = i === 2 ? 1 : 0.78;
    ctx.fillText('CONVERT', 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

const TILE_RENDERERS = [
  drawTile1Merge,
  drawTile2Compress,
  drawTile3HalftoneOCR,
  drawTile4SignStreaks,
  drawTile5KineticConvert,
];

function initTimelineAndStatement(): void {
  createSquircleClipPath();

  const section = document.getElementById('timeline-statement-section');
  const timelineWrap = document.getElementById('timeline-wrap');
  const statementWrap = document.getElementById('statement-wrap');
  const playhead = document.getElementById('timeline-playhead');
  const timecodeEl = document.getElementById('timeline-timecode');
  const pauseBtn = document.getElementById('timeline-pause-btn');

  const blocks = Array.from(document.querySelectorAll<HTMLElement>('.tl-block'));
  const tlSlots = Array.from(document.querySelectorAll<HTMLElement>('.tl-slot'));
  const stmtSlots = Array.from(document.querySelectorAll<HTMLElement>('.stmt-slot'));
  const tileCanvases = Array.from(document.querySelectorAll<HTMLCanvasElement>('.df-tile-canvas'));

  if (!section || !timelineWrap || !statementWrap || blocks.length !== 5 || stmtSlots.length !== 5) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const sizeCanvases = () => {
    tileCanvases.forEach((canvas) => {
      const w = canvas.parentElement?.clientWidth || 180;
      const px = Math.min(340, Math.max(120, Math.round(w * dpr)));
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = px;
        canvas.height = px;
      }
    });
  };
  sizeCanvases();

  blocks.forEach((block) => {
    block.addEventListener('click', () => {
      const toolId = block.getAttribute('data-pipeline-tool');
      if (!toolId) return;
      const card = document.querySelector<HTMLElement>(`.tool-card[data-tool-id="${toolId}"]`);
      if (card) {
        card.click();
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      } else {
        document.getElementById('tools-header')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  let isPlaying = !reducedMotion;
  let isSectionVisible = false;
  let playTime = 2.4;
  let animClock = 0;
  let lastFrame = performance.now();

  const renderTiles = (t: number) => {
    tileCanvases.forEach((canvas, idx) => {
      const ctx = canvas.getContext('2d');
      const fn = TILE_RENDERERS[idx];
      if (ctx && fn) fn(ctx, canvas.width, t);
    });
  };
  renderTiles(1.2);

  const updatePlayheadDOM = (t: number) => {
    if (playhead) {
      const pct = 8 + (89.6 * (t % 6)) / 6;
      playhead.style.left = `${pct}%`;
    }
    if (timecodeEl) {
      const sec = Math.floor(t % 6);
      const cs = Math.floor(((t % 6) - sec) * 100);
      timecodeEl.textContent = `00:0${sec}.${String(cs).padStart(2, '0')}`;
    }
  };
  updatePlayheadDOM(playTime);

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      pauseBtn.classList.toggle('is-paused', !isPlaying);
      pauseBtn.setAttribute('aria-label', isPlaying ? 'Pause pipeline preview' : 'Play pipeline preview');
    });
  }

  const secObserver = new IntersectionObserver(
    (entries) => {
      isSectionVisible = entries[0]?.isIntersecting ?? false;
      if (isSectionVisible) lastFrame = performance.now();
    },
    { rootMargin: '200px 0px 200px 0px', threshold: 0 }
  );
  secObserver.observe(section);

  if (!reducedMotion) {
    const tick = (now: number) => {
      requestAnimationFrame(tick);
      const dt = Math.min((now - lastFrame) / 1000, 0.1);
      lastFrame = now;
      if (!isSectionVisible || !isPlaying) return;

      playTime = (playTime + dt) % 6;
      animClock += dt;
      updatePlayheadDOM(playTime);
      renderTiles(animClock);
    };
    requestAnimationFrame(tick);
  }

  let currentState: 'timeline' | 'sentence' = 'timeline';
  let flightTimeline: gsap.core.Timeline | null = null;
  let lastScrollY = window.scrollY;
  let firstRevealDone = false;

  const computeTarget = (i: number) => {
    const sRect = stmtSlots[i].getBoundingClientRect();
    const tRect = tlSlots[i].getBoundingClientRect();
    if (tRect.width === 0 || sRect.width === 0) return { x: 0, y: 0, scale: 1 };
    return {
      scale: sRect.width / tRect.width,
      x: sRect.left - tRect.left + (sRect.width - tRect.width) / 2,
      y: sRect.top - tRect.top + (sRect.height - tRect.height) / 2,
    };
  };

  const applyImmediate = (state: 'timeline' | 'sentence') => {
    if (flightTimeline) {
      flightTimeline.kill();
      flightTimeline = null;
    }
    blocks.forEach((b, i) => {
      if (state === 'sentence') {
        const tgt = computeTarget(i);
        gsap.set(b, { x: tgt.x, y: tgt.y, scale: tgt.scale, rotation: 0 });
      } else {
        gsap.set(b, { x: 0, y: 0, scale: 1, rotation: 0 });
      }
    });
  };

  const flyTo = (nextState: 'timeline' | 'sentence') => {
    if (currentState === nextState) return;
    currentState = nextState;

    if (reducedMotion) {
      applyImmediate(nextState);
      return;
    }

    if (flightTimeline) {
      flightTimeline.kill();
    }

    const tl = gsap.timeline();
    flightTimeline = tl;

    blocks.forEach((b, i) => {
      const start = i * (nextState === 'sentence' ? 0.1 : 0.05);
      const target = nextState === 'sentence' ? computeTarget(i) : { x: 0, y: 0, scale: 1 };
      const wobble = Math.random() * 30 - 15;

      tl.to(
        b,
        {
          x: target.x,
          y: target.y,
          scale: target.scale,
          duration: 1.5,
          ease: 'power2.inOut',
        },
        start
      );

      tl.to(
        b,
        {
          rotation: wobble,
          duration: 0.75,
          ease: 'power2.in',
        },
        start
      ).to(
        b,
        {
          rotation: 0,
          duration: 0.75,
          ease: 'power2.out',
        },
        start + 0.75
      );
    });
  };

  const checkFirstReveal = () => {
    if (firstRevealDone || reducedMotion || currentState !== 'timeline') return;
    const rect = timelineWrap.getBoundingClientRect();
    if (rect.top <= window.innerHeight + 300) {
      firstRevealDone = true;
      const firstInner = blocks[0]?.querySelector('.df-tile');
      if (firstInner) {
        gsap.from(firstInner, {
          y: -300,
          rotation: 15,
          duration: 2,
          ease: 'power1.out',
          clearProps: 'transform',
        });
      }
    }
  };

  let scrollRafPending = false;
  const processScroll = () => {
    scrollRafPending = false;
    const sy = window.scrollY;
    const dir = sy > lastScrollY ? 'down' : sy < lastScrollY ? 'up' : 'none';
    lastScrollY = sy;

    checkFirstReveal();

    const sRect = statementWrap.getBoundingClientRect();
    const sentenceVisible = sRect.top < window.innerHeight && sRect.bottom > 0;
    if (!sentenceVisible) return;

    if (dir === 'down' && currentState !== 'sentence') {
      flyTo('sentence');
    } else if (dir === 'up' && currentState !== 'timeline') {
      flyTo('timeline');
    }
  };

  const onScroll = () => {
    if (scrollRafPending) return;
    scrollRafPending = true;
    requestAnimationFrame(processScroll);
  };

  window.addEventListener('scroll', onScroll, { passive: true });

  let lastWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    sizeCanvases();
    renderTiles(animClock);
    if (window.innerWidth !== lastWidth) {
      lastWidth = window.innerWidth;
      applyImmediate(currentState);
    }
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => applyImmediate(currentState));
  } else {
    applyImmediate(currentState);
  }
}

// ---------------------------------------------------------------------------
// 4. 3D Sculptural Wave Field (Three.js) + Loader Sequence
// ---------------------------------------------------------------------------
function initHero3DWaveAndLoader(): void {
  const loaderEl = document.getElementById('page-loader');
  const loaderLine = document.getElementById('loader-line');
  const loaderBar = document.getElementById('loader-bar');
  const hero = document.getElementById('hero-section');
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  const headlineInner = document.querySelector('.hero-headline-inner');
  const heroSub = document.querySelector('.hero-sub');
  const heroCta = document.querySelector('.hero-cta');
  const headerPills = document.querySelectorAll('.header-pill');

  let entranceFired = false;
  let threeReady = false;
  let minDelayDone = false;
  let onEntranceCallback: (() => void) | null = null;

  const triggerPageEntrance = () => {
    if (entranceFired) return;
    entranceFired = true;

    if (onEntranceCallback) onEntranceCallback();

    if (reducedMotion) {
      if (loaderEl) loaderEl.remove();
      return;
    }

    const playEntrance = () => {
      if (headlineInner) {
        gsap.fromTo(
          headlineInner,
          { yPercent: 105 },
          { yPercent: 0, duration: 1.2, delay: 0.35, ease: 'expo.out' }
        );
      }
      gsap.fromTo(
        [heroSub, heroCta].filter(Boolean),
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.0, delay: 0.55, stagger: 0.1, ease: 'expo.out' }
      );
      if (headerPills.length) {
        gsap.fromTo(
          headerPills,
          { y: -20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, delay: 0.4, stagger: 0.08, ease: 'expo.out' }
        );
      }
    };

    if (!loaderEl || !loaderLine) {
      playEntrance();
      return;
    }

    const exitTl = gsap.timeline();
    exitTl.to(loaderLine, {
      yPercent: -110,
      duration: 0.55,
      ease: 'expo.in',
    });
    if (loaderBar?.parentElement) {
      exitTl.to(
        loaderBar.parentElement,
        {
          scaleX: 0,
          opacity: 0,
          duration: 0.4,
          ease: 'expo.in',
        },
        0
      );
    }
    exitTl.to(
      loaderEl,
      {
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.8,
        ease: 'expo.inOut',
        onStart: playEntrance,
        onComplete: () => loaderEl.remove(),
      },
      '-=0.15'
    );
  };

  const maybeStartExit = () => {
    if (threeReady && minDelayDone) {
      triggerPageEntrance();
    }
  };

  if (reducedMotion) {
    if (loaderEl) loaderEl.remove();
  } else {
    if (headlineInner) gsap.set(headlineInner, { yPercent: 105 });
    gsap.set([heroSub, heroCta].filter(Boolean), { y: 24, opacity: 0 });
    if (headerPills.length) gsap.set(headerPills, { y: -20, opacity: 0 });

    if (loaderLine) {
      gsap.fromTo(
        loaderLine,
        { yPercent: 110 },
        { yPercent: 0, duration: 0.7, delay: 0.15, ease: 'expo.out' }
      );
    }
    if (loaderBar) {
      gsap.fromTo(
        loaderBar,
        { scaleX: 0 },
        { scaleX: 1, duration: 1.25, delay: 0.2, ease: 'power2.out' }
      );
    }
    setTimeout(() => {
      minDelayDone = true;
      maybeStartExit();
    }, 1400);
    setTimeout(() => {
      triggerPageEntrance();
    }, 6000);
  }

  if (!hero || !canvas) {
    threeReady = true;
    maybeStartExit();
    return;
  }

  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0xeef2f8, 0);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xeef2f8, 0.045);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.95;

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(5, 10, 9);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88b4ff, 1.2);
    rimLight.position.set(-8, 4, -6);
    scene.add(rimLight);

    const warmAccentLight = new THREE.PointLight(0xff6b2c, 1.8, 18);
    warmAccentLight.position.set(4.5, 2.2, 3.2);
    scene.add(warmAccentLight);

    const cameraRig = new THREE.Group();
    cameraRig.position.set(0, reducedMotion ? 0 : -1.8, 0);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    cameraRig.add(camera);
    scene.add(cameraRig);

    const waveGroup = new THREE.Group();
    scene.add(waveGroup);

    const updateSize = () => {
      const w = hero.clientWidth || window.innerWidth;
      const h = hero.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      const aspect = w / Math.max(h, 1);
      camera.aspect = aspect;
      if (aspect >= 0.9) {
        camera.position.set(0.2, 1.1, 8.8);
        waveGroup.position.set(1.2, 0.45, 0);
        waveGroup.rotation.set(-0.82, 0.08, -0.22);
      } else {
        camera.position.set(0, 1.2, 10.6);
        waveGroup.position.set(0, 1.35, 0);
        waveGroup.rotation.set(-0.78, 0, -0.14);
      }
      camera.lookAt(0, 0.35, 0);
      camera.updateProjectionMatrix();
    };
    updateSize();
    window.addEventListener('resize', updateSize);

    // Sculptural 3D silk/glass wave mesh
    const segX = 72;
    const segY = 36;
    const width = 22;
    const depth = 11;
    const waveGeo = new THREE.PlaneGeometry(width, depth, segX, segY);
    const posAttr = waveGeo.attributes.position as THREE.BufferAttribute;
    const count = posAttr.count;
    const colors = new Float32Array(count * 3);
    waveGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const waveMat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      sheen: 0.85,
      sheenColor: new THREE.Color(0xffffff),
      sheenRoughness: 0.3,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveGroup.add(waveMesh);

    // Floating cobalt & vermilion contour ribbon threads hovering over the wave
    const ribbonCount = 15;
    const ribbonCols = 64;
    const ribbons: Array<{ line: THREE.Line; yBase: number }> = [];
    const colTrough = new THREE.Color(0xd7e4f8);
    const colMid = new THREE.Color(0x88afff);
    const colCrest = new THREE.Color(0x1430e0);
    const colPeak = new THREE.Color(0xff5512);
    const tmpCol = new THREE.Color();

    for (let r = 0; r < ribbonCount; r++) {
      const frac = r / (ribbonCount - 1);
      const yBase = (frac - 0.5) * depth * 0.86;
      const lineGeo = new THREE.BufferGeometry();
      const linePositions = new Float32Array(ribbonCols * 3);
      lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));

      const isAccent = r === 4 || r === 9 || r === 12;
      const lineMat = new THREE.LineBasicMaterial({
        color: isAccent ? 0xff5512 : 0x1430e0,
        transparent: true,
        opacity: isAccent ? 0.55 : 0.22 + Math.sin(frac * Math.PI) * 0.22,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      waveGroup.add(line);
      ribbons.push({ line, yBase });
    }

    // Mouse ripple state
    const pointerNDC = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    const wavePlane = new THREE.Plane();
    const normalMat = new THREE.Matrix3();
    const worldHit = new THREE.Vector3();
    const localHit = new THREE.Vector3();
    const rippleCenter = new THREE.Vector2(0, 0);
    let rippleEnergy = 0;
    let pointerActive = false;

    window.addEventListener(
      'pointermove',
      (e) => {
        const rect = canvas.getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY <= rect.bottom && rect.width > 0 && rect.height > 0) {
          pointerActive = true;
          pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          rippleEnergy = Math.min(rippleEnergy + 0.32, 1.35);
        } else {
          pointerActive = false;
        }
      },
      { passive: true }
    );

    const evalWave = (x: number, y: number, t: number): number => {
      const w1 = Math.sin(x * 0.42 + t * 0.9) * 0.72;
      const w2 = Math.cos(y * 0.58 - t * 0.7 + x * 0.2) * 0.52;
      const w3 = Math.sin(x * 0.25 - y * 0.4 + t * 0.55) * 0.35;
      let z = w1 + w2 + w3;

      if (rippleEnergy > 0.005) {
        const d = Math.hypot(x - rippleCenter.x, y - rippleCenter.y);
        z += Math.sin(d * 2.3 - t * 5.2) * Math.exp(-d * 0.42) * rippleEnergy * 0.85;
      }

      // Taper smoothly toward front/back edges so wave blends cleanly into page
      const edgeFade = Math.max(0, 1 - Math.pow(Math.abs(y) / (depth * 0.52), 2.4));
      return z * (0.35 + 0.65 * edgeFade);
    };

    const updateWaveGeometry = (t: number) => {
      const colorAttr = waveGeo.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < count; i++) {
        const x = posAttr.getX(i);
        const y = posAttr.getY(i);
        const z = evalWave(x, y, t);
        posAttr.setZ(i, z);

        // Normalize height [-1.4, +1.5] -> [0, 1]
        const hNorm = THREE.MathUtils.clamp((z + 1.15) / 2.45, 0, 1);
        if (hNorm < 0.45) {
          tmpCol.lerpColors(colTrough, colMid, hNorm / 0.45);
        } else if (hNorm < 0.84) {
          tmpCol.lerpColors(colMid, colCrest, (hNorm - 0.45) / 0.39);
        } else {
          tmpCol.lerpColors(colCrest, colPeak, (hNorm - 0.84) / 0.16);
        }
        colorAttr.setXYZ(i, tmpCol.r, tmpCol.g, tmpCol.b);
      }
      posAttr.needsUpdate = true;
      colorAttr.needsUpdate = true;
      waveGeo.computeVertexNormals();

      ribbons.forEach(({ line, yBase }) => {
        const attr = line.geometry.attributes.position as THREE.BufferAttribute;
        for (let j = 0; j < ribbonCols; j++) {
          const x = ((j / (ribbonCols - 1)) - 0.5) * width * 0.94;
          const z = evalWave(x, yBase, t) + 0.16;
          attr.setXYZ(j, x, yBase, z);
        }
        attr.needsUpdate = true;
      });
    };

    if (reducedMotion) {
      updateWaveGeometry(1.4);
      renderer.render(scene, camera);
      threeReady = true;
      maybeStartExit();
      return;
    }

    onEntranceCallback = () => {
      gsap.to(cameraRig.position, {
        y: 0,
        duration: 1.5,
        delay: 0.45,
        ease: 'elastic.out(1, 0.85)',
      });
    };

    let heroVisible = true;
    const heroObs = new IntersectionObserver(
      (entries) => {
        heroVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    heroObs.observe(hero);

    let waveTime = 0;
    let prevTime = performance.now();
    let renderedFirst = false;

    function animate(now: number) {
      requestAnimationFrame(animate);
      const dt = Math.min((now - prevTime) / 1000, 0.1);
      prevTime = now;
      if (!heroVisible) return;

      waveTime += dt;
      rippleEnergy *= Math.pow(0.18, dt);

      if (pointerActive) {
        raycaster.setFromCamera(pointerNDC, camera);
        waveGroup.updateMatrixWorld();
        normalMat.getNormalMatrix(waveGroup.matrixWorld);
        const planeNormal = new THREE.Vector3(0, 0, 1).applyMatrix3(normalMat).normalize();
        wavePlane.setFromNormalAndCoplanarPoint(planeNormal, waveGroup.position);
        if (raycaster.ray.intersectPlane(wavePlane, worldHit)) {
          localHit.copy(worldHit);
          waveGroup.worldToLocal(localHit);
          rippleCenter.lerp(new THREE.Vector2(localHit.x, localHit.y), Math.min(8 * dt, 1));
        }
      }

      // Subtle tilt response to mouse
      const targetRotY = (pointerActive ? pointerNDC.x * 0.06 : 0) + Math.sin(waveTime * 0.35) * 0.03;
      waveGroup.rotation.y += (targetRotY - waveGroup.rotation.y) * Math.min(3.5 * dt, 1);

      updateWaveGeometry(waveTime);
      renderer.render(scene, camera);

      if (!renderedFirst) {
        renderedFirst = true;
        threeReady = true;
        maybeStartExit();
      }
    }
    requestAnimationFrame(animate);
  } catch (err) {
    console.warn('3D wave hero fallback:', err);
    threeReady = true;
    maybeStartExit();
  }
}

function initScrollReveals(): void {
  if (reducedMotion || typeof IntersectionObserver === 'undefined') return;
  const targets = Array.from(
    document.querySelectorAll<HTMLElement>(
      '#tools-header, .df-feature-card, #faq-accordion .faq-item, #testimonials-section .testimonial-card, #support-section > div'
    )
  );
  if (!targets.length) return;

  targets.forEach((el) => {
    gsap.set(el, { opacity: 0, y: 20 });
  });

  const obs = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
      if (!visible.length) return;
      visible.forEach((el) => obs.unobserve(el));
      gsap.to(visible, {
        opacity: 1,
        y: 0,
        duration: 0.55,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  targets.forEach((el) => obs.observe(el));
}

export function initLanding(): void {
  initHeader();
  initTicker();
  initTimelineAndStatement();
  initHero3DWaveAndLoader();
  initScrollReveals();
}
