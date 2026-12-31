"use strict";

const menuBtn = document.querySelector("[data-menu]");
const mobileNav = document.getElementById("mobile-nav");
const railFill = document.querySelector("[data-rail-fill]");
const scenes = [...document.querySelectorAll("[data-scene]")];
const stops = [...document.querySelectorAll("[data-stop]")];
const navLinks = [...document.querySelectorAll(".topnav a")];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (menuBtn && mobileNav) {
  menuBtn.addEventListener("click", () => {
    const open = mobileNav.hasAttribute("hidden");
    mobileNav.toggleAttribute("hidden", !open);
    menuBtn.setAttribute("aria-expanded", String(open));
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNav.setAttribute("hidden", "");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

const setActive = (id) => {
  stops.forEach((stop) => {
    stop.classList.toggle("is-active", stop.dataset.stop === id);
  });
  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
  });
};

const onScroll = () => {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  const progress = max > 0 ? (window.scrollY / max) * 100 : 0;
  if (railFill) railFill.style.height = `${progress}%`;

  let current = scenes[0]?.dataset.scene;
  scenes.forEach((scene) => {
    const top = scene.getBoundingClientRect().top;
    if (top < window.innerHeight * 0.38) current = scene.dataset.scene;
  });
  if (current) setActive(current);
};

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const id = link.getAttribute("href").slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
    if (mobileNav) {
      mobileNav.setAttribute("hidden", "");
      menuBtn?.setAttribute("aria-expanded", "false");
    }
  });
});

const revealTargets = document.querySelectorAll(
  ".story-card, .metric, .platform-grid article, .proof-grid article, .layer, .record-grid article, .dossier-panel, .flow-node, .pipe-step, .route-map li, .route-debrief li, .cluster-board, .client-grid article, .mission-status, .mission-log li, .flight-kit, .comms-hero, .connect-grid a, .chapter-next"
);

if (!reduceMotion && "IntersectionObserver" in window) {
  revealTargets.forEach((el) => el.classList.add("reveal"));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: "0px 0px -4% 0px" }
  );
  revealTargets.forEach((el) => io.observe(el));
  window.setTimeout(() => {
    revealTargets.forEach((el) => el.classList.add("in"));
  }, 1800);
}

