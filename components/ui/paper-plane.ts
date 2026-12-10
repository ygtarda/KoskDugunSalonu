import type { BookingPayload } from "@/lib/contact-contract";

/* ── tiny vector + matrix kit ──────────────────────────────────────────── */

type V3 = number[];
type M4 = Float32Array;

function rotAbout(p: V3, a: V3, u: V3, th: number): V3 {
  const vx = p[0] - a[0],
    vy = p[1] - a[1],
    vz = p[2] - a[2];
  const c = Math.cos(th),
    s = Math.sin(th);
  const cx = u[1] * vz - u[2] * vy,
    cy = u[2] * vx - u[0] * vz,
    cz = u[0] * vy - u[1] * vx;
  const d = (u[0] * vx + u[1] * vy + u[2] * vz) * (1 - c);
  return [a[0] + vx * c + cx * s + u[0] * d, a[1] + vy * c + cy * s + u[1] * d, a[2] + vz * c + cz * s + u[2] * d];
}

function m4(): M4 {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}
function mul(a: M4, b: M4): M4 {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
  return o;
}
function tr(x: number, y: number, z: number): M4 {
  const m = m4();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}
function rx(t: number): M4 {
  const m = m4(),
    c = Math.cos(t),
    s = Math.sin(t);
  m[5] = c;
  m[6] = s;
  m[9] = -s;
  m[10] = c;
  return m;
}
function ry(t: number): M4 {
  const m = m4(),
    c = Math.cos(t),
    s = Math.sin(t);
  m[0] = c;
  m[2] = -s;
  m[8] = s;
  m[10] = c;
  return m;
}
function rz(t: number): M4 {
  const m = m4(),
    c = Math.cos(t),
    s = Math.sin(t);
  m[0] = c;
  m[1] = s;
  m[4] = -s;
  m[5] = c;
  return m;
}
function sc(k: number): M4 {
  const m = m4();
  m[0] = m[5] = m[10] = k;
  return m;
}
function persp(fov: number, asp: number, n: number, f: number): M4 {
  const m = new Float32Array(16);
  const t = 1 / Math.tan(fov / 2);
  m[0] = t / asp;
  m[5] = t;
  m[10] = (f + n) / (n - f);
  m[11] = -1;
  m[14] = (2 * f * n) / (n - f);
  return m;
}
function xf(m: M4, p: V3): V3 {
  const x = p[0],
    y = p[1],
    z = p[2];
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w];
}

/* ── the fold model ────────────────────────────────────────────────────── */

type Vert = { u: number; v: number; st: V3[] };
type Rot = { side: (p: V3) => boolean; axisA: V3; axisU: V3; th: number; lift: number; dist: (p: V3) => number };
type Stage = { rots: Rot[] };

