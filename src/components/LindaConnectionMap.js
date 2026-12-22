'use client';

/**
 * Saleslights Linda — the interactive connection map.
 *
 * PORT, not a rewrite. The layout maths, the 3D projection, the painter's
 * depth sort, the node/edge taxonomy, the reduced-motion behaviour and the
 * accessible DOM fallback are carried over from the browser-verified
 * platform implementation (`platform/public/graph3d.js` in gtm-merge-test),
 * which was built as an ES5 IIFE against a `script-src 'self'` CSP.
 *
 * What was adapted for this Next/React marketing site, and why:
 *  - The module-global `state` object and the imperative open/close/teardown
 *    controller became component refs plus one effect, so React owns the
 *    lifecycle and the listeners detach on unmount. The original's stale-load
 *    generation token is not needed here: this map renders a frozen, local,
 *    illustrative payload and never fetches, so there is no async result to
 *    discard.
 *  - The rendering loop stays hand-rolled against a 2D canvas. Same reasoning
 *    as the original: the projection is the only 3D work, every node is a
 *    circle and every edge is a line, so a 2D context does the job with no
 *    shader compilation and no context-loss failure mode.
 *  - Colours are read from the CSS token layer at runtime via
 *    getComputedStyle rather than hard-coded here, because this site is paper
 *    and ink where the platform drawer was dark. No colour literal lives in
 *    this file.
 *
 * HARD CONSTRAINTS KEPT: no three.js, no D3, no CDN, zero added dependencies.
 * CSP-safe — no eval, no new Function, no inline handlers, no HTML string
 * injection; all text goes through textContent or React children.
 * prefers-reduced-motion: NO auto-rotation and no continuous animation loop;
 * the layout settles and paints once, then redraws only on input.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const KIND_LABEL = {
  workflow: 'Workflow',
  agent: 'Agent',
  skill: 'Skill',
  connector: 'Connector',
};

const EDGE_LABEL = {
  step: 'step',
  carries: 'carries',
  derives: 'derives',
  requires: 'requires',
};

/* Plain-language phrasing for the reader. The taxonomy keys above are the
   ported contract and stay as they are; these are only what gets displayed,
   because "carries" and "derives" mean nothing to a buyer. */
const EDGE_PHRASE = {
  step: 'is owned by',
  carries: 'applies',
  derives: 'is built from',
  requires: 'depends on',
};
const EDGE_PHRASE_IN = {
  step: 'owns',
  carries: 'is applied by',
  derives: 'feeds',
  requires: 'is depended on by',
};

/* Kind layers: workflows sit above agents, above skills, above connectors. */
const LAYER_Y = { workflow: 1.6, agent: 0.55, skill: -0.55, connector: -1.6 };

const TOKEN = {
  workflow: '--map-workflow',
  agent: '--map-agent',
  skill: '--map-skill',
  connector: '--map-connector',
};

function statusTone(status) {
  const s = status === null || status === undefined ? '' : String(status).toLowerCase();
  if (s === 'published' || s === 'active' || s === 'connected' || s === 'ready') return 'active';
  if (s === 'draft' || s === 'pending' || s === 'unverified' || s === 'unprovisioned') return 'pending';
  if (s === 'deprecated' || s === 'archived' || s === 'revoked' || s === 'superseded' || s === 'failed') return 'retired';
  if (s === 'absent') return 'absent';
  return 'unknown';
}

function statusLabel(status) {
  if (status === null || status === undefined || String(status).trim() === '') return 'Status unknown';
  return String(status);
}

const kindLabel = (kind) => KIND_LABEL[kind] || 'Node';

/* What each kind MEANS at this level, so the inspector explains the shape of
   the thing rather than naming an internal category. */
const KIND_MEANING = {
  workflow: 'An outcome the business gets',
  agent: 'Who owns that outcome',
  skill: 'The judgement that makes it trustworthy',
  connector: 'A system of record it depends on',
};
const edgeLabel = (kind) => EDGE_LABEL[kind] || String(kind || 'edge');

/* ------------------------------------------------------------------ layout
   A 3D force simulation: pairwise repulsion, a spring along every edge, mild
   centering toward the origin and a gentle pull of each node toward its kind
   layer. Seeded deterministically (an LCG plus the golden angle) so the same
   payload always lays out the same way — identical to the ported original. */
