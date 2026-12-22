/**
 * Mathematically exact, 60fps physical paper corner-curl animation engine.
 *
 * When moving Forward ("Next"):
 *   The bottom-right corner of the current page lifts diagonally up-and-left
 *   along a hand-turn arc, revealing the REAL next chapter page underneath.
 *   The peeled underside bends with cylindrical candlelight shading, faint
 *   reverse-page texture, and a dynamic cast shadow falling across the page below.
 *
 * When moving Backward ("Back"):
 *   The previous chapter sweeps gently back over from the left spine and lays
 *   down smoothly onto the bottom-right corner.
 *
 * Zero swipe/drag handlers — strictly triggered by the visible Back/Next buttons.
 */
(function () {
  window.RomanticLetter = window.RomanticLetter || {};

  const SVG_NS = "http://www.w3.org/2000/svg";

  function easeHandTurn(t) {
    // Smooth organic hand motion: gentle lift, fluid sweep across middle, soft settle
    if (t < 0.5) {
      return 2.6 * t * t * (1.2 - 0.2 * t);
    }
    const u = 1 - t;
    return 1 - 2.6 * u * u * (1.2 - 0.2 * u);
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  // Quadratic Bezier point at u in [0..1]
  function bezier(p0, p1, p2, u) {
    const mu = 1 - u;
    return {
      x: mu * mu * p0.x + 2 * mu * u * p1.x + u * u * p2.x,
      y: mu * mu * p0.y + 2 * mu * u * p1.y + u * u * p2.y
    };
  }

  // Clip polygon against half-plane: dot(X - M, N) <= 0 (keepInside true)
  // or dot(X - M, N) >= 0 (keepInside false)
  function clipHalfPlane(poly, M, N, keepNegative) {
    const out = [];
    const len = poly.length;
    if (len === 0) return out;

    const sign = (pt) => {
      const d = (pt.x - M.x) * N.x + (pt.y - M.y) * N.y;
      return keepNegative ? -d : d;
    };

    for (let i = 0; i < len; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % len];
      const sa = sign(a);
      const sb = sign(b);
      const aIn = sa >= -0.001;
      const bIn = sb >= -0.001;

      if (aIn && bIn) {
        out.push(b);
      } else if (aIn && !bIn) {
        const t = sa / (sa - sb || 1e-6);
        out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      } else if (!aIn && bIn) {
        const t = sa / (sa - sb || 1e-6);
        out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
        out.push(b);
      }
    }
    return out;
  }

  function reflectPoint(pt, M, N) {
    const d = (pt.x - M.x) * N.x + (pt.y - M.y) * N.y;
    return {
      x: pt.x - 2 * d * N.x,
      y: pt.y - 2 * d * N.y
    };
  }

  function toCssClipPolygon(poly, W, H) {
    if (!poly || poly.length < 3) {
      return "polygon(0% 0%, 0% 0%, 0% 0%)";
    }
    return (
      "polygon(" +
      poly
        .map((p) => {
          const px = ((p.x / W) * 100).toFixed(2);
          const py = ((p.y / H) * 100).toFixed(2);
          return `${px}% ${py}%`;
        })
        .join(", ") +
      ")"
    );
  }

  function toSvgPoints(poly) {
    return poly.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  }

  function stripIds(root) {
    if (root.removeAttribute) root.removeAttribute("id");
    const withIds = root.querySelectorAll ? root.querySelectorAll("[id]") : [];
    withIds.forEach((el) => el.removeAttribute("id"));
    return root;
  }

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function buildOverlaySvg(W, H) {
    const svg = createSvgEl("svg", {
      class: "curl-fx-svg",
      viewBox: `0 0 ${W} ${H}`,
      width: W,
      height: H,
      "aria-hidden": "true"
    });

    const defs = createSvgEl("defs");

    // Soft cast shadow cast onto the real page underneath
    const shadowGrad = createSvgEl("linearGradient", {
      id: "curlShadowGrad",
      gradientUnits: "userSpaceOnUse"
    });
    shadowGrad.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": "#1E0F08", "stop-opacity": "0.52" }));
    shadowGrad.appendChild(createSvgEl("stop", { offset: "32%", "stop-color": "#2A150B", "stop-opacity": "0.26" }));
    shadowGrad.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": "#2A150B", "stop-opacity": "0" }));
    defs.appendChild(shadowGrad);

    // Cylindrical curved paper back-face shading (parchment highlight near crease!)
    const backGrad = createSvgEl("linearGradient", {
      id: "curlBackGrad",
      gradientUnits: "userSpaceOnUse"
    });
    backGrad.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": "#C9AD82" }));
    backGrad.appendChild(createSvgEl("stop", { offset: "16%", "stop-color": "#FFF9EC" }));
    backGrad.appendChild(createSvgEl("stop", { offset: "36%", "stop-color": "#F3E5CA" }));
    backGrad.appendChild(createSvgEl("stop", { offset: "78%", "stop-color": "#E6CFA7" }));
    backGrad.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": "#CEB082" }));
    defs.appendChild(backGrad);

    // Subtle soft crease rim shadow on the flat remaining side
    const rimGrad = createSvgEl("linearGradient", {
      id: "curlRimGrad",
      gradientUnits: "userSpaceOnUse"
    });
    rimGrad.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": "#2B180E", "stop-opacity": "0.34" }));
    rimGrad.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": "#2B180E", "stop-opacity": "0" }));
    defs.appendChild(rimGrad);

    // Drop filter for lifted curled corner
    const filter = createSvgEl("filter", {
      id: "curlSoftDrop",
      x: "-30%",
      y: "-30%",
      width: "160%",
      height: "160%"
    });
    filter.appendChild(createSvgEl("feDropShadow", {
      dx: "-3",
      dy: "5",
      stdDeviation: "9",
      "flood-color": "#1A0D07",
      "flood-opacity": "0.42"
    }));
    defs.appendChild(filter);

    // Clip path matching the exact reflected back-face polygon for subtle ink lines
    const backClip = createSvgEl("clipPath", { id: "curlBackClip" });
    const backClipPoly = createSvgEl("polygon");
    backClip.appendChild(backClipPoly);
    defs.appendChild(backClip);

    // Clip path matching the page rectangle so cast/rim shadows stay strictly on the paper
    const pageClip = createSvgEl("clipPath", { id: "curlPageClip" });
    pageClip.appendChild(createSvgEl("rect", {
      x: 0,
      y: 0,
      width: W,
      height: H,
      rx: 10,
      ry: 10
    }));
    defs.appendChild(pageClip);

    svg.appendChild(defs);

    // Layer 1: cast shadow falling strictly onto incoming page underneath
    const castShadowPoly = createSvgEl("polygon", {
      fill: "url(#curlShadowGrad)",
      "clip-path": "url(#curlPageClip)"
    });
    // Layer 2: thin shadow edge lying strictly beside the flat front sheet crease
    const rimShadowPoly = createSvgEl("polygon", {
      fill: "url(#curlRimGrad)",
      "clip-path": "url(#curlPageClip)"
    });
    // Layer 3: curled paper back-face with soft 3D lift shadow
    const backFaceGroup = createSvgEl("g", { filter: "url(#curlSoftDrop)" });
    const backFacePoly = createSvgEl("polygon", {
      fill: "url(#curlBackGrad)",
      stroke: "rgba(182, 146, 94, 0.55)",
      "stroke-width": "0.9",
      "stroke-linejoin": "round"
    });
    // Faint vintage bleed-through texture strokes on the back side of paper
    const textureGroup = createSvgEl("g", {
      "clip-path": "url(#curlBackClip)",
      opacity: "0.09"
    });
    for (let i = 0; i < 14; i++) {
      const y = 38 + i * ((H - 76) / 13);
      textureGroup.appendChild(createSvgEl("line", {
        x1: 28,
        y1: y,
        x2: W - 28 - (i % 3 === 0 ? 46 : i % 2 === 0 ? 22 : 0),
        y2: y,
        stroke: "#5E3A24",
        "stroke-width": "1.6",
        "stroke-linecap": "round"
      }));
    }
    backFaceGroup.appendChild(backFacePoly);
    backFaceGroup.appendChild(textureGroup);

    // Layer 4: bright warm candlelight specular line clipped to the page crease
    const creaseHighlight = createSvgEl("line", {
      stroke: "rgba(255, 249, 232, 0.78)",
      "stroke-width": "1.9",
      "stroke-linecap": "round",
      "clip-path": "url(#curlPageClip)"
    });

    svg.appendChild(castShadowPoly);
    svg.appendChild(rimShadowPoly);
    svg.appendChild(backFaceGroup);
    svg.appendChild(creaseHighlight);

    return {
      svg,
      shadowGrad,
      backGrad,
      rimGrad,
      castShadowPoly,
      rimShadowPoly,
      backFacePoly,
      backClipPoly,
      creaseHighlight
    };
  }

  function createFrontClone(pageFrame) {
    const clone = pageFrame.cloneNode(true);
    stripIds(clone);
    clone.classList.add("curl-front-clone");
    clone.classList.remove("turn-out-next", "turn-in-next", "turn-out-prev", "turn-in-prev");
    // Ensure all text lines are fully opaque on the snapshot immediately
    clone.querySelectorAll("p").forEach((p) => {
      p.style.animation = "none";
      p.style.opacity = "1";
      p.style.transform = "none";
    });
    return clone;
  }

  /**
   * Perform a real-time diagonal bottom-right corner curl turn.
   * @param {HTMLElement} bookStage   Parent container holding #page-frame
   * @param {HTMLElement} pageFrame   Live chapter frame element
   * @param {number}      direction   +1 for Next (peel from bottom-right), -1 for Back (uncurl back down)
   * @param {Function}    swapContent Synchronously updates #page-frame to the target chapter
   * @param {Function}    onComplete  Callback fired when page settles flat
   */
  window.RomanticLetter.runPageCurl = function (bookStage, pageFrame, direction, swapContent, onComplete) {
    const rect = pageFrame.getBoundingClientRect();
    const W = Math.max(100, rect.width);
    const H = Math.max(100, rect.height);
    const baseRect = [
      { x: 0, y: 0 },
      { x: W, y: 0 },
      { x: W, y: H },
      { x: 0, y: H }
    ];

    // Snapshot DOM cleanly
    let frontClone;
    if (direction > 0) {
      // Forward (Next): clone OUTGOING current page on top, swap target chapter underneath!
      frontClone = createFrontClone(pageFrame);
      swapContent();
      pageFrame.classList.add("page-instant");
    } else {
      // Backward (Back): keep current page underneath, swap target (previous) chapter, clone it onto top!
      const underSnapshot = createFrontClone(pageFrame);
      swapContent();
      pageFrame.classList.add("page-instant");
      frontClone = createFrontClone(pageFrame);
      // Temporarily show previous-outgoing page underneath while the returning page lays down over it
      underSnapshot.classList.remove("curl-front-clone");
      underSnapshot.classList.add("curl-under-snapshot");
      underSnapshot.style.position = "absolute";
      underSnapshot.style.left = `${pageFrame.offsetLeft}px`;
      underSnapshot.style.top = `${pageFrame.offsetTop}px`;
      underSnapshot.style.width = `${W}px`;
      underSnapshot.style.height = `${H}px`;
      underSnapshot.style.zIndex = "1";
      bookStage.appendChild(underSnapshot);
      pageFrame.style.visibility = "hidden";
      frontClone._underSnapshot = underSnapshot;
    }

    // Mount positioned curl stage wrapper aligned exactly over pageFrame
    const wrapper = document.createElement("div");
    wrapper.className = "curl-stage-overlay";
    wrapper.style.width = `${W}px`;
    wrapper.style.height = `${H}px`;
    wrapper.style.left = `${pageFrame.offsetLeft}px`;
    wrapper.style.top = `${pageFrame.offsetTop}px`;
    wrapper.appendChild(frontClone);

    const fx = buildOverlaySvg(W, H);
    wrapper.appendChild(fx.svg);
    bookStage.classList.add("is-curling");
    bookStage.appendChild(wrapper);

    // Natural human-hand variation per turn (always lifts from bottom-right corner)
    const variants = [
      { cx: 0.44, cy: 0.22, dur: 860 },
      { cx: 0.36, cy: 0.32, dur: 790 },
      { cx: 0.50, cy: 0.16, dur: 920 },
      { cx: 0.40, cy: 0.27, dur: 830 }
    ];
    const nextIdx = ((window.RomanticLetter._lastCurlIdx || 0) + 1 + Math.floor(Math.random() * 2)) % variants.length;
    window.RomanticLetter._lastCurlIdx = nextIdx;
    const v = variants[nextIdx];

    const pStart = { x: W, y: H };
    const pControl = { x: W * v.cx, y: H * v.cy };
    const pEnd = { x: -W * 1.24, y: H * 0.96 };

    const duration = v.dur;
    const startTs = performance.now();

    function cleanup() {
      if (frontClone._underSnapshot && frontClone._underSnapshot.parentNode) {
        frontClone._underSnapshot.parentNode.removeChild(frontClone._underSnapshot);
      }
      if (wrapper.parentNode) wrapper.parentNode.removeChild(wrapper);
      pageFrame.style.visibility = "";
      pageFrame.classList.remove("page-instant");
      bookStage.classList.remove("is-curling");
      if (typeof onComplete === "function") onComplete();
    }

    function renderFrame(rawU) {
      // rawU goes 0 -> 1 for Next, 1 -> 0 for Back
      const u = clamp01(rawU);
      const P = bezier(pStart, pControl, pEnd, u);
      const dx = pStart.x - P.x;
      const dy = pStart.y - P.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 0.8) {
        frontClone.style.clipPath = "none";
        frontClone.style.webkitClipPath = "none";
        fx.backFacePoly.setAttribute("points", "");
        fx.backClipPoly.setAttribute("points", "");
        fx.castShadowPoly.setAttribute("points", "");
        fx.rimShadowPoly.setAttribute("points", "");
        fx.creaseHighlight.setAttribute("opacity", "0");
        return;
      }

      // Midpoint on fold crease line and unit normal pointing toward original bottom-right corner
      const M = { x: (pStart.x + P.x) * 0.5, y: (pStart.y + P.y) * 0.5 };
      const N = { x: dx / dist, y: dy / dist };
      // Tangent along the crease line
      const T = { x: -N.y, y: N.x };

      // 1. Exact flat remaining polygon of the top sheet
      const flatPoly = clipHalfPlane(baseRect, M, N, true);
      const clipStr = toCssClipPolygon(flatPoly, W, H);
      frontClone.style.clipPath = clipStr;
      frontClone.style.webkitClipPath = clipStr;

      // 2. Exact peeled flap reflected across the crease line (true folded corner!)
      const peeledSrc = clipHalfPlane(baseRect, M, N, false);
      const backPoly = peeledSrc.map((pt) => reflectPoint(pt, M, N));

      if (backPoly.length >= 3) {
        const backPts = toSvgPoints(backPoly);
        fx.backFacePoly.setAttribute("points", backPts);
        fx.backClipPoly.setAttribute("points", backPts);

        // Find farthest corner depth from crease along -N for realistic cylindrical gradient span
        let maxDepth = 40;
        for (let i = 0; i < backPoly.length; i++) {
          const depth = Math.abs((backPoly[i].x - M.x) * N.x + (backPoly[i].y - M.y) * N.y);
          if (depth > maxDepth) maxDepth = depth;
        }
        const span = Math.min(maxDepth * 1.1, W * 0.9);
        fx.backGrad.setAttribute("x1", M.x.toFixed(1));
        fx.backGrad.setAttribute("y1", M.y.toFixed(1));
        fx.backGrad.setAttribute("x2", (M.x - N.x * span).toFixed(1));
        fx.backGrad.setAttribute("y2", (M.y - N.y * span).toFixed(1));

        // Cast shadow falling across the incoming page underneath along +N direction
        const lift = Math.sin(Math.PI * u);
        const shadowLen = 24 + lift * 68;
        const rimLen = 10 + lift * 22;
        const L = Math.max(W, H) * 2.2;
        const c1 = { x: M.x - T.x * L, y: M.y - T.y * L };
        const c2 = { x: M.x + T.x * L, y: M.y + T.y * L };

        const shadowQuad = [
          c1,
          c2,
          { x: c2.x + N.x * shadowLen, y: c2.y + N.y * shadowLen },
          { x: c1.x + N.x * shadowLen, y: c1.y + N.y * shadowLen }
        ];
        fx.castShadowPoly.setAttribute("points", toSvgPoints(shadowQuad));
        fx.castShadowPoly.setAttribute("opacity", (0.25 + 0.75 * lift).toFixed(2));
        fx.shadowGrad.setAttribute("x1", M.x.toFixed(1));
        fx.shadowGrad.setAttribute("y1", M.y.toFixed(1));
        fx.shadowGrad.setAttribute("x2", (M.x + N.x * shadowLen).toFixed(1));
        fx.shadowGrad.setAttribute("y2", (M.y + N.y * shadowLen).toFixed(1));

        // Subtle curved rim shadow just inside the flat page edge near crease
        const rimQuad = [
          c1,
          c2,
          { x: c2.x - N.x * rimLen, y: c2.y - N.y * rimLen },
          { x: c1.x - N.x * rimLen, y: c1.y - N.y * rimLen }
        ];
        fx.rimShadowPoly.setAttribute("points", toSvgPoints(rimQuad));
        fx.rimShadowPoly.setAttribute("opacity", (0.18 + 0.62 * lift).toFixed(2));
        fx.rimGrad.setAttribute("x1", M.x.toFixed(1));
        fx.rimGrad.setAttribute("y1", M.y.toFixed(1));
        fx.rimGrad.setAttribute("x2", (M.x - N.x * rimLen).toFixed(1));
        fx.rimGrad.setAttribute("y2", (M.y - N.y * rimLen).toFixed(1));

        // Bright candlelight highlight hugging the exact crease line
        fx.creaseHighlight.setAttribute("x1", c1.x.toFixed(1));
        fx.creaseHighlight.setAttribute("y1", c1.y.toFixed(1));
        fx.creaseHighlight.setAttribute("x2", c2.x.toFixed(1));
        fx.creaseHighlight.setAttribute("y2", c2.y.toFixed(1));
        fx.creaseHighlight.setAttribute("opacity", (0.35 + 0.6 * lift).toFixed(2));
      } else {
        fx.backFacePoly.setAttribute("points", "");
        fx.backClipPoly.setAttribute("points", "");
        fx.castShadowPoly.setAttribute("points", "");
        fx.rimShadowPoly.setAttribute("points", "");
        fx.creaseHighlight.setAttribute("opacity", "0");
      }
    }

    function tick(now) {
      const elapsed = now - startTs;
      const linearT = clamp01(elapsed / duration);
      const eased = easeHandTurn(linearT);
      const u = direction > 0 ? eased : 1 - eased;

      renderFrame(u);

      if (linearT < 1) {
        requestAnimationFrame(tick);
      } else {
        cleanup();
      }
    }

    // Draw initial frame synchronously so there is zero 1-frame flash
    renderFrame(direction > 0 ? 0.005 : 0.995);
    requestAnimationFrame(tick);
  };
})();
