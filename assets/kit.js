/* DAMA Križan – shared 3D + scroll kit for the landing-page drafts.
   Classic script (works from file:// too). Usage inside a module:
     import * as THREE from 'three';
     const K = window.KrizanKit(THREE);
*/
(function () {
  'use strict';

  window.KrizanKit = function (THREE) {
    /* ---------------- palette (from the live site's tokens) ---------------- */
    const PAL = {
      vapenec: '#efe6d3', vapenec200: '#d8caac', cernozem: '#22201a', pas: '#2b2a20',
      smaragd: '#3f4a1e', klas: '#f2c46b', list: '#c8703c', mraz: '#c9dcea',
      leaf: '#46561f', leafMid: '#5a6b28', leafLight: '#7d8c3a', laurel: '#2f4a22',
      spruce: '#5f7f7c', birchLeaf: '#93a24a', bark: '#5a4431', birch: '#ece6da',
      soil: '#8c6c47', soilDark: '#5b4530', lawn: '#7c8f36', lawnDark: '#647a2c',
      ground: '#d6c7a3', plastic: '#1f1e1a', water: '#d8ecf8', apple: '#b8432c',
    };

    /* ---------------- math helpers ---------------- */
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const lerp = (a, b, t) => a + (b - a) * t;
    const smooth = (t) => t * t * (3 - 2 * t);
    const ease = {
      inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      out: (t) => 1 - Math.pow(1 - t, 3),
      outBack: (t) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    };
    const range = (p, a, b) => clamp((p - a) / (b - a));
    const damp = (cur, target, lambda, dt) => lerp(cur, target, 1 - Math.exp(-lambda * dt));

    /** keyframes: kf(p, [[0,[x,y,z]],[.3,[..]], ...]) – eased between keys, numbers or arrays */
    function kf(p, keys, e = ease.inOut) {
      if (p <= keys[0][0]) return keys[0][1];
      const last = keys[keys.length - 1];
      if (p >= last[0]) return last[1];
      let i = 0;
      while (p > keys[i + 1][0]) i++;
      const [p0, v0] = keys[i], [p1, v1] = keys[i + 1];
      const t = e((p - p0) / (p1 - p0));
      if (Array.isArray(v0)) return v0.map((v, j) => lerp(v, v1[j], t));
      return lerp(v0, v1, t);
    }

    function rng(seed) {
      let a = seed >>> 0;
      return function () {
        a |= 0; a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    /** displace vertices by a hash of their position: shared vertices move together, so no cracks */
    function jitter(geo, amt, seed = 1, yFactor = 0.6) {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const r = rng(((Math.round(x * 997) * 73856093) ^ (Math.round(y * 997) * 19349663) ^ (Math.round(z * 997) * 83492791) ^ (seed * 2654435761)) >>> 0);
        p.setXYZ(i, x + (r() - 0.5) * amt, y + (r() - 0.5) * amt * yFactor, z + (r() - 0.5) * amt);
      }
      geo.computeVertexNormals();
      return geo;
    }

    /* ---------------- materials (registered so a page can recolour all of them) ---------------- */
    const materials = [];
    const matCache = new Map();
    function mat(color, opts = {}) {
      const key = color + JSON.stringify(opts);
      const { unique, ...rest } = opts;
      if (!unique && matCache.has(key)) return matCache.get(key);
      const m = new THREE.MeshStandardMaterial({ color, roughness: 0.88, metalness: 0, flatShading: true, ...rest });
      m.userData.real = new THREE.Color(color);
      materials.push(m);
      if (!unique) matCache.set(key, m);
      return m;
    }
    /** blend every registered material between a "paper" colour (k=0) and its real colour (k=1) */
    const _c = new THREE.Color();
    function setRealness(k, paper = PAL.vapenec) {
      _c.set(paper);
      for (const m of materials) if (!m.userData.keep) m.color.copy(_c).lerp(m.userData.real, k);
    }

    function shadowy(obj) {
      obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      return obj;
    }

    /* ---------------- plants ---------------- */
    const thujaGeoCache = new Map();
    function thujaGeo(h, r, seed) {
      const key = [h, r, seed].join('|');
      if (thujaGeoCache.has(key)) return thujaGeoCache.get(key);
      const pts = [new THREE.Vector2(0.001, 0)];
      const N = 15;
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        let rr = t < 0.16 ? r * (0.55 + (t / 0.16) * 0.45) : r * Math.pow(1 - (t - 0.16) / 0.84, 0.72);
        if (i === N) rr = 0.001;
        pts.push(new THREE.Vector2(Math.max(rr, 0.001), t * h));
      }
      const g = jitter(new THREE.LatheGeometry(pts, 11), r * 0.24, seed);
      thujaGeoCache.set(key, g);
      return g;
    }

    /** Thuja occidentalis 'Smaragd' – narrow column. origin = ground */
    function makeThuja({ h = 1.8, r = 0.3, color = PAL.leaf, seed = 1 } = {}) {
      const g = new THREE.Group();
      const crown = new THREE.Mesh(thujaGeo(h, r, seed % 6), mat(color));
      crown.position.y = h * 0.04;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.12, r * 0.16, h * 0.1, 6), mat(PAL.bark));
      trunk.position.y = h * 0.04;
      g.add(trunk, crown);
      g.userData.kind = 'thuja';
      return shadowy(g);
    }

    /** broad-leaf shrub (Prunus laurocerasus) */
    function makeLaurel({ h = 1.2, w = 0.9, color = PAL.laurel, seed = 3 } = {}) {
      const g = new THREE.Group();
      const R = rng(seed);
      for (let i = 0; i < 6; i++) {
        const s = w * (0.32 + R() * 0.18);
        const geo = jitter(new THREE.IcosahedronGeometry(s, 1), s * 0.35, seed + i);
        const m = new THREE.Mesh(geo, mat(color, { roughness: 0.55 }));
        m.position.set((R() - 0.5) * w * 0.55, h * (0.3 + R() * 0.45), (R() - 0.5) * w * 0.55);
        m.scale.y = 1.15;
        g.add(m);
      }
      return shadowy(g);
    }

    /** deciduous tree. kind: round | birch | globe | apple */
    function makeTree({ h = 3.2, crown = 1.2, kind = 'round', color, seed = 7 } = {}) {
      const g = new THREE.Group();
      const R = rng(seed);
      const trunkColor = kind === 'birch' ? PAL.birch : PAL.bark;
      const trunkH = kind === 'globe' ? h * 0.72 : h * 0.55;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.018, h * 0.03, trunkH, 7), mat(trunkColor));
      trunk.position.y = trunkH / 2;
      g.add(trunk);
      if (kind === 'birch') {
        for (let i = 0; i < 5; i++) {
          const band = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.0215, h * 0.0215, 0.035, 7), mat(PAL.cernozem));
          band.position.y = trunkH * (0.15 + R() * 0.75);
          g.add(band);
        }
      }
      const leaf = color || (kind === 'birch' ? PAL.birchLeaf : kind === 'apple' ? PAL.leafMid : PAL.leafLight);
      const blobs = kind === 'globe' ? 1 : kind === 'birch' ? 6 : 5;
      for (let i = 0; i < blobs; i++) {
        const s = kind === 'globe' ? crown : crown * (0.45 + R() * 0.25);
        const geo = jitter(new THREE.IcosahedronGeometry(s, kind === 'globe' ? 2 : 1), s * 0.25, seed * 11 + i);
        const m = new THREE.Mesh(geo, mat(leaf));
        if (kind === 'globe') m.position.set(0, trunkH + crown * 0.7, 0);
        else if (kind === 'birch') { m.position.set((R() - 0.5) * crown * 0.7, h * 0.5 + (i / blobs) * h * 0.45, (R() - 0.5) * crown * 0.7); m.scale.set(0.8, 1.2, 0.8); }
        else m.position.set((R() - 0.5) * crown * 0.9, h * 0.62 + R() * crown * 0.6, (R() - 0.5) * crown * 0.9);
        g.add(m);
      }
      if (kind === 'apple') {
        const ag = new THREE.IcosahedronGeometry(0.06, 0);
        for (let i = 0; i < 14; i++) {
          const a = new THREE.Mesh(ag, mat(PAL.apple, { roughness: 0.5 }));
          const th = R() * Math.PI * 2, ph = R() * Math.PI * 0.6;
          a.position.set(Math.cos(th) * Math.sin(ph) * crown * 0.95, h * 0.7 + Math.cos(ph) * crown * 0.5, Math.sin(th) * Math.sin(ph) * crown * 0.95);
          g.add(a);
        }
      }
      return shadowy(g);
    }

    /** Picea pungens 'Glauca' – stacked cones */
    function makeSpruce({ h = 2.4, r = 0.75, color = PAL.spruce, seed = 5 } = {}) {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, h * 0.2, 6), mat(PAL.bark));
      trunk.position.y = h * 0.1;
      g.add(trunk);
      const tiers = 5;
      for (let i = 0; i < tiers; i++) {
        const t = i / tiers;
        const cr = r * (1 - t * 0.78);
        const ch = h * 0.34;
        const geo = jitter(new THREE.ConeGeometry(cr, ch, 9, 2), cr * 0.18, seed + i, 0.3);
        const m = new THREE.Mesh(geo, mat(color));
        m.position.y = h * 0.14 + t * h * 0.7 + ch / 2;
        g.add(m);
      }
      return shadowy(g);
    }

    /** nursery pot with soil – origin at ground, top at y = h */
    function makePot({ r = 0.22, h = 0.32, color = PAL.plastic } = {}) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, h, 22), mat(color, { roughness: 0.45, flatShading: false }));
      body.position.y = h / 2;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.06, 6, 24), mat(color, { roughness: 0.45, flatShading: false }));
      rim.rotation.x = Math.PI / 2; rim.position.y = h;
      const soil = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 22), mat(PAL.soilDark));
      soil.rotation.x = -Math.PI / 2; soil.position.y = h * 0.93;
      g.add(body, rim, soil);
      g.userData.top = h * 0.93;
      return shadowy(g);
    }

    /** plant in a pot. returns group; .userData.plant is the plant */
    function potted(plant, potOpts) {
      const g = new THREE.Group();
      const pot = makePot(potOpts);
      plant.position.y = pot.userData.top - 0.02;
      g.add(pot, plant);
      g.userData.plant = plant;
      g.userData.pot = pot;
      return g;
    }

    /* ---------------- irrigation ---------------- */
    /** pop-up rotor head. origin at lawn level. setPop(0..1) */
    function makeSprinkler({ scale = 1, cap = PAL.smaragd } = {}) {
      const g = new THREE.Group();
      const dark = mat('#1b1a16', { roughness: 0.5, flatShading: false });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.24, 20), dark);
      body.position.y = -0.11;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 24), dark);
      collar.position.y = 0.005;
      const riser = new THREE.Group();
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.16, 16), mat('#3b3a33', { roughness: 0.4, flatShading: false }));
      tube.position.y = -0.08;
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.058, 0.045, 20), mat(cap, { roughness: 0.5, flatShading: false }));
      head.position.y = 0.0;
      const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.022, 0.03), dark);
      nozzle.position.set(0, 0.0, 0.06);
      riser.add(tube, head, nozzle);
      g.add(body, collar, riser);
      g.scale.setScalar(scale);
      g.userData.riser = riser;
      g.userData.nozzle = nozzle;
      g.userData.setPop = (t) => { riser.position.y = lerp(-0.02, 0.11, clamp(t)); };
      g.userData.setPop(0);
      return shadowy(g);
    }

    let dotTex = null;
    function dotTexture() {
      if (dotTex) return dotTex;
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const x = c.getContext('2d');
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
      dotTex = new THREE.CanvasTexture(c);
      return dotTex;
    }

    /** rotor water spray – call .update(dt, rate, originVec3) every frame */
    function makeSpray({ count = 500, color = '#cfeaff', size = 0.06, speed = 4.6, elev = 0.5, arc = [-1.2, 1.2], gravity = 4.2, life = 1.5, sweep = 0.9, opacity = 0.9, blending } = {}) {
      const pos = new Float32Array(count * 3).fill(-999);
      const vel = new Float32Array(count * 3);
      const age = new Float32Array(count).fill(life + 1);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const m = new THREE.PointsMaterial({ color, size, map: dotTexture(), transparent: true, opacity, depthWrite: false, sizeAttenuation: true, blending: blending ?? THREE.NormalBlending });
      const pts = new THREE.Points(geo, m);
      pts.frustumCulled = false;
      let angle = arc[0], dir = 1, cursor = 0, acc = 0;
      const R = Math.random;
      pts.userData.update = (dt, rate, o) => {
        dt = Math.min(dt, 0.05);
        angle += dir * sweep * dt;
        if (angle > arc[1]) { angle = arc[1]; dir = -1; } else if (angle < arc[0]) { angle = arc[0]; dir = 1; }
        acc += count / life * dt * rate;
        while (acc >= 1) {
          acc -= 1;
          const i = cursor; cursor = (cursor + 1) % count;
          const a = angle + (R() - 0.5) * 0.12, e = elev + (R() - 0.5) * 0.18, s = speed * (0.35 + R() * 0.65);
          pos[i * 3] = o.x; pos[i * 3 + 1] = o.y; pos[i * 3 + 2] = o.z;
          vel[i * 3] = Math.sin(a) * Math.cos(e) * s; vel[i * 3 + 1] = Math.sin(e) * s; vel[i * 3 + 2] = Math.cos(a) * Math.cos(e) * s;
          age[i] = 0;
        }
        for (let i = 0; i < count; i++) {
          if (age[i] > life) { pos[i * 3 + 1] = -999; continue; }
          age[i] += dt;
          vel[i * 3 + 1] -= gravity * dt;
          pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
          if (pos[i * 3 + 1] < o.y - 0.12) { age[i] = life + 1; pos[i * 3 + 1] = -999; }
        }
        geo.attributes.position.needsUpdate = true;
      };
      return pts;
    }

    /** pipe along a polyline. .userData.setDraw(0..1) reveals it from the start */
    function makePipe(points, { r = 0.035, color = '#1d1f1a', segs = 240, radial = 6, material } = {}) {
      const path = new THREE.CurvePath();
      for (let i = 0; i < points.length - 1; i++) path.add(new THREE.LineCurve3(points[i], points[i + 1]));
      const geo = new THREE.TubeGeometry(path, segs, r, radial, false);
      const m = new THREE.Mesh(geo, material || mat(color, { roughness: 0.4, flatShading: false }));
      m.castShadow = true;
      m.userData.setDraw = (t) => geo.setDrawRange(0, Math.floor(clamp(t) * segs) * radial * 6);
      m.userData.setDraw(0);
      return m;
    }

    /** row of thujas between two points; .userData.setGrow(0..1) grows them in sequence */
    function makeHedge(from, to, { spacing = 0.34, h = 1.7, r = 0.26, color = PAL.leaf, seed = 11 } = {}) {
      const g = new THREE.Group();
      const len = from.distanceTo(to);
      const n = Math.max(2, Math.round(len / spacing));
      const R = rng(seed);
      const items = [];
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const hh = h * (0.92 + R() * 0.14);
        const th = makeThuja({ h: hh, r: r * (0.9 + R() * 0.2), color, seed: Math.floor(R() * 6) });
        th.position.lerpVectors(from, to, t);
        th.position.x += (R() - 0.5) * 0.05; th.position.z += (R() - 0.5) * 0.05;
        th.rotation.y = R() * Math.PI * 2;
        g.add(th); items.push(th);
      }
      g.userData.items = items;
      g.userData.setGrow = (k) => {
        items.forEach((it, i) => {
          const local = clamp(k * 1.6 - (i / n) * 0.6);
          const s = local <= 0 ? 0.0001 : ease.outBack(local);
          it.scale.set(Math.max(s, 0.0001), Math.max(s, 0.0001), Math.max(s, 0.0001));
          it.visible = local > 0;
        });
      };
      return g;
    }

    /* ---------------- architecture & ground ---------------- */
    function makeHouse({ w = 9, d = 5, h = 3.1 } = {}) {
      const g = new THREE.Group();
      const wall = mat('#e9dfc9', { flatShading: false });
      const dark = mat(PAL.pas, { flatShading: false });
      const glass = mat('#38423f', { roughness: 0.15, metalness: 0.2, flatShading: false });
      const a = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wall); a.position.y = h / 2;
      const b = new THREE.Mesh(new THREE.BoxGeometry(w * 0.45, h * 0.9, d * 0.8), wall); b.position.set(w * 0.2, h + h * 0.45, -d * 0.08);
      const roofA = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.16, d + 0.3), dark); roofA.position.y = h + 0.08;
      const roofB = new THREE.Mesh(new THREE.BoxGeometry(w * 0.45 + 0.3, 0.16, d * 0.8 + 0.3), dark); roofB.position.set(w * 0.2, h * 1.9 + 0.08, -d * 0.08);
      const win1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, h * 0.62, 0.06), glass); win1.position.set(-w * 0.2, h * 0.38, d / 2 + 0.01);
      const win2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.3, h * 0.5, 0.06), glass); win2.position.set(w * 0.2, h + h * 0.45, d * 0.32 + 0.01);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.0, h * 0.72, 0.06), dark); door.position.set(w * 0.3, h * 0.36, d / 2 + 0.01);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.12, 2.2), mat('#9c7b56')); deck.position.set(-w * 0.15, 0.06, d / 2 + 1.1);
      g.add(a, b, roofA, roofB, win1, win2, door, deck);
      return shadowy(g);
    }

    function makeFence(from, to, { h = 1.1, step = 2.2 } = {}) {
      const g = new THREE.Group();
      const dark = mat('#3a3a32');
      const len = from.distanceTo(to);
      const n = Math.max(1, Math.round(len / step));
      const dir = new THREE.Vector3().subVectors(to, from);
      for (let i = 0; i <= n; i++) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.06), dark);
        p.position.lerpVectors(from, to, i / n); p.position.y = h / 2;
        g.add(p);
      }
      for (const y of [0.25, h * 0.6, h - 0.05]) {
        const wire = new THREE.Mesh(new THREE.BoxGeometry(len, 0.012, 0.012), dark);
        wire.position.lerpVectors(from, to, 0.5); wire.position.y = y;
        wire.rotation.y = -Math.atan2(dir.z, dir.x);
        g.add(wire);
      }
      return shadowy(g);
    }

    function makeStones(from, to, n = 6) {
      const g = new THREE.Group();
      const m = mat('#b9ae98');
      for (let i = 0; i < n; i++) {
        const s = new THREE.Mesh(jitter(new THREE.CylinderGeometry(0.32, 0.34, 0.06, 8), 0.06, 40 + i, 0.1), m);
        s.position.lerpVectors(from, to, i / (n - 1)); s.position.y = 0.03;
        s.rotation.y = i * 0.7;
        g.add(s);
      }
      return shadowy(g);
    }

    /** lawn that rolls out along +x. .userData.setRoll(0..1) */
    function makeLawn(w, d, color = PAL.lawn) {
      const geo = new THREE.BoxGeometry(w, 0.05, d);
      geo.translate(w / 2, 0.025, 0);
      const m = new THREE.Mesh(geo, mat(color, { flatShading: false, roughness: 1 }));
      m.receiveShadow = true;
      const holder = new THREE.Group();
      m.position.x = -w / 2;
      holder.add(m);
      holder.userData.setRoll = (t) => { m.scale.x = Math.max(0.0001, clamp(t)); m.visible = t > 0.001; };
      return holder;
    }

    /** grass tufts sprinkled over an area (instanced) */
    function makeTufts(w, d, n = 600, color = PAL.lawnDark, seed = 99) {
      const geo = new THREE.ConeGeometry(0.05, 0.16, 3);
      geo.translate(0, 0.08, 0);
      const inst = new THREE.InstancedMesh(geo, mat(color), n);
      const R = rng(seed), o = new THREE.Object3D();
      for (let i = 0; i < n; i++) {
        o.position.set((R() - 0.5) * w, 0, (R() - 0.5) * d);
        o.rotation.set((R() - 0.5) * 0.4, R() * 6, (R() - 0.5) * 0.4);
        o.scale.setScalar(0.6 + R() * 0.9);
        o.updateMatrix(); inst.setMatrixAt(i, o.matrix);
      }
      inst.receiveShadow = true;
      return inst;
    }

    /** ink outlines for a "drawing" look. returns the list of line materials */
    function inkify(root, { color = PAL.cernozem, threshold = 38, opacity = 1 } = {}) {
      const lm = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
      const list = [];
      root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.noInk) list.push(o); });
      for (const o of list) {
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, threshold), lm);
        e.userData.ink = true;
        o.add(e);
      }
      return lm;
    }

    /* ---------------- renderer, lights, resize ---------------- */
    function makeRenderer(canvas, { alpha = false, shadows = true, exposure = 1 } = {}) {
      const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' });
      r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      r.toneMapping = THREE.ACESFilmicToneMapping;
      r.toneMappingExposure = exposure;
      r.shadowMap.enabled = shadows;
      r.shadowMap.type = THREE.PCFSoftShadowMap;
      return r;
    }

    function fit(renderer, camera, el) {
      const go = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h; camera.updateProjectionMatrix();
      };
      go();
      window.addEventListener('resize', go);
      return go;
    }

    function sunLight(scene, { color = '#fff1d6', intensity = 2.6, pos = [12, 18, 10], size = 30, sky = '#f4ead6', groundC = '#8a7a5a', hemi = 1.1 } = {}) {
      const h = new THREE.HemisphereLight(sky, groundC, hemi);
      const s = new THREE.DirectionalLight(color, intensity);
      s.position.set(...pos);
      s.castShadow = true;
      s.shadow.mapSize.set(2048, 2048);
      s.shadow.camera.left = s.shadow.camera.bottom = -size;
      s.shadow.camera.right = s.shadow.camera.top = size;
      s.shadow.camera.near = 0.5; s.shadow.camera.far = 120;
      s.shadow.bias = -0.0004; s.shadow.normalBias = 0.02;
      scene.add(h, s, s.target);
      return { hemi: h, sun: s };
    }

    /* ---------------- scroll engine ---------------- */
    /** smooth scrolling via Lenis (if loaded) + progress of a tall section with a sticky stage */
    function scroller() {
      let lenis = null;
      if (window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
        window.__lenis = lenis;
      }
      return {
        lenis,
        raf(t) { if (lenis) lenis.raf(t); },
        /** 0..1 while the section's sticky stage is pinned */
        progress(el) {
          const r = el.getBoundingClientRect();
          return clamp(-r.top / Math.max(1, r.height - window.innerHeight));
        },
        to(target) { if (lenis) lenis.scrollTo(target, { duration: 2.2 }); else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' }); },
      };
    }

    /** split an element's text into word spans (keeps <em>/<br>) */
    function splitWords(el) {
      const walk = (node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((w) => {
              if (!w) return;
              if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
              const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.appendChild(s);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
        });
      };
      walk(el);
      const words = [...el.querySelectorAll('.w')];
      words.forEach((w, i) => w.style.setProperty('--i', i / Math.max(1, words.length - 1)));
      return words;
    }

    /** scroll-bound captions: any [data-in][data-out] fades in/out with blur + rise.
        [data-split] children reveal word by word. */
    function captions(root) {
      const els = [...root.querySelectorAll('[data-in]')].map((el) => ({
        el, a: +el.dataset.in, b: +el.dataset.out, f: +(el.dataset.fade || 0.03),
        words: [...el.querySelectorAll('[data-split]')].flatMap(splitWords),
        dy: +(el.dataset.dy || 36),
      }));
      return (p) => {
        for (const c of els) {
          const tin = range(p, c.a, c.a + c.f), tout = 1 - range(p, c.b - c.f, c.b);
          const o = Math.min(tin, tout);
          const on = o > 0.001;
          c.el.style.visibility = on ? 'visible' : 'hidden';
          if (!on) continue;
          c.el.style.opacity = o;
          const y = tin < 1 ? (1 - ease.out(tin)) * c.dy : -(1 - tout) * c.dy * 0.6;
          c.el.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`;
          c.el.style.filter = o < 0.999 ? `blur(${((1 - o) * 10).toFixed(2)}px)` : 'none';
          for (const w of c.words) {
            const wi = parseFloat(w.style.getPropertyValue('--i')) || 0;
            const k = clamp(tin * 1.7 - wi * 0.7);
            w.style.opacity = k;
            w.style.transform = `translate3d(0,${((1 - ease.out(k)) * 0.5).toFixed(3)}em,0)`;
          }
        }
      };
    }

    /** project a 3D point to CSS pixels inside the canvas */
    const _v = new THREE.Vector3();
    function toScreen(v, camera, el) {
      _v.copy(v).project(camera);
      return { x: (_v.x * 0.5 + 0.5) * el.clientWidth, y: (-_v.y * 0.5 + 0.5) * el.clientHeight, behind: _v.z > 1 };
    }

    /** reveal-on-enter for ordinary content below the film */
    function revealOnEnter(sel = '[data-reveal]') {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
      document.querySelectorAll(sel).forEach((el) => io.observe(el));
    }

    return {
      PAL, clamp, lerp, smooth, ease, range, damp, kf, rng, jitter, mat, materials, setRealness, shadowy,
      makeThuja, makeLaurel, makeTree, makeSpruce, makePot, potted, makeSprinkler, makeSpray, makePipe, makeHedge,
      makeHouse, makeFence, makeStones, makeLawn, makeTufts, inkify, makeRenderer, fit, sunLight,
      scroller, captions, splitWords, toScreen, revealOnEnter, dotTexture,
    };
  };
})();