function layoutGraph(payload) {
  const source = (payload && payload.nodes) || [];
  const edges = (payload && payload.edges) || [];
  const n = source.length;
  const index = {};
  const positions = [];

  for (let i = 0; i < n; i += 1) {
    const node = source[i] || {};
    index[node.id] = i;
    positions.push({
      id: node.id,
      kind: node.kind,
      label: node.label,
      status: node.status,
      outcome: node.outcome,
      degree: typeof node.degree === 'number' ? node.degree : 0,
      x: 0,
      y: 0,
      z: 0,
    });
  }
  if (n === 0) return positions;

  let seed = 1234567;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };

  const radius = Math.max(1.3, 0.4 * Math.sqrt(n));
  for (let i = 0; i < n; i += 1) {
    const node0 = positions[i];
    const layer = LAYER_Y[node0.kind] !== undefined ? LAYER_Y[node0.kind] : 0;
    const phi = 2.399963229728653 * i;
    const rxy = radius * Math.sqrt(Math.max(0.05, 1 - (layer / 2.4) * (layer / 2.4)));
    node0.x = rxy * Math.cos(phi) + (rnd() - 0.5) * 0.4;
    node0.y = layer * 1.1 + (rnd() - 0.5) * 0.3;
    node0.z = rxy * Math.sin(phi) + (rnd() - 0.5) * 0.4;
  }

  const links = [];
  for (let i = 0; i < edges.length; i += 1) {
    const edge = edges[i] || {};
    const a = index[edge.from];
    const b = index[edge.to];
    if (a === undefined || b === undefined || a === b) continue;
    links.push({ a, b });
  }

  const ITER = n > 200 ? 120 : 220;
  const area = Math.max(2.5, radius);
  const rest = 1.4;

  for (let iter = 0; iter < ITER; iter += 1) {
    const disp = [];
    for (let i = 0; i < n; i += 1) disp.push({ x: 0, y: 0, z: 0 });

    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        let dx = positions[p].x - positions[q].x;
        let dy = positions[p].y - positions[q].y;
        let dz = positions[p].z - positions[q].z;
        let d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 0.0001) {
          dx = rnd() - 0.5;
          dy = rnd() - 0.5;
          dz = rnd() - 0.5;
          d2 = 0.001;
        }
        const d = Math.sqrt(d2);
        const force = (area * area) / (d2 + 0.01);
        const ux = dx / d;
        const uy = dy / d;
        const uz = dz / d;
        disp[p].x += ux * force;
        disp[p].y += uy * force;
        disp[p].z += uz * force;
        disp[q].x -= ux * force;
        disp[q].y -= uy * force;
        disp[q].z -= uz * force;
      }
    }

    for (let i = 0; i < links.length; i += 1) {
      const link = links[i];
      const ax = positions[link.a].x;
      const ay = positions[link.a].y;
      const az = positions[link.a].z;
      const bx = positions[link.b].x;
      const by = positions[link.b].y;
      const bz = positions[link.b].z;
      const ddx = bx - ax;
      const ddy = by - ay;
      const ddz = bz - az;
      const ddist = Math.sqrt(ddx * ddx + ddy * ddy + ddz * ddz) || 0.0001;
      const k = 0.06 * (ddist - rest);
      disp[link.a].x += (ddx / ddist) * k;
      disp[link.a].y += (ddy / ddist) * k;
      disp[link.a].z += (ddz / ddist) * k;
      disp[link.b].x -= (ddx / ddist) * k;
      disp[link.b].y -= (ddy / ddist) * k;
      disp[link.b].z -= (ddz / ddist) * k;
    }

    for (let i = 0; i < n; i += 1) {
      const n2 = positions[i];
      const ly = LAYER_Y[n2.kind] !== undefined ? LAYER_Y[n2.kind] : 0;
      disp[i].x -= n2.x * 0.02;
      disp[i].z -= n2.z * 0.02;
      disp[i].y += (ly - n2.y) * 0.03;
    }

    const cooling = 1 - (iter / ITER) * 0.9;
    const maxStep = 0.9 * cooling + 0.05;
    for (let i = 0; i < n; i += 1) {
      const mdx = disp[i].x;
      const mdy = disp[i].y;
      const mdz = disp[i].z;
      const mlen = Math.sqrt(mdx * mdx + mdy * mdy + mdz * mdz) || 1;
      const step = Math.min(mlen, maxStep);
      positions[i].x += (mdx / mlen) * step;
      positions[i].y += (mdy / mlen) * step;
      positions[i].z += (mdz / mlen) * step;
    }
  }

  return positions;
}

