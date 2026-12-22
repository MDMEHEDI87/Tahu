/**
 * Lightweight high-DPI Canvas particle system:
 *  - Ambient floating dust motes, glowing fireflies, and sparse rose petals
 *  - Context-aware touch/click bursts:
 *      paper  -> golden sparkles
 *      floral -> tiny blooming flower petals
 *      bg     -> drifting rose petals
 *      open   -> soft glowing hearts & golden light
 *  - Celebration shower on "YES"
 * Strictly non-blocking (pointer-events: none) and auto-pruned for smooth mobile FPS.
 */
(function () {
  window.RomanticLetter = window.RomanticLetter || {};

  const PETAL_COLORS = ["#A52A43", "#C74C65", "#E49BA7", "#8B1E33", "#D97A8A"];
  const GOLD_COLORS = ["#FFE7B3", "#D6B477", "#FFF4DF", "#F0C981"];

  class RomanticParticles {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.width = 1;
      this.height = 1;
      this.dpr = 1;
      this.ambient = [];
      this.bursts = [];
      this.celebrating = false;
      this.celebrationTimer = 0;
      this.celebrationElapsed = 0;
      this.lastTouchStyle = "";
      this.lastFrame = 0;
      this.rafId = null;

      this.resize = this.resize.bind(this);
      this.tick = this.tick.bind(this);
    }

    init() {
      this.resize();
      window.addEventListener("resize", this.resize);
      this.seedAmbient();
      this.lastFrame = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(1, rect.width);
      this.height = Math.max(1, rect.height);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    seedAmbient() {
      this.ambient = [];
      // Quiet floating warm dust motes
      for (let i = 0; i < 10; i++) {
        this.ambient.push({
          kind: "dust",
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 0.8 + Math.random() * 1.5,
          vx: (Math.random() - 0.5) * 5,
          vy: -2.2 - Math.random() * 4.5,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.14 + Math.random() * 0.22
        });
      }
      // Subtle occasional fireflies
      for (let i = 0; i < 3; i++) {
        this.ambient.push({
          kind: "firefly",
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 1.8 + Math.random() * 1.6,
          vx: (Math.random() - 0.5) * 9,
          vy: (Math.random() - 0.5) * 6,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.36
        });
      }
      // Very sparse slow-drifting petals with staggered entry
      for (let i = 0; i < 2; i++) {
        this.ambient.push(this.createAmbientPetal(i === 0));
      }
    }

    createAmbientPetal(initial = false) {
      return {
        kind: "ambientPetal",
        x: Math.random() * this.width,
        y: initial ? Math.random() * (this.height * 0.7) : -40 - Math.random() * 220,
        rx: 4.5 + Math.random() * 4,
        ry: 2.5 + Math.random() * 2.2,
        vy: 9 + Math.random() * 8,
        vx: (Math.random() - 0.5) * 7,
        sway: 8 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.65,
        color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
        alpha: 0.34 + Math.random() * 0.22
      };
    }

    capBursts() {
      if (this.bursts.length > 130) {
        this.bursts.splice(0, this.bursts.length - 130);
      }
    }

    pickTouchStyle(zone) {
      const pools = {
        paper: ["sparkle", "ripple", "heart_whisper"],
        floral: ["bloom", "petal_pair", "sparkle"],
        bg: ["petal_pair", "sparkle", "heart_whisper"],
        open: ["heart_whisper", "bloom", "sparkle", "ripple"]
      };
      const choices = pools[zone] || pools.open;
      const filtered = choices.filter((s) => s !== this.lastTouchStyle);
      const picked = filtered[Math.floor(Math.random() * filtered.length)] || choices[0];
      this.lastTouchStyle = picked;
      return picked;
    }

    spawnTouch(clientX, clientY, zone = "open") {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const style = this.pickTouchStyle(zone);

      if (style === "sparkle") {
        const count = 4 + Math.floor(Math.random() * 3);
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 14 + Math.random() * 32;
          this.bursts.push({
            kind: "sparkle",
            x, y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 10,
            r: 2 + Math.random() * 2.5,
            rot: Math.random() * Math.PI,
            life: 0,
            ttl: 0.65 + Math.random() * 0.4,
            color: GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)]
          });
        }
      } else if (style === "ripple") {
        this.bursts.push({
          kind: "ring", x, y, r: 4, maxR: 26 + Math.random() * 14, life: 0, ttl: 0.7, color: "#D6B477"
        });
        this.bursts.push({
          kind: "sparkle", x, y, vx: (Math.random() - 0.5) * 14, vy: -14, r: 3, rot: Math.random(), life: 0, ttl: 0.8, color: "#FFF4DF"
        });
      } else if (style === "bloom") {
        const petals = 4 + Math.floor(Math.random() * 2);
        const offset = Math.random() * Math.PI;
        for (let i = 0; i < petals; i++) {
          const a = offset + (Math.PI * 2 * i) / petals;
          this.bursts.push({
            kind: "bloom",
            x, y,
            angle: a,
            dist: 0,
            maxDist: 14 + Math.random() * 12,
            r: 4.5 + Math.random() * 2.2,
            life: 0,
            ttl: 0.95 + Math.random() * 0.25,
            color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]
          });
        }
      } else if (style === "petal_pair") {
        const count = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < count; i++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
          const sp = 20 + Math.random() * 30;
          this.bursts.push({
            kind: "petal",
            x, y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            rx: 4.5 + Math.random() * 3,
            ry: 2.6 + Math.random() * 1.8,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 3,
            life: 0,
            ttl: 1.45 + Math.random() * 0.65,
            color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]
          });
        }
      } else {
        // Soft single or pair glowing heart floating upward
        const hearts = Math.random() < 0.5 ? 1 : 2;
        for (let i = 0; i < hearts; i++) {
          this.bursts.push({
            kind: "heart",
            x: x + (Math.random() - 0.5) * 14,
            y: y + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 20,
            vy: -28 - Math.random() * 24,
            size: 5.5 + Math.random() * 4,
            life: 0,
            ttl: 1.15 + Math.random() * 0.4,
            color: i === 0 ? "#E35D77" : "#FFE2A6"
          });
        }
      }
      this.capBursts();
    }

    spawnSealBurst() {
      const cx = this.width / 2;
      const cy = this.height * 0.48;
      for (let i = 0; i < 18; i++) {
        const a = (Math.PI * 2 * i) / 18 + Math.random() * 0.25;
        const sp = 42 + Math.random() * 68;
        this.bursts.push({
          kind: i % 3 === 0 ? "petal" : "sparkle",
          x: cx, y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 16,
          r: 2.5 + Math.random() * 2.8,
          rx: 5 + Math.random() * 3,
          ry: 3 + Math.random() * 1.8,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 4,
          life: 0,
          ttl: 0.95 + Math.random() * 0.65,
          color: i % 3 === 0 ? PETAL_COLORS[i % PETAL_COLORS.length] : GOLD_COLORS[i % GOLD_COLORS.length]
        });
      }
      this.capBursts();
    }

    setCelebration(enabled) {
      this.celebrating = enabled;
      this.celebrationTimer = 0;
      this.celebrationElapsed = 0;
      if (enabled) {
        // Initial celebratory bouquet wave that settles gently afterwards
        for (let i = 0; i < 20; i++) {
          this.bursts.push({
            kind: i % 3 === 0 ? "heart" : "petal",
            x: Math.random() * this.width,
            y: -15 - Math.random() * 180,
            vx: (Math.random() - 0.5) * 26,
            vy: 38 + Math.random() * 46,
            rx: 5 + Math.random() * 4,
            ry: 3 + Math.random() * 2,
            size: 7 + Math.random() * 5,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 2.5,
            life: 0,
            ttl: 4.4 + Math.random() * 2.0,
            color: i % 3 === 0 ? (i % 2 === 0 ? "#D93D5C" : "#FFD99B") : PETAL_COLORS[i % PETAL_COLORS.length]
          });
        }
        this.capBursts();
      }
    }

    drawHeart(x, y, size, color, alpha) {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      const s = size;
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.85, -s * 1.15, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.85, -s * 1.15, s, -s * 0.35, 0, s * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawSparkle(x, y, r, rot, color, alpha) {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI / 2) * i;
        ctx.lineTo(Math.cos(a) * r * 1.7, Math.sin(a) * r * 1.7);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * r * 0.42, Math.sin(a + Math.PI / 4) * r * 0.42);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawPetal(x, y, rx, ry, rot, color, alpha) {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      // Subtle highlight edge
      ctx.fillStyle = "rgba(255, 240, 235, 0.25)";
      ctx.beginPath();
      ctx.ellipse(-rx * 0.2, -ry * 0.2, rx * 0.48, ry * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    tick(now) {
      const dt = Math.min((now - this.lastFrame) / 1000, 0.05);
      this.lastFrame = now;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Celebratory rain gently tapers after the first 5 seconds so it never feels noisy or repetitive
      if (this.celebrating) {
        this.celebrationElapsed += dt;
        this.celebrationTimer += dt;
        const interval = this.celebrationElapsed < 4.5 ? 0.55 : 1.45;
        if (this.celebrationTimer > interval) {
          this.celebrationTimer = 0;
          const isHeart = Math.random() < 0.34;
          this.bursts.push({
            kind: isHeart ? "heart" : "petal",
            x: Math.random() * this.width,
            y: -14,
            vx: (Math.random() - 0.5) * 18,
            vy: 30 + Math.random() * 34,
            rx: 5 + Math.random() * 3.5,
            ry: 3 + Math.random() * 1.8,
            size: 6 + Math.random() * 4.5,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 2.0,
            life: 0,
            ttl: 5.2 + Math.random() * 2,
            color: isHeart ? (Math.random() < 0.5 ? "#E35D77" : "#FFE2A6") : PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]
          });
          this.capBursts();
        }
      }

      // Ambient particles
      for (let i = 0; i < this.ambient.length; i++) {
        const p = this.ambient[i];
        p.phase += dt * 1.4;
        if (p.kind === "dust") {
          p.x += (p.vx + Math.sin(p.phase) * 4) * dt;
          p.y += p.vy * dt;
          if (p.y < -10) { p.y = this.height + 10; p.x = Math.random() * this.width; }
          if (p.x < -10) p.x = this.width + 10;
          if (p.x > this.width + 10) p.x = -10;
          const a = p.alpha * (0.65 + 0.35 * Math.sin(p.phase));
          ctx.fillStyle = `rgba(255, 228, 174, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "firefly") {
          p.x += (p.vx + Math.cos(p.phase * 0.7) * 10) * dt;
          p.y += (p.vy + Math.sin(p.phase * 0.9) * 8) * dt;
          if (p.x < 10 || p.x > this.width - 10) p.vx *= -1;
          if (p.y < 10 || p.y > this.height - 10) p.vy *= -1;
          const pulse = 0.22 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(p.phase * 1.5), 2);
          ctx.save();
          ctx.fillStyle = `rgba(255, 220, 140, ${pulse.toFixed(3)})`;
          ctx.shadowColor = "#FFD37A";
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === "ambientPetal") {
          p.x += (p.vx + Math.sin(p.phase) * p.sway * 0.35) * dt;
          p.y += p.vy * dt;
          p.rot += p.vrot * dt;
          if (p.y > this.height + 24) {
            this.ambient[i] = this.createAmbientPetal(false);
            continue;
          }
          this.drawPetal(p.x, p.y, p.rx, p.ry, p.rot, p.color, p.alpha);
        }
      }

      // Interactive bursts & celebration particles
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.life += dt;
        if (b.life >= b.ttl) {
          this.bursts.splice(i, 1);
          continue;
        }
        const t = b.life / b.ttl;
        const fade = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;

        if (b.kind === "ring") {
          const rad = b.r + (b.maxR - b.r) * t;
          ctx.save();
          ctx.strokeStyle = b.color;
          ctx.globalAlpha = (1 - t) * 0.55;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(b.x, b.y, rad, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (b.kind === "sparkle") {
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.vx *= 0.94;
          b.vy += 20 * dt;
          b.rot += 2.1 * dt;
          this.drawSparkle(b.x, b.y, b.r * (0.65 + 0.35 * fade), b.rot, b.color, fade);
        } else if (b.kind === "bloom") {
          const dist = b.maxDist * (1 - Math.pow(1 - Math.min(t * 1.4, 1), 3));
          const px = b.x + Math.cos(b.angle) * dist;
          const py = b.y + Math.sin(b.angle) * dist;
          this.drawPetal(px, py, b.r, b.r * 0.62, b.angle, b.color, fade * 0.9);
        } else if (b.kind === "petal") {
          b.x += (b.vx + Math.sin(b.life * 3) * 14) * dt;
          b.y += b.vy * dt;
          b.vx *= 0.97;
          b.vy = Math.min(b.vy + 46 * dt, 78);
          b.rot += b.vrot * dt;
          this.drawPetal(b.x, b.y, b.rx, b.ry, b.rot, b.color, fade * 0.92);
        } else if (b.kind === "heart") {
          b.x += (b.vx + Math.sin(b.life * 2.5) * 10) * dt;
          b.y += b.vy * dt;
          this.drawHeart(b.x, b.y, b.size * (0.85 + 0.2 * fade), b.color, fade * 0.92);
        }
      }

      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  window.RomanticLetter.createParticles = (canvas) => new RomanticParticles(canvas);
})();