function buildPlane(W: number, H: number) {
  const hw = W / 2,
    hh = H / 2;
  const verts = [] as Vert[];
  let tris = [] as number[][];
  const GX = 4,
    GY = 5;
  for (let j = 0; j <= GY; j++)
    for (let i = 0; i <= GX; i++) {
      const x = -hw + (W * i) / GX,
        y = -hh + (H * j) / GY;
      verts.push({ u: i / GX, v: j / GY, st: [[x, y, 0]] });
    }
  for (let j = 0; j < GY; j++)
    for (let i = 0; i < GX; i++) {
      const a = j * (GX + 1) + i,
        b = a + 1,
        c = a + GX + 2,
        d = a + GX + 1;
      tris.push([a, b, c], [a, c, d]);
    }

  let edgeCache = {} as Record<string, number>;

  /** split every triangle by a 2D line evaluated on stage `ls` positions */
  const split = (ls: number, a: number[], d: number[]) => {
    edgeCache = {};
    const sd = (i: number) => {
      const p = verts[i].st[ls];
      return d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0]);
    };
    const mid = (i: number, j: number) => {
      const key = i < j ? i + "-" + j : j + "-" + i;
      const hit = edgeCache[key];
      if (hit !== undefined) return hit;
      const si = sd(i),
        sj = sd(j);
      const t = si / (si - sj);
      const A = verts[i],
        B = verts[j];
      const st = A.st.map((p, k) => [p[0] + (B.st[k][0] - p[0]) * t, p[1] + (B.st[k][1] - p[1]) * t, p[2] + (B.st[k][2] - p[2]) * t]);
      verts.push({ u: A.u + (B.u - A.u) * t, v: A.v + (B.v - A.v) * t, st });
      edgeCache[key] = verts.length - 1;
      return verts.length - 1;
    };
    const out = [] as number[][];
    const eps = 0.01;
    for (const t of tris) {
      const s = t.map(sd);
      if (s.every((x) => x >= -eps) || s.every((x) => x <= eps)) {
        out.push(t);
        continue;
      }
      const pos = [] as number[],
        neg = [] as number[];
      for (let k = 0; k < 3; k++) {
        const i = t[k],
          j = t[(k + 1) % 3];
        const si = s[k],
          sj = s[(k + 1) % 3];
        if (si >= -eps) pos.push(i);
        if (si <= eps) neg.push(i);
        if ((si > eps && sj < -eps) || (si < -eps && sj > eps)) {
          const m = mid(i, j);
          pos.push(m);
          neg.push(m);
        }
      }
      for (const poly of [pos, neg]) for (let k = 1; k < poly.length - 1; k++) out.push([poly[0], poly[k], poly[k + 1]]);
    }
    tris = out;
  };

  const sideFn = (ls: number, a: number[], d: number[], probe: number[]) => {
    const sgn = Math.sign(d[0] * (probe[1] - a[1]) - d[1] * (probe[0] - a[0]));
    return {
      side: (p: V3) => sgn * (d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])) > 0.01,
      dist: (p: V3) => Math.abs(d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])),
      ls,
    };
  };

  const norm = (x: number, y: number) => {
    const l = Math.hypot(x, y);
    return [x / l, y / l];
  };

  const stages = [] as Stage[];
  const sideStage = [] as number[][];

  /* rotation sign so the moving side swings toward the viewer (+z) */
  const signFor = (a: V3, u: V3, probe: V3, wantUp: boolean) => {
    const r = rotAbout(probe, a, u, Math.PI / 2);
    return (r[2] > probe[2]) === wantUp ? 1 : -1;
  };

  const addStage = (defs: { ls: number; a: number[]; d: number[]; probe: number[]; th: number; lift: number; axis?: (st: number) => { A: V3; U: V3 }; up: boolean }[]) => {
    const k = stages.length; // new stage index k+1 built from st[k]
    for (const df of defs) split(df.ls, df.a, df.d);
    const rots = [] as Rot[];
    const lsList = [] as number[];
    for (const df of defs) {
      const sf = sideFn(df.ls, df.a, df.d, df.probe);
      const ax = df.axis ? df.axis(k) : { A: [df.a[0], df.a[1], 0], U: [df.d[0], df.d[1], 0] };
      const probe3: V3 = [df.probe[0], df.probe[1], 0];
      const sgn = signFor(ax.A, ax.U, df.axis ? rotAbout(probe3, [0, 0, 0], [0, 1, 0], 0) : probe3, df.up);
      rots.push({ side: sf.side, dist: sf.dist, axisA: ax.A, axisU: ax.U, th: df.th * sgn, lift: df.lift });
      lsList.push(df.ls);
    }
    stages.push({ rots });
    sideStage.push(lsList);
    for (const vt of verts) {
      const prev = vt.st[k];
      let next = prev;
      for (let r = 0; r < rots.length; r++) {
        const R = rots[r];
        const sp = vt.st[lsList[r]];
        if (R.side(sp)) {
          next = rotAbout(prev, R.axisA, R.axisU, R.th);
          if (R.lift) next = [next[0], next[1], next[2] + R.lift * Math.min(1, R.dist(sp) / 18)];
          break;
        }
      }
      vt.st[k + 1] = next;
    }
  };

  /* 1 · top corners to the centre line */
  const L1 = norm(-hw, -hw);
  const R1 = norm(hw, -hw);
  addStage([
    { ls: 0, a: [0, hh], d: L1, probe: [-hw, hh], th: Math.PI, lift: 1.4, up: true },
    { ls: 0, a: [0, hh], d: R1, probe: [hw, hh], th: Math.PI, lift: 1.4, up: true },
  ]);
  /* 2 · the new edges to the centre again */
  const b = Math.tan(Math.PI / 8);
  addStage([
    { ls: 1, a: [0, hh], d: norm(-b, -1), probe: [-hw, -hh * 0.2], th: Math.PI, lift: 3.2, up: true },
    { ls: 1, a: [0, hh], d: norm(b, -1), probe: [hw, -hh * 0.2], th: Math.PI, lift: 3.2, up: true },
  ]);
  /* 3 · fold in half: both halves rise into a V around the keel */
  const keel = (80 * Math.PI) / 180;
  addStage([
    { ls: 2, a: [0, 0], d: [0, 1], probe: [-hw, 0], th: keel, lift: 0, up: true },
    { ls: 2, a: [0, 0], d: [0, -1], probe: [hw, 0], th: keel, lift: 0, up: true },
  ]);
  /* 4 · wings back out to level */
  const dk = Math.max(14, W * 0.1);
  const s3 = stages[2];
  const hingeL = rotAbout([-dk, 0, 0], s3.rots[0].axisA, s3.rots[0].axisU, s3.rots[0].th);
  const hingeR = rotAbout([dk, 0, 0], s3.rots[1].axisA, s3.rots[1].axisU, s3.rots[1].th);
  const wingTh = keel;
  addStage([
    { ls: 2, a: [-dk, 0], d: [0, 1], probe: [-hw, 0], th: wingTh, lift: 0, axis: () => ({ A: hingeL, U: [0, 1, 0] }), up: false },
    { ls: 2, a: [dk, 0], d: [0, -1], probe: [hw, 0], th: wingTh, lift: 0, axis: () => ({ A: hingeR, U: [0, 1, 0] }), up: false },
  ]);
  /* pick the wing direction that lands level with the hinge */
  for (let r = 0; r < 2; r++) {
    const R = stages[3].rots[r];
    const tip = rotAbout(r === 0 ? [-hw, 0, 0] : [hw, 0, 0], s3.rots[r].axisA, s3.rots[r].axisU, s3.rots[r].th);
    const a1 = rotAbout(tip, R.axisA, R.axisU, R.th);
    const a2 = rotAbout(tip, R.axisA, R.axisU, -R.th);
    if (Math.abs(a2[2] - R.axisA[2]) < Math.abs(a1[2] - R.axisA[2])) {
      R.th = -R.th;
    }
  }
  /* recompute stage 4 with the chosen directions */
  for (const vt of verts) {
    const prev = vt.st[3];
    let next = prev;
    for (let r = 0; r < 2; r++) {
      const R = stages[3].rots[r];
      if (R.side(vt.st[2])) {
        next = rotAbout(prev, R.axisA, R.axisU, R.th);
        break;
      }
    }
    vt.st[4] = next;
  }

  const idx = new Uint16Array(tris.flat());
  const uv = new Float32Array(verts.length * 2);
  verts.forEach((v, i) => {
    uv[i * 2] = v.u;
    uv[i * 2 + 1] = v.v;
  });

  /** positions at stage s (0–4) with progress t into stage s+1 */
  const pose = (s: number, t: number, out: Float32Array) => {
    for (let i = 0; i < verts.length; i++) {
      const vt = verts[i];
      let p = vt.st[s];
      if (s < 4 && t > 0) {
        const st = stages[s];
        const ls = sideStage[s];
        for (let r = 0; r < st.rots.length; r++) {
          const R = st.rots[r];
          const sp = vt.st[ls[r]];
          if (R.side(sp)) {
            p = rotAbout(p, R.axisA, R.axisU, R.th * t);
            if (R.lift) p = [p[0], p[1], p[2] + R.lift * t * Math.min(1, R.dist(sp) / 18)];
            break;
          }
        }
      }
      out[i * 3] = p[0];
      out[i * 3 + 1] = p[1];
      out[i * 3 + 2] = p[2];
    }
    return out;
  };

  return { count: verts.length, idx, uv, pose, nose: [0, hh, 0] as V3 };
}