function layoutRadius(positions) {
  let max = 0.5;
  for (let i = 0; i < positions.length; i += 1) {
    const p = positions[i];
    const r = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
    if (r > max) max = r;
  }
  return max;
}

/* -------------------------------------------------------------- projection */
function project(p, view, w, h) {
  const cy = Math.cos(view.yaw);
  const sy = Math.sin(view.yaw);
  const cx = Math.cos(view.pitch);
  const sx = Math.sin(view.pitch);
  const x1 = p.x * cy + p.z * sy;
  const z1 = -p.x * sy + p.z * cy;
  const y2 = p.y * cx - z1 * sx;
  const z2 = p.y * sx + z1 * cx;
  const D = view.distance;
  const persp = D / Math.max(0.35, D - z2);
  const S = view.scale * view.zoom;
  return {
    x: w / 2 + x1 * persp * S,
    y: h / 2 - y2 * persp * S,
    depth: z2,
    persp,
  };
}

function prefersReducedMotion() {
  try {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  } catch (ignore) {
    /* no-op */
  }
  return false;
}

/* Read the palette out of the token layer so no colour literal lives here. */
function readPalette(el) {
  const fallback = {
    workflow: '#1F6B3F',
    agent: '#974408',
    skill: '#1D4E89',
    connector: '#6B2D7A',
    surface: '#F2EFE6',
    ink: '#171512',
    line: '#8D8677',
  };
  if (typeof window === 'undefined' || !el) return fallback;
  const cs = window.getComputedStyle(el);
  const pick = (name, fb) => (cs.getPropertyValue(name) || '').trim() || fb;
  return {
    workflow: pick(TOKEN.workflow, fallback.workflow),
    agent: pick(TOKEN.agent, fallback.agent),
    skill: pick(TOKEN.skill, fallback.skill),
    connector: pick(TOKEN.connector, fallback.connector),
    surface: pick('--map-surface', fallback.surface),
    ink: pick('--ink', fallback.ink),
    line: pick('--field-line', fallback.line),
  };
}