const counters = document.querySelectorAll("[data-count]");
const animateCount = (el) => {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  if (reduceMotion) {
    el.textContent = `${target}${suffix}`;
    return;
  }
  const start = performance.now();
  const duration = 1100;
  const tick = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = `${Math.round(target * eased)}${suffix}`;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

if ("IntersectionObserver" in window) {
  const countIo = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countIo.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  counters.forEach((el) => countIo.observe(el));
} else {
  counters.forEach((el) => {
    el.textContent = `${el.dataset.count}${el.dataset.suffix || ""}`;
  });
}

const cluster = document.querySelector("[data-cluster]");
if (cluster) {
  const readyEl = cluster.querySelector("[data-ready]");
  const replicaEl = cluster.querySelector("[data-replicas]");
  const healPod = cluster.querySelector(".pod.heal");
  const steps = [...cluster.querySelectorAll(".heal-steps li")];
  const frames = [
    { ready: "11/12", replicas: "6 pods", step: 0, heal: true },
    { ready: "11/12", replicas: "6 pods", step: 1, heal: true },
    { ready: "12/12", replicas: "6 pods", step: 2, heal: false },
    { ready: "12/12", replicas: "12 pods", step: 3, heal: false },
    { ready: "12/12", replicas: "8 pods", step: 3, heal: false },
  ];
  let frame = 0;

  const paint = () => {
    const state = frames[frame];
    if (readyEl) readyEl.textContent = state.ready;
    if (replicaEl) replicaEl.textContent = state.replicas;
    if (healPod) healPod.classList.toggle("heal", state.heal);
    steps.forEach((step, index) => step.classList.toggle("is-active", index === state.step));
  };

  paint();
  if (!reduceMotion) {
    window.setInterval(() => {
      frame = (frame + 1) % frames.length;
      paint();
    }, 2200);
  }
}

const canvas = document.getElementById("field");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const stars = [];
  const ships = [];
  const traffic = [];
  const station = { x: 0, y: 0, scale: 1, angle: -0.22, docks: [] };
  const earth = { x: 0, y: 0, r: 0 };
  let width = 0;
  let height = 0;
  let tick = 0;

  const rand = (seed) => {
    const x = Math.sin(seed * 127.1) * 43758.5453;
    return x - Math.floor(x);
  };

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * devicePixelRatio;
    canvas.height = height * devicePixelRatio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  };

  const placeScene = () => {
    const mobile = width < 760;
    earth.r = mobile ? Math.min(width * 0.62, 210) : Math.min(width * 0.38, 420);
    earth.x = width + earth.r * (mobile ? 0.16 : 0.08);
    earth.y = height * (mobile ? 0.78 : 0.72);
    station.scale = mobile ? 0.34 : Math.min(1.28, width / 1120);
    station.angle = mobile ? -0.14 : -0.2;
    station.x = width - (mobile ? 62 : 210);
    station.y = mobile ? 64 : 126;
    station.docks = [
      { x: -168, y: 46, angle: Math.PI },
      { x: -92, y: 62, angle: Math.PI * 0.92 },
      { x: -18, y: 70, angle: Math.PI * 0.86 },
    ];
  };

  const worldDock = (index) => {
    const dock = station.docks[index % station.docks.length];
    const c = Math.cos(station.angle);
    const s = Math.sin(station.angle);
    const lx = dock.x * station.scale;
    const ly = dock.y * station.scale;
    return {
      x: station.x + lx * c - ly * s,
      y: station.y + lx * s + ly * c,
      angle: dock.angle + station.angle,
    };
  };

  const resetShip = (ship, index) => {
    const dock = worldDock(index);
    ship.dock = index % station.docks.length;
    ship.phase = "approach";
    ship.t = 0;
    ship.hold = 140 + index * 36;
    ship.scale = (width < 760 ? 0.62 : 0.98) + (index % 3) * 0.12;
    ship.kind = index % 3;
    ship.startX = -90 - index * 50;
    ship.startY = (width < 760 ? 48 : 54) + index * 14;
    ship.ctrlX = width * 0.58;
    ship.ctrlY = Math.max(46, Math.min(dock.y - 28, width < 760 ? 78 : 110) + index * 6);
    ship.x = ship.startX;
    ship.y = ship.startY;
    ship.angle = 0.08;
    ship.trail = [];
  };

  const spawn = () => {
    stars.length = 0;
    ships.length = 0;
    traffic.length = 0;
    placeScene();

    const starCount = width < 760 ? 140 : 260;
    for (let i = 0; i < starCount; i += 1) {
      stars.push({
        x: rand(i + 1) * width,
        y: rand(i + 19) * height,
        r: rand(i + 41) * 1.35 + 0.18,
        a: rand(i + 73) * 0.55 + 0.12,
        s: rand(i + 97) * 0.07 + 0.012,
        tw: rand(i + 131) * Math.PI * 2,
      });
    }

    const shipCount = width < 760 ? 2 : 3;
    for (let i = 0; i < shipCount; i += 1) {
      const ship = {};
      resetShip(ship, i);
      ship.t = i * 0.2;
      ships.push(ship);
    }

    const trafficCount = width < 760 ? 2 : 4;
    for (let i = 0; i < trafficCount; i += 1) {
      traffic.push({
        x: rand(i + 200) * width,
        y: 46 + rand(i + 240) * (width < 760 ? 52 : 78),
        vx: 0.18 + rand(i + 280) * 0.28,
        scale: 0.22 + rand(i + 310) * 0.16,
        angle: -0.08 + rand(i + 340) * 0.16,
      });
    }
  };

  const bezier = (ship, t) => {
    const dock = worldDock(ship.dock);
    const u = 1 - t;
    return {
      x: u * u * ship.startX + 2 * u * t * ship.ctrlX + t * t * dock.x,
      y: u * u * ship.startY + 2 * u * t * ship.ctrlY + t * t * dock.y,
    };
  };

  const drawNebula = () => {
    const left = ctx.createRadialGradient(width * 0.08, height * 0.72, 20, width * 0.08, height * 0.72, width * 0.42);
    left.addColorStop(0, "rgba(92, 28, 36, 0.16)");
    left.addColorStop(0.45, "rgba(42, 18, 48, 0.08)");
    left.addColorStop(1, "rgba(4, 12, 22, 0)");
    ctx.fillStyle = left;
    ctx.fillRect(0, 0, width, height);

    const right = ctx.createRadialGradient(width * 0.82, height * 0.18, 10, width * 0.82, height * 0.18, width * 0.38);
    right.addColorStop(0, "rgba(36, 78, 128, 0.18)");
    right.addColorStop(1, "rgba(4, 12, 22, 0)");
    ctx.fillStyle = right;
    ctx.fillRect(0, 0, width, height);
  };

  const drawEarth = () => {
    const { x, y, r } = earth;
    const spin = reduceMotion ? 0.4 : tick * 0.00035;

    ctx.save();
    const halo = ctx.createRadialGradient(x - r * 0.18, y - r * 0.22, r * 0.72, x, y, r * 1.18);
    halo.addColorStop(0, "rgba(90, 170, 220, 0)");
    halo.addColorStop(0.78, "rgba(92, 176, 230, 0.08)");
    halo.addColorStop(0.92, "rgba(140, 210, 245, 0.28)");
    halo.addColorStop(1, "rgba(140, 210, 245, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.18, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();

    const ocean = ctx.createRadialGradient(x - r * 0.32, y - r * 0.34, r * 0.08, x, y, r);
    ocean.addColorStop(0, "#4d93c4");
    ocean.addColorStop(0.38, "#24608c");
    ocean.addColorStop(0.72, "#143c5c");
    ocean.addColorStop(1, "#081c2c");
    ctx.fillStyle = ocean;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin);
    const lands = [
      [-0.22, -0.18, 0.34, 0.2, -0.4],
      [0.08, -0.08, 0.28, 0.16, 0.3],
      [-0.08, 0.16, 0.22, 0.14, 0.2],
      [0.28, 0.12, 0.18, 0.22, -0.5],
      [-0.38, 0.08, 0.16, 0.12, 0.6],
      [0.02, -0.36, 0.2, 0.1, 0.1],
      [0.36, -0.22, 0.12, 0.18, 0.4],
    ];
    lands.forEach((land, index) => {
      ctx.fillStyle = index % 2 === 0 ? "rgba(46, 92, 62, 0.78)" : "rgba(62, 108, 70, 0.7)";
      ctx.beginPath();
      ctx.ellipse(land[0] * r, land[1] * r, land[2] * r, land[3] * r, land[4], 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "rgba(214, 232, 214, 0.18)";
    ctx.beginPath();
    ctx.ellipse(-0.04 * r, -0.42 * r, 0.28 * r, 0.08 * r, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin * 1.4);
    ctx.fillStyle = "rgba(226, 238, 246, 0.16)";
    for (let i = 0; i < 7; i += 1) {
      const a = i * 0.9;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r * 0.42, Math.sin(a * 1.3) * r * 0.28, r * 0.22, r * 0.06, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const shade = ctx.createLinearGradient(x - r, y, x + r * 0.2, y);
    shade.addColorStop(0, "rgba(4, 10, 18, 0.08)");
    shade.addColorStop(0.55, "rgba(4, 10, 18, 0.18)");
    shade.addColorStop(1, "rgba(3, 8, 16, 0.62)");
    ctx.fillStyle = shade;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);

    ctx.fillStyle = "rgba(255, 196, 110, 0.28)";
    for (let i = 0; i < 18; i += 1) {
      const px = x + r * (0.18 + rand(i + 400) * 0.55);
      const py = y + r * (-0.28 + rand(i + 430) * 0.7);
      if ((px - x) ** 2 + (py - y) ** 2 < (r * 0.92) ** 2) {
        ctx.fillRect(px, py, 1.4, 1.4);
      }
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.55, Math.PI * 1.5);
    ctx.strokeStyle = "rgba(196, 232, 250, 0.72)";
    ctx.lineWidth = Math.max(2.4, r * 0.016);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, r * 1.035, Math.PI * 0.58, Math.PI * 1.46);
    ctx.strokeStyle = "rgba(120, 190, 230, 0.22)";
    ctx.lineWidth = Math.max(6, r * 0.03);
    ctx.stroke();
  };

  const satellites = [
    { radius: 1.18, squash: 0.36, tilt: -0.38, speed: 0.012, phase: 1.83, size: 1.18 },
    { radius: 1.32, squash: 0.28, tilt: 0.48, speed: -0.009, phase: 2.42, size: 0.98 },
    { radius: 1.46, squash: 0.24, tilt: -0.12, speed: 0.007, phase: 2.25, size: 1.28 },
    { radius: 1.24, squash: 0.42, tilt: 0.22, speed: -0.006, phase: 2.79, size: 0.9 },
  ];

  const satPoint = (sat) => {
    const a = sat.phase + (reduceMotion ? 0.8 : tick * sat.speed);
    const rx = earth.r * sat.radius;
    const ry = earth.r * sat.radius * sat.squash;
    const lx = Math.cos(a) * rx;
    const ly = Math.sin(a) * ry;
    const c = Math.cos(sat.tilt);
    const s = Math.sin(sat.tilt);
    return {
      x: earth.x + lx * c - ly * s,
      y: earth.y + lx * s + ly * c,
      z: Math.sin(a),
      angle: a + sat.tilt,
    };
  };

  const drawOrbitRings = () => {
    satellites.forEach((sat) => {
      ctx.save();
      ctx.translate(earth.x, earth.y);
      ctx.rotate(sat.tilt);
      ctx.beginPath();
      ctx.ellipse(0, 0, earth.r * sat.radius, earth.r * sat.radius * sat.squash, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(146, 206, 236, 0.32)";
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    });
  };

  const drawSatellite = (sat) => {
    const point = satPoint(sat);
    const scale = (width < 760 ? 0.82 : 1.12) * sat.size;
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(point.angle);
    const glow = ctx.createRadialGradient(0, 0, 0.4, 0, 0, 16 * scale);
    glow.addColorStop(0, "rgba(186, 226, 248, 0.42)");
    glow.addColorStop(1, "rgba(186, 226, 248, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 16 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(214, 232, 244, 0.96)";
    ctx.fillRect(-3.6 * scale, -1.8 * scale, 7.2 * scale, 3.6 * scale);
    ctx.fillStyle = "rgba(92, 176, 220, 0.94)";
    ctx.fillRect(-12.4 * scale, -1.3 * scale, 7.2 * scale, 2.6 * scale);
    ctx.fillRect(5.2 * scale, -1.3 * scale, 7.2 * scale, 2.6 * scale);
    ctx.fillStyle = "rgba(255, 214, 140, 0.95)";
    ctx.fillRect(-0.8 * scale, -0.8 * scale, 1.6 * scale, 1.6 * scale);
    ctx.restore();
  };

  const drawSatellites = (behind) => {
    satellites.forEach((sat) => {
      const point = satPoint(sat);
      if (behind ? point.z < 0 : point.z >= 0) drawSatellite(sat);
    });
  };

  const roundRect = (x, y, w, h, r) => {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  };

  const drawWindows = (x, y, cols, rows, gapX, gapY, color) => {
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const flicker = reduceMotion ? 0.8 : 0.55 + 0.45 * Math.sin(tick * 0.04 + col * 1.7 + row * 2.3 + x);
        ctx.fillStyle = color.replace("ALPHA", String(0.35 + flicker * 0.5));
        ctx.fillRect(x + col * gapX, y + row * gapY, 2.1, 1.5);
      }
    }
  };

  const drawModule = (x, y, w, h, face, top) => {
    ctx.fillStyle = top;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 5, y - 5);
    ctx.lineTo(x + w + 5, y - 5);
    ctx.lineTo(x + w, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = face;
    roundRect(x, y, w, h, 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(168, 206, 228, 0.28)";
    ctx.lineWidth = 0.8;
    ctx.stroke();
  };

  const drawStation = () => {
    const s = station.scale;
    const bob = reduceMotion ? 0 : Math.sin(tick * 0.008) * 2.2;
    ctx.save();
    ctx.translate(station.x, station.y + bob);
    ctx.rotate(station.angle);
    ctx.scale(s, s);

    const glow = ctx.createRadialGradient(10, 0, 16, 10, 8, 260);
    glow.addColorStop(0, "rgba(86, 150, 196, 0.28)");
    glow.addColorStop(0.55, "rgba(40, 84, 124, 0.1)");
    glow.addColorStop(1, "rgba(19, 62, 98, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(10, 8, 260, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0a1826";
    roundRect(-208, -12, 416, 26, 5);
    ctx.fill();
    ctx.fillStyle = "#16344a";
    ctx.fillRect(-200, -12, 400, 5);

    for (let i = 0; i < 13; i += 1) {
      const mx = -196 + i * 30;
      drawModule(mx, -36, 24, 24, i % 2 === 0 ? "#1a3b52" : "#143246", "#2a5570");
      drawWindows(mx + 4, -31, 4, 3, 4.6, 6.2, "rgba(255, 186, 96, ALPHA)");
      drawModule(mx + 2, 14, 20, 18, "#102838", "#1d425a");
      drawWindows(mx + 5, 18, 3, 2, 4.4, 5.6, "rgba(120, 206, 236, ALPHA)");
      ctx.fillStyle = "rgba(255, 164, 70, 0.18)";
      ctx.fillRect(mx + 3, -10, 18, 2);
    }

    ctx.save();
    ctx.translate(-52, 4);
    ctx.rotate(reduceMotion ? 0.35 : tick * 0.0026);
    ctx.strokeStyle = "#1d425c";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.ellipse(0, 0, 62, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(176, 214, 234, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 62, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 16; i += 1) {
      const a = (Math.PI * 2 * i) / 16;
      const flicker = reduceMotion ? 0.85 : 0.55 + 0.45 * Math.sin(tick * 0.05 + i);
      ctx.fillStyle = i % 2 === 0 ? `rgba(255, 186, 96, ${flicker})` : `rgba(126, 206, 236, ${flicker})`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 62, Math.sin(a) * 22, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawModule(-18, -22, 78, 48, "#1b3d56", "#2d5a76");
    drawWindows(-10, -16, 10, 4, 6.4, 8.2, "rgba(255, 196, 110, ALPHA)");
    ctx.fillStyle = "rgba(90, 190, 230, 0.18)";
    ctx.fillRect(-8, 16, 58, 4);

    drawModule(10, -78, 42, 56, "#214864", "#356888");
    drawWindows(16, -70, 5, 5, 6.2, 8.4, "rgba(255, 186, 96, ALPHA)");
    ctx.strokeStyle = "rgba(186, 220, 238, 0.7)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(31, -78);
    ctx.lineTo(31, -98);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(31, -102, 14, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(110, 224, 194, 0.95)";
    ctx.beginPath();
    ctx.arc(31, -98, 2.1, 0, Math.PI * 2);
    ctx.fill();

    drawModule(-228, -8, 26, 40, "#122c3e", "#1e445c");
    drawModule(204, -10, 30, 22, "#163448", "#275470");
    ctx.fillStyle = "#0c2232";
    roundRect(-176, 36, 34, 16, 2);
    ctx.fill();
    ctx.fillStyle = "rgba(110, 224, 194, 0.35)";
    ctx.fillRect(-170, 41, 22, 6);

    ctx.fillStyle = "#1a425c";
    ctx.fillRect(-158, -50, 36, 10);
    ctx.fillRect(86, -50, 42, 10);
    ctx.strokeStyle = "rgba(140, 196, 226, 0.4)";
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-156 + i * 6, -50);
      ctx.lineTo(-156 + i * 6, -40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(90 + i * 6.5, -50);
      ctx.lineTo(90 + i * 6.5, -40);
      ctx.stroke();
    }

    for (let i = 0; i < 18; i += 1) {
      const lx = -188 + i * 22;
      const on = reduceMotion || Math.sin(tick * 0.09 + i * 0.7) > -0.15;
      ctx.fillStyle = on ? "rgba(255, 168, 72, 0.95)" : "rgba(255, 168, 72, 0.22)";
      ctx.beginPath();
      ctx.arc(lx, 38, 1.7, 0, Math.PI * 2);
      ctx.fill();
      if (on) {
        ctx.fillStyle = "rgba(255, 168, 72, 0.12)";
        ctx.beginPath();
        ctx.arc(lx, 38, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    station.docks.forEach((dock, index) => {
      const occupied = ships.some((ship) => ship.dock === index && ship.phase === "dock");
      ctx.strokeStyle = occupied ? "rgba(110, 224, 194, 0.95)" : "rgba(140, 200, 230, 0.6)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dock.x + 18, dock.y - 14);
      ctx.lineTo(dock.x + 4, dock.y - 2);
      ctx.lineTo(dock.x, dock.y);
      ctx.stroke();
      ctx.fillStyle = occupied ? "rgba(110, 224, 194, 1)" : "rgba(140, 200, 230, 0.8)";
      ctx.beginPath();
      ctx.arc(dock.x, dock.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = occupied ? "rgba(110, 224, 194, 0.18)" : "rgba(140, 200, 230, 0.1)";
      ctx.beginPath();
      ctx.arc(dock.x, dock.y, 11, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  };

  const drawShip = (ship, distant) => {
    const scale = ship.scale;
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);
    ctx.scale(scale, scale);

    if (!distant && ship.trail && ship.trail.length > 1) {
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ship.trail.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
      ctx.strokeStyle = ship.phase === "dock" ? "rgba(110, 224, 194, 0.18)" : "rgba(126, 196, 230, 0.22)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(ship.angle);
      ctx.scale(scale, scale);
    }

    const hull = ctx.createLinearGradient(-24, -10, 28, 10);
    hull.addColorStop(0, "#1a3144");
    hull.addColorStop(0.4, "#3d5d74");
    hull.addColorStop(0.7, "#6f8ea3");
    hull.addColorStop(1, "#2a4558");
    ctx.fillStyle = hull;
    ctx.strokeStyle = "rgba(186, 220, 238, 0.55)";
    ctx.lineWidth = 0.9;

    ctx.beginPath();
    ctx.moveTo(30, 0);
    ctx.lineTo(16, -4.5);
    ctx.lineTo(4, -7);
    ctx.lineTo(-18, -6.5);
    ctx.lineTo(-26, -3);
    ctx.lineTo(-26, 3);
    ctx.lineTo(-18, 6.5);
    ctx.lineTo(4, 7);
    ctx.lineTo(16, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(12, 28, 42, 0.55)";
    ctx.beginPath();
    ctx.moveTo(-14, -5);
    ctx.lineTo(12, -3.4);
    ctx.moveTo(-14, 5);
    ctx.lineTo(12, 3.4);
    ctx.stroke();

    ctx.fillStyle = "#0d2233";
    ctx.beginPath();
    ctx.moveTo(10, -2.6);
    ctx.lineTo(20, 0);
    ctx.lineTo(10, 2.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(120, 210, 240, 0.7)";
    ctx.fillRect(12, -1, 4, 2);

    ctx.fillStyle = "#243e52";
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(-8, -18);
    ctx.lineTo(-18, -16);
    ctx.lineTo(-14, -6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(186, 220, 238, 0.35)";
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(-8, 18);
    ctx.lineTo(-18, 16);
    ctx.lineTo(-14, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#163044";
    roundRect(-24, -11, 10, 5, 1.2);
    ctx.fill();
    roundRect(-24, 6, 10, 5, 1.2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 176, 84, 0.8)";
    ctx.fillRect(-8, -1.2, 2.2, 2.4);
    ctx.fillStyle = "rgba(110, 224, 194, 0.75)";
    ctx.fillRect(-2, -1.2, 2.2, 2.4);

    const burn = ship.phase === "dock" ? 0.28 : 0.95;
    const engine = ctx.createRadialGradient(-28, 0, 0.4, -28, 0, 14);
    engine.addColorStop(0, `rgba(210, 244, 255, ${burn})`);
    engine.addColorStop(0.35, `rgba(90, 186, 236, ${burn * 0.75})`);
    engine.addColorStop(1, "rgba(90, 186, 236, 0)");
    ctx.fillStyle = engine;
    ctx.beginPath();
    ctx.ellipse(-30, 0, 14, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 186, 96, ${burn * 0.55})`;
    ctx.beginPath();
    ctx.ellipse(-27, -8.5, 5, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-27, 8.5, 5, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const stepShip = (ship, index) => {
    if (reduceMotion) {
      const dock = worldDock(ship.dock);
      if (index === 0) {
        ship.phase = "dock";
        ship.x = dock.x - 22 * ship.scale;
        ship.y = dock.y;
        ship.angle = dock.angle;
      } else {
        const point = bezier(ship, 0.58);
        ship.x = point.x;
        ship.y = point.y;
        ship.angle = Math.atan2(dock.y - ship.y, dock.x - ship.x);
      }
      return;
    }

    if (ship.phase === "approach") {
      ship.t += 0.0036;
      const point = bezier(ship, Math.min(1, ship.t));
      const next = bezier(ship, Math.min(1, ship.t + 0.012));
      ship.angle = Math.atan2(next.y - point.y, next.x - point.x);
      ship.x = point.x;
      ship.y = point.y;
      ship.trail.push({ x: ship.x, y: ship.y });
      if (ship.trail.length > 18) ship.trail.shift();
      if (ship.t >= 1) {
        ship.phase = "dock";
        ship.hold = 150;
      }
    } else if (ship.phase === "dock") {
      const dock = worldDock(ship.dock);
      ship.x = dock.x - 22 * ship.scale;
      ship.y = dock.y;
      ship.angle = dock.angle;
      ship.hold -= 1;
      if (ship.hold <= 0) {
        ship.phase = "depart";
        ship.t = 0;
        ship.trail = [];
      }
    } else {
      ship.t += 0.006;
      ship.x += 1.6 + ship.scale;
      ship.y -= 0.42;
      ship.angle = -0.16;
      ship.trail.push({ x: ship.x, y: ship.y });
      if (ship.trail.length > 14) ship.trail.shift();
      if (ship.x > width + 60) resetShip(ship, index);
    }
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    tick += 1;

    drawNebula();

    stars.forEach((star) => {
      if (!reduceMotion) {
        star.y += star.s;
        if (star.y > height) star.y = 0;
      }
      const twinkle = reduceMotion ? star.a : star.a * (0.65 + 0.35 * Math.sin(tick * 0.03 + star.tw));
      ctx.fillStyle = `rgba(220, 234, 246, ${twinkle})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    });

    drawOrbitRings();
    drawSatellites(true);
    drawEarth();
    drawSatellites(false);

    traffic.forEach((craft) => {
      if (!reduceMotion) {
        craft.x += craft.vx;
        if (craft.x > width + 40) craft.x = -40;
      }
      drawShip(craft, true);
    });

    drawStation();
    ships.forEach((ship, index) => {
      stepShip(ship, index);
      drawShip(ship, false);
    });

    if (!reduceMotion) requestAnimationFrame(draw);
  };

  resize();
  spawn();
  draw();
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (reduceMotion) draw();
    });
  }
  window.addEventListener("resize", () => {
    resize();
    spawn();
    if (reduceMotion) draw();
  });
}