/* ── letter texture ────────────────────────────────────────────────────── */

function wrap(c: CanvasRenderingContext2D, text: string, maxW: number) {
  const out = [] as string[];
  for (const para of text.split(/\r?\n/)) {
    let line = "";
    for (const w of para.split(/\s+/)) {
      const t = line ? line + " " + w : w;
      if (c.measureText(t).width > maxW && line) {
        out.push(line);
        line = w;
      } else line = t;
    }
    out.push(line);
  }
  return out;
}

function drawLetter(W: number, H: number, dpr: number, data: BookingPayload, form: HTMLElement) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const context = canvas.getContext("2d");
  if (!context) return null;

  const pad = W * 0.085;
  const right = W - pad;
  const contentWidth = W - pad * 2;
  const rules = Math.max(21, W * 0.064);
  const stampWidth = W * 0.13;
  const surface = getComputedStyle(form);
  const title = form.querySelector("h2");
  const serif = title ? getComputedStyle(title).fontFamily : "Georgia, serif";
  const sans = surface.fontFamily;
  const ink = surface.color;
  const gold = surface.getPropertyValue("--color-champagne").trim();
  context.scale(dpr, dpr);
  context.fillStyle = surface.backgroundColor;
  context.fillRect(0, 0, W, H);

  context.strokeStyle = gold;
  context.globalAlpha = 0.24;
  context.beginPath();
  for (let y = H * 0.32; y < H - pad; y += rules) {
    context.moveTo(pad, y);
    context.lineTo(right, y);
  }
  context.stroke();
  context.globalAlpha = 1;

  context.save();
  context.translate(right - stampWidth, pad);
  context.rotate(0.06);
  context.fillStyle = surface.getPropertyValue("--color-powder").trim();
  context.fillRect(0, 0, stampWidth, stampWidth * 1.16);
  context.setLineDash([2, 2]);
  context.strokeStyle = "#775d46";
  context.strokeRect(4, 4, stampWidth - 8, stampWidth * 1.16 - 8);
  context.strokeStyle = "#2c2826";
  context.setLineDash([]);
  context.beginPath();
  context.moveTo(stampWidth * .28, stampWidth * .56);
  context.lineTo(stampWidth * .73, stampWidth * .35);
  context.lineTo(stampWidth * .58, stampWidth * .81);
  context.lineTo(stampWidth * .46, stampWidth * .63);
  context.closePath();
  context.moveTo(stampWidth * .46, stampWidth * .63);
  context.lineTo(stampWidth * .73, stampWidth * .35);
  context.stroke();
  context.restore();

  context.fillStyle = ink;
  context.font = `600 ${Math.max(9, W * 0.021)}px ${sans}`;
  context.fillText("ALICI · KÖŞK DÜĞÜN SALONU", pad, pad + 13, contentWidth - stampWidth - 12);

  context.font = `500 ${Math.max(18, W * 0.052)}px ${serif}`;
  context.fillText("Randevu ve teklif talebi", pad, H * 0.27, contentWidth);
  context.font = `500 ${Math.max(12, W * 0.03)}px ${sans}`;
  const details = [
    `${data.eventType} · ${data.guestCount} kişi`,
    data.formattedDate ?? "",
    data.timeSlot === "aksam" ? "Akşam seansı" : "Gündüz seansı",
    ...wrap(context, data.notes || "", contentWidth),
  ];
  details.slice(0, Math.floor(H * 0.48 / rules)).forEach((line, index) => {
    context.fillText(line, pad, H * 0.32 + rules * (index + 1) - 5, contentWidth);
  });
  context.font = `500 ${Math.max(13, W * 0.04)}px ${serif}`;
  context.textAlign = "right";
  context.fillText(data.fullName, right, H - pad * 0.85, contentWidth);
  return canvas;
}