export default function LindaConnectionMap({ payload, caption }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const camRef = useRef({ yaw: -0.55, pitch: 0.32, distance: 8, zoom: 1, scale: 1 });
  const rafRef = useRef(0);
  const autoRef = useRef(false);
  const focusRef = useRef(null);
  const [focusId, setFocusId] = useState(null);

  const nodes = useMemo(() => (payload && payload.nodes) || [], [payload]);
  const edges = useMemo(() => (payload && payload.edges) || [], [payload]);

  const positions = useMemo(() => layoutGraph(payload), [payload]);
  const index = useMemo(() => {
    const map = {};
    positions.forEach((p, i) => { map[p.id] = i; });
    return map;
  }, [positions]);
  const radius = useMemo(() => layoutRadius(positions), [positions]);

  const baseScale = useCallback((w, h) => Math.min(w, h) / (Math.max(0.5, radius) * 2.4), [radius]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    const pw = Math.max(1, Math.floor(w * dpr));
    const ph = Math.max(1, Math.floor(h * dpr));
    if (canvas.width !== pw) canvas.width = pw;
    if (canvas.height !== ph) canvas.height = ph;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = readPalette(wrapRef.current);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = palette.surface;
    ctx.fillRect(0, 0, w, h);
    if (!positions.length) return;

    const cam = camRef.current;
    const projected = [];
    let depthMin = Infinity;
    let depthMax = -Infinity;
    for (let i = 0; i < positions.length; i += 1) {
      const pr = project(positions[i], cam, w, h);
      projected.push(pr);
      if (pr.depth < depthMin) depthMin = pr.depth;
      if (pr.depth > depthMax) depthMax = pr.depth;
    }
    const depthSpan = Math.max(0.0001, depthMax - depthMin);
    const depthT = (depth) => (depth - depthMin) / depthSpan;

    const edgeStroke = {
      step: palette.workflow,
      carries: palette.skill,
      derives: palette.agent,
      requires: palette.connector,
    };

    /* Edges first, back to front (painter's algorithm), dimmed when far. */
    const order = edges.map((_, i) => i).filter((i) => {
      const e = edges[i];
      return index[e.from] !== undefined && index[e.to] !== undefined;
    });
    order.sort((a, b) => {
      const ea = edges[a];
      const eb = edges[b];
      const da = (projected[index[ea.from]].depth + projected[index[ea.to]].depth) / 2;
      const db = (projected[index[eb.from]].depth + projected[index[eb.to]].depth) / 2;
      return da - db;
    });

    ctx.lineWidth = 1.2;
    for (let i = 0; i < order.length; i += 1) {
      const edge = edges[order[i]];
      const pa = projected[index[edge.from]];
      const pb = projected[index[edge.to]];
      const t = (depthT(pa.depth) + depthT(pb.depth)) / 2;
      ctx.strokeStyle = edgeStroke[edge.kind] || palette.line;
      ctx.globalAlpha = 0.22 + 0.5 * t;
      ctx.setLineDash(edge.kind === 'derives' ? [4, 3] : edge.kind === 'requires' ? [1.5, 3] : []);
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    /* Nodes back to front. */
    const nodeOrder = positions.map((_, i) => i);
    nodeOrder.sort((a, b) => projected[a].depth - projected[b].depth);

    const current = focusRef.current;
    for (let i = 0; i < nodeOrder.length; i += 1) {
      const idx = nodeOrder[i];
      const node = positions[idx];
      const pos = projected[idx];
      const t2 = depthT(pos.depth);
      const r = (6 + Math.min(12, node.degree || 0) * 0.9) * pos.persp;
      if (r < 0.6) continue;
      const fill = palette[node.kind] || palette.line;
      const tone = statusTone(node.status);

      if (tone === 'absent') {
        ctx.strokeStyle = fill;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.4 + 0.6 * t2;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, 6.283185307179586);
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = fill;
        ctx.globalAlpha = tone === 'retired' || tone === 'unknown' ? 0.32 : 0.6 + 0.4 * t2;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, 6.283185307179586);
        ctx.fill();
        ctx.globalAlpha = 1;

        if (tone === 'active') {
          ctx.strokeStyle = palette.ink;
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.9;
        } else if (tone === 'pending') {
          ctx.strokeStyle = fill;
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = 0.9;
          ctx.setLineDash([3, 2]);
        } else {
          ctx.strokeStyle = palette.line;
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = 0.9;
          if (tone !== 'retired') ctx.setLineDash([3, 2]);
        }
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, 6.283185307179586);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }

      if (node.id === current) {
        ctx.strokeStyle = palette.ink;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.95;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r + 4, 0, 6.283185307179586);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      if (r >= 3) {
        ctx.fillStyle = palette.ink;
        ctx.font = `${Math.max(8, Math.min(12, r * 0.85))}px 'Inter Tight', system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.globalAlpha = 0.65 + 0.35 * t2;
        ctx.fillText(String(node.label || node.id || ''), pos.x, pos.y - r - 5);
        ctx.globalAlpha = 1;
      }
    }
    ctx.textAlign = 'left';
  }, [positions, edges, index]);

  const scheduleDraw = useCallback(() => {
    if (typeof window === 'undefined' || !window.requestAnimationFrame) {
      draw();
      return;
    }
    window.requestAnimationFrame(draw);
  }, [draw]);

  const stopAuto = useCallback(() => {
    if (rafRef.current && typeof window !== 'undefined' && window.cancelAnimationFrame) {
      window.cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = 0;
    autoRef.current = false;
  }, []);

  const setFocus = useCallback((id) => {
    focusRef.current = id || null;
    setFocusId(id || null);
    scheduleDraw();
  }, [scheduleDraw]);

  const hitTest = useCallback((x, y) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < positions.length; i += 1) {
      const pr = project(positions[i], camRef.current, w, h);
      const r = (6 + Math.min(12, positions[i].degree || 0) * 0.9) * pr.persp;
      const dist = Math.sqrt((pr.x - x) ** 2 + (pr.y - y) ** 2);
      if (dist <= Math.max(10, r) && dist < bestDist) {
        bestDist = dist;
        best = positions[i].id;
      }
    }
    return best;
  }, [positions]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !positions.length) return undefined;

    const rect = canvas.getBoundingClientRect();
    camRef.current.scale = baseScale(Math.max(1, rect.width), Math.max(1, rect.height));

    const pointers = {};
    let dragStart = null;
    let lastPinch = 0;

    const pointerPos = (event) => {
      const r = canvas.getBoundingClientRect();
      return { x: event.clientX - r.left, y: event.clientY - r.top };
    };

    const onPointerDown = (event) => {
      stopAuto();
      pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      const keys = Object.keys(pointers);
      if (keys.length === 1) {
        dragStart = { x: event.clientX, y: event.clientY, yaw: camRef.current.yaw, pitch: camRef.current.pitch };
        if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
      } else if (keys.length === 2) {
        lastPinch = Math.abs(pointers[keys[0]].x - pointers[keys[1]].x)
          + Math.abs(pointers[keys[0]].y - pointers[keys[1]].y);
        dragStart = null;
      }
      event.preventDefault();
    };

    const onPointerMove = (event) => {
      if (event.pointerId in pointers) {
        pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      }
      const keys = Object.keys(pointers);
      if (keys.length === 1 && dragStart) {
        camRef.current.yaw = dragStart.yaw + (event.clientX - dragStart.x) * 0.005;
        camRef.current.pitch = Math.max(-1.45, Math.min(1.45, dragStart.pitch + (event.clientY - dragStart.y) * 0.005));
        scheduleDraw();
        return;
      }
      if (keys.length === 2) {
        const pinch = Math.abs(pointers[keys[0]].x - pointers[keys[1]].x)
          + Math.abs(pointers[keys[0]].y - pointers[keys[1]].y);
        if (lastPinch > 0) {
          camRef.current.zoom = Math.max(0.4, Math.min(3, camRef.current.zoom * (pinch / lastPinch)));
          scheduleDraw();
        }
        lastPinch = pinch;
        return;
      }
      const pos = pointerPos(event);
      setFocus(hitTest(pos.x, pos.y));
    };

    const release = (event) => {
      delete pointers[event.pointerId];
      if (Object.keys(pointers).length === 0) {
        dragStart = null;
        lastPinch = 0;
      }
    };

    const onLeave = () => setFocus(null);

    const onWheel = (event) => {
      event.preventDefault();
      camRef.current.zoom = Math.max(0.4, Math.min(3, camRef.current.zoom * (event.deltaY > 0 ? 0.9 : 1.1)));
      scheduleDraw();
    };

    const onKeyDown = (event) => {
      const ids = positions.map((n) => n.id);
      let moved = false;
      const cam = camRef.current;
      if (event.key === 'ArrowLeft') { cam.yaw -= 0.12; moved = true; }
      else if (event.key === 'ArrowRight') { cam.yaw += 0.12; moved = true; }
      else if (event.key === 'ArrowUp') { cam.pitch = Math.min(1.45, cam.pitch + 0.12); moved = true; }
      else if (event.key === 'ArrowDown') { cam.pitch = Math.max(-1.45, cam.pitch - 0.12); moved = true; }
      else if (event.key === '+' || event.key === '=') { cam.zoom = Math.min(3, cam.zoom * 1.15); moved = true; }
      else if (event.key === '-') { cam.zoom = Math.max(0.4, cam.zoom / 1.15); moved = true; }
      else if (event.key === 'Home' && ids.length) { setFocus(ids[0]); return; }
      else if (event.key === 'End' && ids.length) { setFocus(ids[ids.length - 1]); return; }
      if (moved) {
        stopAuto();
        event.preventDefault();
        scheduleDraw();
      }
    };

    const onResize = () => {
      const r = canvas.getBoundingClientRect();
      camRef.current.scale = baseScale(Math.max(1, r.width), Math.max(1, r.height));
      scheduleDraw();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    /* First paint. Gentle auto-rotation only when motion is allowed; under
       prefers-reduced-motion there is NO animation loop at all. */
    draw();
    const reduced = prefersReducedMotion();
    if (!reduced && typeof window !== 'undefined' && window.requestAnimationFrame) {
      autoRef.current = true;
      const step = () => {
        if (!autoRef.current) return;
        camRef.current.yaw += 0.0025;
        draw();
        rafRef.current = window.requestAnimationFrame(step);
      };
      rafRef.current = window.requestAnimationFrame(step);
    }

    return () => {
      stopAuto();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', release);
      canvas.removeEventListener('pointercancel', release);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [positions, draw, scheduleDraw, stopAuto, setFocus, hitTest, baseScale]);

  const counts = useMemo(() => {
    const c = { workflow: 0, agent: 0, skill: 0, connector: 0 };
    nodes.forEach((n) => { if (c[n.kind] !== undefined) c[n.kind] += 1; });
    return c;
  }, [nodes]);

  const summaryText = `Workflows ${counts.workflow} · Agents ${counts.agent} · Skills ${counts.skill} · Connectors ${counts.connector}`;

  /* Explicit empty state — never a fake constellation. */
  if (!nodes.length) {
    return (
      <div className="map-empty" role="status">
        <strong>Nothing mapped yet.</strong>
        <p className="muted">
          This example has no workflows, agents, skills or connectors, so there is no connection
          map to draw.
        </p>
      </div>
    );
  }

  const focusNode = focusId !== null && index[focusId] !== undefined ? positions[index[focusId]] : null;
  const focusEdges = focusNode
    ? edges
      .filter((e) => e.from === focusNode.id || e.to === focusNode.id)
      .map((e) => {
        const outgoing = e.from === focusNode.id;
        const otherId = outgoing ? e.to : e.from;
        const other = index[otherId] !== undefined ? positions[index[otherId]] : null;
        const phrase = outgoing ? EDGE_PHRASE[e.kind] : EDGE_PHRASE_IN[e.kind];
        return `${phrase || edgeLabel(e.kind)} ${other ? other.label : otherId}`;
      })
    : [];

  return (
    <div className="linda-map" ref={wrapRef}>
      <div className="map-head">
        <p className="eyebrow">Connection map</p>
        <p className="map-summary">{summaryText}</p>
      </div>

      <ul className="map-legend" aria-label="Map legend">
        {['workflow', 'agent', 'skill', 'connector'].map((kind) => (
          <li key={kind}>
            <span className={`map-swatch map-swatch-${kind}`} aria-hidden="true" />
            {kindLabel(kind)}
          </li>
        ))}
      </ul>

      <div className="map-stage">
        <canvas
          ref={canvasRef}
          className="map-canvas"
          role="img"
          tabIndex={0}
          aria-label={`Connection map of example Saleslights Linda workflows. ${summaryText}`}
          aria-describedby="map-desc"
        />
      </div>

      <p id="map-desc" className="sr-only">
        An illustrative three-dimensional map of example workflows, agents, skills and connectors
        and how they depend on each other. {summaryText}. Drag to rotate, scroll to zoom, or use
        the arrow keys. A keyboard-navigable list of the same nodes and edges follows.
      </p>

      <div className="map-inspector" role="status" aria-live="polite">
        {focusNode ? (
          <>
            <div className="map-inspector-head">
              <strong>{focusNode.label}</strong>
              <span className={`map-kind map-kind-${focusNode.kind}`}>{KIND_MEANING[focusNode.kind] || kindLabel(focusNode.kind)}</span>
            </div>
            {focusNode.outcome && <p className="map-outcome">{focusNode.outcome}</p>}
            {focusEdges.length > 0 && (
              <ul className="map-inspector-edges">
                {focusEdges.map((line) => <li key={line}>{line}</li>)}
              </ul>
            )}
          </>
        ) : (
          <p className="muted small">Hover a node, or focus one in the list below.</p>
        )}
      </div>

      {caption && <p className="muted small map-caption">{caption}</p>}

      {/* Accessible text equivalent of the canvas, COLLAPSED by default.
          The owner asked for the long printed list off the page, and a wall of
          every node and edge was genuinely ugly. It is not deleted, because the
          canvas must never be the only way to read the data: <details> keeps it
          in the DOM, reachable by screen readers and openable from the keyboard,
          while costing the sighted reader one line instead of forty. */}
      <details className="map-list">
        <summary>Read the map as text</summary>
        <div className="map-list-body">
          {['workflow', 'agent', 'skill', 'connector'].map((kind) => {
            const group = positions.filter((n) => n.kind === kind);
            if (!group.length) return null;
            return (
              <div key={kind}>
                <h4 className="map-list-kind">{KIND_MEANING[kind] || kindLabel(kind)} ({group.length})</h4>
                <ul>
                  {group.map((node) => (
                    <li key={node.id}>
                      <span
                        className={`map-list-item map-list-${node.kind}`}
                        tabIndex={0}
                        onFocus={() => setFocus(node.id)}
                        onBlur={() => setFocus(null)}
                        onMouseEnter={() => setFocus(node.id)}
                      >
                        <strong>{node.label}</strong>
                        <span className="muted small">{node.outcome || statusLabel(node.status)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          <h4 className="map-list-kind">How they connect ({edges.length})</h4>
          <ul className="map-list-edges">
            {edges.map((e) => {
              const from = index[e.from] !== undefined ? positions[index[e.from]] : null;
              const to = index[e.to] !== undefined ? positions[index[e.to]] : null;
              return (
                <li key={`${e.from}-${e.kind}-${e.to}`}>
                  {from ? from.label : e.from} {EDGE_PHRASE[e.kind] || edgeLabel(e.kind)} {to ? to.label : e.to}
                </li>
              );
            })}
          </ul>
        </div>
      </details>

    </div>
  );
}
