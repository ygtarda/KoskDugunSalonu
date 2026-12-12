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
  const GX = 6,
    GY = 7;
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
      const sgn = signFor(ax.A, ax.U, probe3, df.up);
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
  const paperLayer = Math.max(.9, W * .0045);
  addStage([
    { ls: 0, a: [0, hh], d: L1, probe: [-hw, hh], th: Math.PI, lift: paperLayer, up: true },
    { ls: 0, a: [0, hh], d: R1, probe: [hw, hh], th: Math.PI, lift: paperLayer, up: true },
  ]);
  /* 2 · turn the stacked layers around a crease above the original sheet */
  const b = Math.tan(Math.PI / 8);
  const secondLeft = norm(-b, -1);
  const secondRight = norm(b, -1);
  addStage([
    { ls: 1, a: [0, hh], d: secondLeft, probe: [-hw, -hh * 0.2], th: Math.PI, lift: paperLayer * 2.35, up: true,
      axis: () => ({ A: [0, hh, paperLayer / 2], U: [...secondLeft, 0] }) },
    { ls: 1, a: [0, hh], d: secondRight, probe: [hw, -hh * 0.2], th: Math.PI, lift: paperLayer * 2.35, up: true,
      axis: () => ({ A: [0, hh, paperLayer / 2], U: [...secondRight, 0] }) },
  ]);
  // Split the folded sheet into the center crease, two keel panels, and two wings.
  const wingHinge = Math.max(14, W * .1);
  const crease = [0, 1];
  split(2, [0, 0], crease);
  split(2, [-wingHinge, 0], crease);
  split(2, [wingHinge, 0], crease);

  const closingAngle = 85 * Math.PI / 180;
  const flyingAngle = Math.PI / 30;
  const creaseRadius = paperLayer * 4;
  // A corner folded on top of a previous flap reverses its layer order.
  // Vertices on either side of that crease must keep their own layer heights.
  const stackTop = paperLayer * 3;
  const layerVertices: { vertex: Vert; height: number }[] = [];
  const layerIndices = new Map<string, number>();
  const idx = new Uint16Array(tris.flatMap(triangle => {
    const center = (stage: number) => [0, 1, 2].map(axis =>
      triangle.reduce((total, index) => total + verts[index].st[stage][axis], 0) / 3,
    );
    const firstCenter = center(0);
    const secondCenter = center(1);
    const firstFlap = stages[0].rots.some(rotation => rotation.side(firstCenter));
    const secondFlap = stages[1].rots.some(rotation => rotation.side(secondCenter));
    const layer = secondFlap ? (firstFlap ? 2 : 3) : (firstFlap ? 1 : 0);

    return triangle.map(index => {
      const key = `${index}:${layer}`;
      const existing = layerIndices.get(key);
      if (existing !== undefined) return existing;
      const next = layerVertices.length;
      layerVertices.push({ vertex: verts[index], height: layer * paperLayer });
      layerIndices.set(key, next);
      return next;
    });
  }));

  const wings = layerVertices.map(({ vertex, height }) => {
    const [x, y] = vertex.st[2];
    const distance = Math.abs(x);
    return {
      y,
      side: Math.sign(x),
      keel: Math.min(distance, wingHinge),
      wing: Math.max(0, distance - wingHinge),
      gap: stackTop - height,
      centerBlend: smoothStep(clamp01(distance / creaseRadius)),
      wingBlend: smoothStep(span(wingHinge - creaseRadius, wingHinge + creaseRadius, distance)),
    };
  });

  /** Both the wing hinge and the stack's thickness follow the outer face of the fold. */
  function poseWingStack(keelAngle: number, wingAngle: number, out: Float32Array) {
    const keelCos = Math.cos(keelAngle);
    const keelSin = Math.sin(keelAngle);
    const wingCos = Math.cos(wingAngle);
    const wingSin = Math.sin(wingAngle);
    for (let i = 0; i < wings.length; i++) {
      const { y, side, keel, wing, gap, centerBlend, wingBlend } = wings[i];
      const normal = mix(keelAngle, wingAngle, wingBlend) * centerBlend;
      // With the hinge above the stack, thickness projects away from the centerline.
      out[i * 3] = side * (keel * keelCos + wing * wingCos + gap * Math.sin(normal));
      out[i * 3 + 1] = y;
      out[i * 3 + 2] = keel * keelSin + wing * wingSin + stackTop - gap * Math.cos(normal);
    }
    return out;
  }

  const uv = new Float32Array(layerVertices.length * 2);
  layerVertices.forEach(({ vertex }, i) => uv.set([vertex.u, vertex.v], i * 2));

  /** positions at stage s (0–4) with progress t into stage s+1 */
  const pose = (s: number, t: number, out: Float32Array) => {
    if (s === 2) {
      const angle = closingAngle * smoothStep(t);
      return poseWingStack(angle, angle, out);
    }
    if (s >= 3) {
      const wingAngle = mix(closingAngle, flyingAngle, s === 3 ? smoothStep(t) : 1);
      return poseWingStack(closingAngle, wingAngle, out);
    }

    const stagger = .13;
    const settleStack = s === 1 ? smoothStep(span(.8, 1, t)) : 0;
    const folds = [
      smoothStep(clamp01(t / (1 - stagger))),
      smoothStep(clamp01((t - stagger) / (1 - stagger))),
    ];
    for (let i = 0; i < layerVertices.length; i++) {
      const { vertex, height } = layerVertices[i];
      let p = vertex.st[s];
      if (t > 0) {
        const st = stages[s];
        const ls = sideStage[s];
        for (let r = 0; r < st.rots.length; r++) {
          const R = st.rots[r];
          const sp = vertex.st[ls[r]];
          if (R.side(sp)) {
            const progress = folds[r];
            const distance = R.dist(sp);
            // The free edge bows during the turn. The crease itself stays fixed.
            const bend = Math.sin(Math.PI * progress) * Math.min(1, distance / (W * .34));
            const angle = R.th * progress + Math.sign(R.th) * .028 * bend;
            p = rotAbout(p, R.axisA, R.axisU, angle);
            if (R.lift) p = [p[0], p[1], p[2] + R.lift * progress * Math.min(1, distance / 18)];
            break;
          }
        }
      }
      out[i * 3] = p[0];
      out[i * 3 + 1] = p[1];
      // Transition from the corner fold into the layered wing stack.
      out[i * 3 + 2] = mix(p[2], height, settleStack);
    }
    return out;
  };

  return { count: layerVertices.length, idx, uv, pose };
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
  context.fillStyle = surface.getPropertyValue("--letter-stamp-bg").trim();
  context.fillRect(0, 0, stampWidth, stampWidth * 1.16);
  context.setLineDash([2, 2]);
  context.strokeStyle = surface.getPropertyValue("--letter-stamp-edge").trim() || "#775d46";
  context.strokeRect(4, 4, stampWidth - 8, stampWidth * 1.16 - 8);
  context.strokeStyle = surface.getPropertyValue("--letter-stamp-ink").trim();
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
  vec3 L = normalize(vec3(-.48,.43,.76));
  float d = abs(dot(n, L));
  float sh = .8 + .19 * d;
  vec3 stock = texture(tx, vec2(.002)).rgb;
  vec3 face = mix(stock, texture(tx, vUv).rgb, .82);
  vec3 paper = gl_FrontFacing ? face : stock * vec3(.97,.96,.94);
  // Break precision ties between individual sheets at a nearly coincident crease.
  gl_FragDepth = gl_FragCoord.z + .00002 * dot(vUv, vec2(.71,.29));
  o = vec4(paper * sh, fade);
}`;

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const smoothStep = (t: number) => t * t * (3 - 2 * t);
const mix = (from: number, to: number, fraction: number) => from + (to - from) * fraction;
const span = (start: number, end: number, now: number) => clamp01((now - start) / (end - start));

const foldTiming = [[.23, .91], [.97, 1.69], [1.76, 2.38], [2.43, 3.06]];
const departure = 3.4;
const arrival = 5.12;

function getFlightViewport() {
  const viewport = window.visualViewport;
  const width = viewport?.width ?? window.innerWidth;
  const height = viewport?.height ?? window.innerHeight;
  return {
    width,
    height,
    left: viewport?.offsetLeft ?? 0,
    top: viewport?.offsetTop ?? 0,
    dpr: Math.min(2, window.devicePixelRatio || 1, Math.sqrt(2_400_000 / (width * height))),
  };
}

type Mesh = ReturnType<typeof buildPlane>;

function createWebGLRenderer(canvas: HTMLCanvasElement, mesh: Mesh, tex: HTMLCanvasElement, projection: M4) {
  const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: false, alpha: true });
  if (!gl) return null;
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

  const pb = gl.createBuffer();
  const ub = gl.createBuffer();
  const ib = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, ub);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.uv, gl.STATIC_DRAW);
  const aUv = gl.getAttribLocation(pg, "uv");
  gl.enableVertexAttribArray(aUv);
  gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, pb);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.count * 3 * Float32Array.BYTES_PER_ELEMENT, gl.DYNAMIC_DRAW);
  const aP = gl.getAttribLocation(pg, "p");
  gl.enableVertexAttribArray(aP);
  gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.idx, gl.STATIC_DRAW);

  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const uMv = gl.getUniformLocation(pg, "mv");
  const uPr = gl.getUniformLocation(pg, "pr");
  const uFade = gl.getUniformLocation(pg, "fade");
  gl.uniformMatrix4fv(uPr, false, projection);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.viewport(0, 0, canvas.width, canvas.height);

  return {
    draw(positions: Float32Array, mv: M4, opacity: number) {
      gl.bindBuffer(gl.ARRAY_BUFFER, pb);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, positions);
      gl.uniformMatrix4fv(uMv, false, mv);
      gl.uniform1f(uFade, opacity);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, mesh.idx.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

function createCanvasRenderer(canvas: HTMLCanvasElement, mesh: Mesh, tex: HTMLCanvasElement, projection: M4) {
  const ctx = canvas.getContext("2d");
  const source = tex.getContext("2d");
  if (!ctx || !source) return null;

  const texture = source.getImageData(0, 0, tex.width, tex.height).data;
  const { width, height } = canvas;
  const frame = ctx.createImageData(width, height);
  const depth = new Float32Array(width * height);
  const projected = new Float32Array(mesh.count * 4);

  return {
    draw(positions: Float32Array, mv: M4, opacity: number) {
      const camera = mul(projection, mv);
      const pixels = frame.data;
      const alpha = Math.round(opacity * 255);
      pixels.fill(0);
      depth.fill(Infinity);

      for (let index = 0; index < mesh.count; index++) {
        const i = index * 3, j = index * 4;
        const x = positions[i], y = positions[i + 1], z = positions[i + 2];
        const w = 1 / (camera[3] * x + camera[7] * y + camera[11] * z + camera[15]);
        projected[j] = ((camera[0] * x + camera[4] * y + camera[8] * z + camera[12]) * w + 1) * width / 2;
        projected[j + 1] = (1 - (camera[1] * x + camera[5] * y + camera[9] * z + camera[13]) * w) * height / 2;
        projected[j + 2] = (camera[2] * x + camera[6] * y + camera[10] * z + camera[14]) * w;
        projected[j + 3] = w;
      }

      // Resolve overlapping paper layers per pixel, as WebGL does with its depth buffer.
      for (let face = 0; face < mesh.idx.length; face += 3) {
        const i = mesh.idx[face], j = mesh.idx[face + 1], k = mesh.idx[face + 2];
        const a = i * 4, b = j * 4, c = k * 4;
        const ax = projected[a], ay = projected[a + 1];
        const bx = projected[b], by = projected[b + 1];
        const cx = projected[c], cy = projected[c + 1];
        const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        if (Math.abs(area) < .01) continue;
        const left = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
        const right = Math.min(width, Math.ceil(Math.max(ax, bx, cx)));
        const top = Math.max(0, Math.floor(Math.min(ay, by, cy)));
        const bottom = Math.min(height, Math.ceil(Math.max(ay, by, cy)));

        const front = area < 0;
        const aw = projected[a + 3], bw = projected[b + 3], cw = projected[c + 3];
        const du = (by - cy) / area, dv = (cy - ay) / area;
        const normalX = (positions[j * 3 + 1] - positions[i * 3 + 1]) * (positions[k * 3 + 2] - positions[i * 3 + 2])
          - (positions[j * 3 + 2] - positions[i * 3 + 2]) * (positions[k * 3 + 1] - positions[i * 3 + 1]);
        const normalY = (positions[j * 3 + 2] - positions[i * 3 + 2]) * (positions[k * 3] - positions[i * 3])
          - (positions[j * 3] - positions[i * 3]) * (positions[k * 3 + 2] - positions[i * 3 + 2]);
        const normalZ = (positions[j * 3] - positions[i * 3]) * (positions[k * 3 + 1] - positions[i * 3 + 1])
          - (positions[j * 3 + 1] - positions[i * 3 + 1]) * (positions[k * 3] - positions[i * 3]);
        const normalLength = Math.hypot(normalX, normalY, normalZ);
        const light = normalLength ? Math.abs((-.48 * normalX + .43 * normalY + .76 * normalZ) / normalLength) : 0;
        const shade = .8 + .19 * light;
        const iu = mesh.uv[i * 2] * aw, ju = mesh.uv[j * 2] * bw, ku = mesh.uv[k * 2] * cw;
        const iv = mesh.uv[i * 2 + 1] * aw, jv = mesh.uv[j * 2 + 1] * bw, kv = mesh.uv[k * 2 + 1] * cw;

        for (let y = top; y < bottom; y++) {
          const offsetY = y + .5 - cy;
          let u = du * (left + .5 - cx) + (cx - bx) * offsetY / area;
          let v = dv * (left + .5 - cx) + (ax - cx) * offsetY / area;
          for (let x = left; x < right; x++, u += du, v += dv) {
            const w = 1 - u - v;
            if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue;
            const index = y * width + x;
            const reciprocal = 1 / (aw * u + bw * v + cw * w);
            const paperU = clamp01((iu * u + ju * v + ku * w) * reciprocal);
            const paperV = clamp01((iv * u + jv * v + kv * w) * reciprocal);
            const z = projected[a + 2] * u + projected[b + 2] * v + projected[c + 2] * w
              + .00004 * (.71 * paperU + .29 * paperV);
            if (z >= depth[index]) continue;
            depth[index] = z;

            let sample = 0;
            if (front) {
              const tx = Math.min(tex.width - 1, Math.floor(paperU * tex.width));
              const ty = Math.min(tex.height - 1, Math.floor((1 - paperV) * tex.height));
              sample = (ty * tex.width + tx) * 4;
            }
            const color = index * 4;
            pixels[color] = (front ? mix(texture[0], texture[sample], .82) : texture[0] * 0.97) * shade;
            pixels[color + 1] = (front ? mix(texture[1], texture[sample + 1], .82) : texture[1] * 0.96) * shade;
            pixels[color + 2] = (front ? mix(texture[2], texture[sample + 2], .82) : texture[2] * 0.94) * shade;
            pixels[color + 3] = alpha;
          }
        }
      }
      ctx.putImageData(frame, 0, 0);
    },
    dispose() {},
  };
}

function fly(
  rect: DOMRect,
  viewport: ReturnType<typeof getFlightViewport>,
  tex: HTMLCanvasElement,
  onLaunch: () => void,
  onExit: () => void,
  onDone: () => void,
) {
  const { width: vw, height: vh, dpr } = viewport;
  const wrapEl = document.createElement("div");
  wrapEl.setAttribute("aria-hidden", "true");
  wrapEl.dataset.paperFlight = "";
  wrapEl.style.cssText = "position:fixed;z-index:2147483000;pointer-events:none;overflow:hidden";
  Object.assign(wrapEl.style, {
    left: `${viewport.left}px`, top: `${viewport.top}px`,
    width: `${vw}px`, height: `${vh}px`,
  });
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
  const tc = trail.getContext("2d");
  if (!tc) return null;

  const W = rect.width;
  const H = rect.height;
  const P = buildPlane(W, H);
  const pos = new Float32Array(P.count * 3);
  const fov = Math.PI / 6;
  const D = vh / 2 / Math.tan(fov / 2);
  const pr = persp(fov, vw / vh, D * .45, D * 2.6);
  const view = tr(0, 0, -D);

  let renderer = createWebGLRenderer(cv, P, tex, pr);
  const switchToCanvas = () => {
    const canvas = document.createElement("canvas");
    const ratio = Math.min(1.25, dpr, Math.sqrt(650_000 / (vw * vh)));
    canvas.width = Math.round(vw * ratio);
    canvas.height = Math.round(vh * ratio);
    canvas.style.cssText = cv.style.cssText;
    const fallback = createCanvasRenderer(canvas, P, tex, pr);
    if (fallback) {
      cv.replaceWith(canvas);
      wrapEl.dataset.paperRenderer = "canvas";
    }
    return fallback;
  };
  if (renderer) wrapEl.dataset.paperRenderer = "webgl";
  else renderer = switchToCanvas();
  if (!renderer) return null;

  const centerX = rect.left + W / 2;
  const centerY = rect.top + H / 2;
  const lift = Math.min(34, H * .09);
  const direction = centerX > vw * .84 ? -1 : 1;
  const setback = Math.min(20, W * .06) * direction;
  const edge = Math.min(90, W * .27);
  const flightStart = [centerX - setback, centerY - lift + H * .04];
  const flightEnd = [direction === 1 ? vw + edge : -edge, -H * .18];
  const travelX = flightEnd[0] - flightStart[0];
  const travelY = flightEnd[1] - flightStart[1];
  const route = [
    flightStart,
    [flightStart[0] + travelX * .32, flightStart[1] + travelY * .14],
    [flightEnd[0] - travelX * .2, flightEnd[1] - travelY * .32],
    flightEnd,
  ];
  const trailPoints: number[][] = [];

  const routeAt = (t: number) => route[0].map((value, axis) => {
    const u = 1 - t;
    return u ** 3 * value + 3 * u * u * t * route[1][axis]
      + 3 * u * t * t * route[2][axis] + t ** 3 * route[3][axis];
  });

  const headingAt = (t: number) => {
    const u = 1 - t;
    const tangent = flightStart.map((point, axis) =>
      u * u * (route[1][axis] - point)
      + 2 * u * t * (route[2][axis] - route[1][axis])
      + t * t * (route[3][axis] - route[2][axis]));
    return -Math.atan2(tangent[0], -tangent[1]);
  };

  let startedAt: number | undefined;
  let launched = false;
  let exited = false;
  let raf = 0;
  let done = false;
  const contextLost = () => {
    renderer = switchToCanvas();
    if (!renderer) finish();
  };
  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    cv.removeEventListener("webglcontextlost", contextLost);
    wrapEl.remove();
    renderer?.dispose();
    onDone();
  };

  const frame = (now: number) => {
    startedAt ??= now;
    const seconds = (now - startedAt) / 1000;
    const activeFold = foldTiming.findIndex(([, end]) => seconds < end);
    if (activeFold === -1) {
      P.pose(foldTiming.length, 0, pos);
    } else {
      const [start, end] = foldTiming[activeFold];
      P.pose(activeFold, span(start, end, seconds), pos);
    }

    const liftSheet = smoothStep(span(.18, 1.25, seconds));
    const aim = smoothStep(span(2.36, 3.17, seconds));
    const windup = smoothStep(span(3.01, departure, seconds));
    const timeInFlight = span(departure, arrival, seconds);
    const progress = timeInFlight ** 1.42;
    const [x, y] = seconds < departure
      ? [mix(centerX, flightStart[0], windup), centerY - lift * aim + H * .04 * windup]
      : routeAt(progress);
    const heading = headingAt(progress) * aim;
    const liftPulse = Math.sin(Math.PI * timeInFlight);
    const pitch = -.09 * liftSheet - .37 * aim - .15 * windup * (1 - timeInFlight) + .18 * liftPulse;
    const bank = direction * (-.07 * liftSheet - .11 * aim - .19 * liftPulse
      + .05 * Math.sin(timeInFlight * Math.PI * 3) * liftPulse);
    const scale = mix(1, .70, aim);
    const rotation = mul(rz(heading), mul(rx(pitch), ry(bank)));
    const depth = D * (.64 * progress - .032 * liftSheet * (1 - aim));
    const perspectiveScale = 1 + depth / D;
    const position = tr((x - vw / 2) * perspectiveScale, (vh / 2 - y) * perspectiveScale, -depth);
    const mv = mul(view, mul(position, mul(rotation, sc(scale))));
    const opacity = smoothStep(span(0, .21, seconds)) * (1 - smoothStep(span(.85, 1, progress)));

    renderer?.draw(pos, mv, opacity);

    tc.clearRect(0, 0, trail.width, trail.height);
    if (seconds < departure) {
      const radius = W * mix(.48, .30, aim) * dpr;
      const shadowX = (x + 7) * dpr;
      const shadowY = (y + mix(H * .22, 38, aim)) * dpr;
      const gradient = tc.createRadialGradient(shadowX, shadowY, 0, shadowX, shadowY, radius);
      gradient.addColorStop(0, `rgba(38,27,19,${.17 * opacity * (1 - windup * .66)})`);
      gradient.addColorStop(1, "rgba(38,27,19,0)");
      tc.fillStyle = gradient;
      tc.fillRect(shadowX - radius, shadowY - radius, radius * 2, radius * 2);
    } else {
      if (!launched) {
        launched = true;
        onLaunch();
      }
      const tail = xf(mul(pr, mv), [0, -H * 0.45, 0]);
      const point = [(tail[0] * .5 + .5) * trail.width, (.5 - tail[1] * .5) * trail.height];
      const last = trailPoints.at(-1);
      if (!last || Math.hypot(point[0] - last[0], point[1] - last[1]) > 4 * dpr) {
        trailPoints.push(point);
      }
      if (trailPoints.length > 1) {
        const alpha = .52 * smoothStep(span(0, .24, progress)) * (1 - smoothStep(span(.67, 1, progress)));
        tc.lineWidth = 1.4 * dpr;
        tc.setLineDash([2 * dpr, 7 * dpr]);
        tc.lineCap = "round";
        tc.strokeStyle = `rgba(172,131,84,${alpha})`;
        tc.beginPath();
        tc.moveTo(trailPoints[0][0], trailPoints[0][1]);
        for (const [trailX, trailY] of trailPoints.slice(1)) tc.lineTo(trailX, trailY);
        tc.stroke();
      }
      if (!exited && timeInFlight >= .83) {
        exited = true;
        onExit();
      }
    }
    if (seconds < arrival) raf = requestAnimationFrame(frame);
    else finish();
  };
  cv.addEventListener("webglcontextlost", contextLost, { once: true });
  document.body.appendChild(wrapEl);
  raf = requestAnimationFrame(frame);
  return finish;
}

export async function animatePaperPlane(
  form: HTMLElement,
  data: BookingPayload,
  signal: AbortSignal,
  onExit: () => void,
) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (signal.aborted || motion.matches || document.hidden) return;

  const bounds = form.getBoundingClientRect();
  const viewport = getFlightViewport();
  const viewportEvents = window.visualViewport;
  const margin = Math.max(10, Math.min(26, viewport.width * .045, viewport.height * .06));
  const visibleTop = Math.max(bounds.top - viewport.top, margin);
  const visibleBottom = Math.min(bounds.bottom - viewport.top, viewport.height - margin);
  const visibleHeight = visibleBottom - visibleTop;
  const desktop = viewport.width >= 961;
  const cardWidth = bounds.width || viewport.width;
  const width = Math.min(
    cardWidth * (desktop ? .76 : .66),
    viewport.width * (desktop ? .48 : .62),
    viewport.height * (desktop ? .5 : .43),
    desktop ? 430 : 265,
  );
  if (width < 50) return;
  const height = width / .78;
  const preferredLeft = bounds.left - viewport.left + (bounds.width - width) / 2;
  const left = Math.max(margin, Math.min(preferredLeft, viewport.width - width - margin));
  const center = visibleHeight >= height * .45 ? (visibleTop + visibleBottom) / 2 : viewport.height * .5;
  const top = Math.max(margin, Math.min(center - height / 2, viewport.height - height - margin));
  const rect = new DOMRect(left, top, width, height);
  const texture = drawLetter(width, height, viewport.dpr, data, form);

  await new Promise<void>((resolve) => {
    let fade: Animation | undefined;
    const finish = () => {
      window.clearTimeout(timeout);
      window.removeEventListener("resize", checkViewport);
      viewportEvents?.removeEventListener("resize", checkViewport);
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
    const checkViewport = () => {
      const next = getFlightViewport();
      if (Math.abs(next.width - viewport.width) > 24 || Math.abs(next.height - viewport.height) > 110) cancel();
    };
    const alignReceipt = () => {
      const top = form.getBoundingClientRect().top;
      if (top < 75 || top > window.innerHeight * .6) {
        form.scrollIntoView({ block: "start", behavior: "smooth" });
      }
    };
    const stopFlight = texture && fly(rect, viewport, texture, alignReceipt, onExit, finish);
    const timeout = window.setTimeout(cancel, arrival * 1000 + 900);
    window.addEventListener("resize", checkViewport);
    viewportEvents?.addEventListener("resize", checkViewport);
    document.addEventListener("visibilitychange", cancel);
    motion.addEventListener("change", cancel);
    signal.addEventListener("abort", cancel, { once: true });

    fade = form.animate?.(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 210, easing: "ease-out", fill: "forwards" },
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