/* ── the flight ────────────────────────────────────────────────────────── */

const VS = `#version 300 es
in vec3 p; in vec2 uv; uniform mat4 mv; uniform mat4 pr; out vec2 vUv; out vec3 vP;
void main(){ vUv = uv; vec4 w = mv * vec4(p,1.); vP = w.xyz; gl_Position = pr * w; }`;
const FS = `#version 300 es
precision highp float; in vec2 vUv; in vec3 vP; uniform sampler2D tx; uniform float fade; out vec4 o;
void main(){
  vec3 n = normalize(cross(dFdx(vP), dFdy(vP)));
  vec3 L = normalize(vec3(-.55,.35,.76));
  float d = abs(dot(n, L));
  float sh = .76 + .24 * d;
  vec3 back = mix(texture(tx, vec2(.01)).rgb, vec3(.68,.56,.44), .24);
  vec3 paper = gl_FrontFacing ? texture(tx, vUv).rgb : back;
  o = vec4(paper * sh + vec3(.055,.043,.027) * pow(d, 20.), fade);
}`;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

const mix = (from: number, to: number, fraction: number) => from + (to - from) * fraction;

function fly(rect: DOMRect, tex: HTMLCanvasElement, onLaunch: () => void, onDone: () => void) {
  const vw = window.innerWidth,
    vh = window.innerHeight;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const wrapEl = document.createElement("div");
  wrapEl.setAttribute("aria-hidden", "true");
  wrapEl.dataset.paperFlight = "";
  wrapEl.style.cssText = "position:fixed;inset:0;z-index:2147483000;pointer-events:none";
  const cv = document.createElement("canvas");
  cv.width = Math.round(vw * dpr);
  cv.height = Math.round(vh * dpr);
  cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  const trail = document.createElement("canvas");
  trail.width = cv.width;
  trail.height = cv.height;
  trail.style.cssText = cv.style.cssText;
  wrapEl.appendChild(trail);
  wrapEl.appendChild(cv);
  const gl = cv.getContext("webgl2", { antialias: true, premultipliedAlpha: false, alpha: true });
  const tc = trail.getContext("2d");
  if (!gl || !tc) return null;
  const sh = (t: number, s: string) => {
    const x = gl.createShader(t)!;
    gl.shaderSource(x, s);
    gl.compileShader(x);
    return x;
  };
  const pg = gl.createProgram()!;
  gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pg);
  if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }
  gl.useProgram(pg);

  const W = rect.width,
    H = rect.height;
  const P = buildPlane(W, H);
  const pos = new Float32Array(P.count * 3);
  const pb = gl.createBuffer();
  const ub = gl.createBuffer();
  const ib = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, ub);
  gl.bufferData(gl.ARRAY_BUFFER, P.uv, gl.STATIC_DRAW);
  const aUv = gl.getAttribLocation(pg, "uv");
  gl.enableVertexAttribArray(aUv);
  gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, pb);
  gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
  const aP = gl.getAttribLocation(pg, "p");
  gl.enableVertexAttribArray(aP);
  gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, P.idx, gl.STATIC_DRAW);

  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const fov = (30 * Math.PI) / 180;
  const D = vh / 2 / Math.tan(fov / 2);
  const pr = persp(fov, vw / vh, 20, D * 6);
  const view = tr(0, 0, -D);
  const uMv = gl.getUniformLocation(pg, "mv");
  const uPr = gl.getUniformLocation(pg, "pr");
  const uFade = gl.getUniformLocation(pg, "fade");
  gl.uniformMatrix4fv(uPr, false, pr);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.viewport(0, 0, cv.width, cv.height);

  const centerX = rect.left + W / 2;
  const centerY = rect.top + H / 2;
  const lift = Math.min(38, H * 0.08);
  const flightStart = [centerX - 14, centerY - lift + 8];
  const flightEnd = [vw + Math.min(95, W * 0.3), -Math.min(95, H * 0.22)];
  const travelX = flightEnd[0] - flightStart[0];
  const travelY = flightEnd[1] - flightStart[1];
  const route = [
    flightStart,
    [flightStart[0] + travelX * 0.41, flightStart[1] + travelY * 0.18],
    [flightEnd[0] - travelX * 0.2, flightEnd[1] - travelY * 0.24],
    flightEnd,
  ];
  const trailPoints: number[][] = [];
  const folds = [[0.17, 0.52], [0.55, 0.92], [0.95, 1.29], [1.32, 1.66]];
  const departure = 1.82;
  const arrival = 2.88;
  const span = (start: number, end: number, now: number) => clamp01((now - start) / (end - start));

  const routeAt = (t: number) => route[0].map((value, axis) => {
    const u = 1 - t;
    return u ** 3 * value + 3 * u * u * t * route[1][axis]
      + 3 * u * t * t * route[2][axis] + t ** 3 * route[3][axis];
  });

  const headingAt = (t: number) => {
    const point = routeAt(t);
    const nearby = routeAt(Math.min(.999, t + .002));
    return Math.atan2(point[0] - nearby[0], point[1] - nearby[1]);
  };

  let startedAt: number | undefined;
  let launched = false;
  let raf = 0;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    cv.removeEventListener("webglcontextlost", finish);
    wrapEl.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    onDone();
  };

  const frame = (now: number) => {
    startedAt ??= now;
    const seconds = (now - startedAt) / 1000;
    const activeFold = folds.findIndex(([, end]) => seconds < end);
    if (activeFold === -1) {
      P.pose(folds.length, 0, pos);
    } else {
      const [start, end] = folds[activeFold];
      P.pose(activeFold, ease(span(start, end, seconds)), pos);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, pb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);

    const aim = ease(span(0.96, 1.66, seconds));
    const windup = ease(span(1.56, departure, seconds));
    const timeInFlight = span(departure, arrival, seconds);
    const progress = timeInFlight ** 1.55;
    const [x, y] = seconds < departure
      ? [mix(centerX, flightStart[0], windup), centerY - lift * aim + 8 * windup]
      : routeAt(progress);
    const heading = mix(0, headingAt(Math.min(.995, progress)), aim);
    const pitch = mix(0, -.55, aim) + .18 * Math.sin(Math.PI * timeInFlight);
    const bank = -.17 * aim - .24 * Math.sin(Math.PI * timeInFlight);
    const scale = mix(1, .63, aim) * mix(1, .39, progress);
    const rotation = mul(rz(heading), mul(rx(pitch), ry(bank)));
    const position = tr(x - vw / 2, vh / 2 - y, 0);
    const mv = mul(view, mul(position, mul(rotation, sc(scale))));
    const opacity = span(0, .16, seconds) * (1 - span(.88, 1, progress));

    gl.uniformMatrix4fv(uMv, false, mv);
    gl.uniform1f(uFade, opacity);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, P.idx.length, gl.UNSIGNED_SHORT, 0);

    tc.clearRect(0, 0, trail.width, trail.height);
    if (seconds < departure) {
      const radius = W * mix(.43, .27, aim) * dpr;
      const shadowX = (x + 7) * dpr;
      const shadowY = (y + mix(H * .22, 38, aim)) * dpr;
      const gradient = tc.createRadialGradient(shadowX, shadowY, 0, shadowX, shadowY, radius);
      gradient.addColorStop(0, `rgba(38,27,19,${.17 * opacity * (1 - windup * .45)})`);
      gradient.addColorStop(1, "rgba(38,27,19,0)");
      tc.fillStyle = gradient;
      tc.fillRect(shadowX - radius, shadowY - radius, radius * 2, radius * 2);
    } else {
      if (!launched) {
        launched = true;
        onLaunch();
      }
      const tail = xf(mul(pr, mv), [0, -H * 0.45, 0]);
      trailPoints.push([(tail[0] * .5 + .5) * trail.width, (.5 - tail[1] * .5) * trail.height]);
      if (trailPoints.length > 1) {
        const alpha = .74 * span(0, .21, progress) * (1 - span(.7, 1, progress));
        tc.lineWidth = 1.7 * dpr;
        tc.setLineDash([2 * dpr, 7 * dpr]);
        tc.lineCap = "round";
        tc.strokeStyle = `rgba(172,131,84,${alpha})`;
        tc.beginPath();
        tc.moveTo(trailPoints[0][0], trailPoints[0][1]);
        for (const [trailX, trailY] of trailPoints.slice(1)) tc.lineTo(trailX, trailY);
        tc.stroke();
      }
    }
    if (seconds < arrival) raf = requestAnimationFrame(frame);
    else finish();
  };
  cv.addEventListener("webglcontextlost", finish, { once: true });
  document.body.appendChild(wrapEl);
  raf = requestAnimationFrame(frame);
  return finish;
}

export async function animatePaperPlane(form: HTMLElement, data: BookingPayload, signal: AbortSignal) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (signal.aborted || motion.matches || document.hidden) return;

  const bounds = form.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= window.innerHeight || bounds.width === 0) return;
  const visibleTop = Math.max(bounds.top, 24);
  const visibleBottom = Math.min(bounds.bottom, window.innerHeight - 24);
  const visibleHeight = visibleBottom - visibleTop;
  if (visibleHeight < 120) return;
  const height = Math.min(visibleHeight - 16, window.innerHeight * .68, bounds.width * 1.18);
  const width = Math.min(bounds.width * .96, height * .93);
  const left = bounds.left + (bounds.width - width) / 2;
  const top = visibleTop + (visibleHeight - height) / 2;
  const rect = new DOMRect(left, top, width, height);
  const texture = drawLetter(width, height, Math.min(2, window.devicePixelRatio || 1), data, form);

  await new Promise<void>((resolve) => {
    let fade: Animation | undefined;
    const finish = () => {
      window.clearTimeout(timeout);
      window.removeEventListener("resize", cancel);
      document.removeEventListener("visibilitychange", cancel);
      motion.removeEventListener("change", cancel);
      signal.removeEventListener("abort", cancel);
      if (fade) {
        fade.onfinish = null;
        fade.cancel();
      }
      form.style.removeProperty("visibility");
      resolve();
    };
    const cancel = () => (stopFlight ?? finish)();
    const alignReceipt = () => {
      const top = form.getBoundingClientRect().top;
      if (top < 75 || top > window.innerHeight * .6) {
        form.scrollIntoView({ block: "start", behavior: "smooth" });
      }
    };
    const stopFlight = texture && fly(rect, texture, alignReceipt, finish);
    const timeout = window.setTimeout(cancel, 3400);
    window.addEventListener("resize", cancel);
    document.addEventListener("visibilitychange", cancel);
    motion.addEventListener("change", cancel);
    signal.addEventListener("abort", cancel, { once: true });

    fade = form.animate?.(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 165, easing: "ease-out", fill: "forwards" },
    );
    if (!fade) {
      cancel();
      return;
    }
    fade.onfinish = () => {
      if (signal.aborted) return;
      form.style.visibility = "hidden";
      if (!stopFlight) finish();
    };
  });
}
