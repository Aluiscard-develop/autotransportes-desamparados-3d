// =====================================================================
// TORMENTA DE LA VIDA REAL. Se carga después de js/tormentas-colores.js y antes de js/condominio.js.
// Una tormenta como las de verdad (sin comida): cielo gris oscuro, aguacero, viento que te empuja,
// rayos que caen cerca de la carretera, tornados grises que levantan carros y escombros, y árboles
// que se caen atravesados en la carretera. Pasa sola en cualquier zona de vez en cuando (caos por todo
// el juego) y también con el código REAL en la computadora de mi casa.
//   TORNADOS · RAYOS · ÁRBOLES CAÍDOS · VIENTO Y CAOS · los números en AJUSTES.tormentaReal (js/ajustes.js)
// =====================================================================
(function () {
  const A = AJUSTES.tormentaReal,
    AP = window.APOCALIPSIS,
    GEN = window.GENERADOR,
    { humoTex, llamaTex, compartir, mat } = MUNDO;
  const golpe = (n, t) => window.TORMENTA_COMIDA && TORMENTA_COMIDA.golpear(n, t);
  const S = { t: 0, espera: R(A.cadaCuanto[0], A.cadaCuanto[1]), rayoT: 3, arbolT: 6, reloj: 0, viento: 0 };
  window.TORMENTA_REAL = S; // para probar desde la consola: TORMENTA_REAL.empezar()
  S.empezar = (seg = A.duracion) => {
    if (S.t <= 0 && state == "play")
      msg(
        "⛈🌪 ¡TORMENTA DE LA VIDA REAL! Aguacero, rayos, viento y tornados · ¡cuidado con los árboles caídos!",
        5000,
      );
    S.t = Math.max(S.t, seg);
  };
  // el código REAL en la computadora de mi casa (y CALMA también la apaga)
  if (GEN) {
    GEN.CODIGOS.splice(4, 0, [
      "REAL",
      "⛈",
      "Tormenta de la vida real",
      "Aguacero, rayos, viento, tornados de verdad y árboles cayendo",
      () => S.empezar(),
    ]);
    const calma = GEN.CODIGOS.find((c) => c[0] == "CALMA");
    const apagar = calma[4];
    calma[4] = () => {
      apagar();
      S.t = 0;
    };
  }

  // ===================== TORNADOS =====================
  const N_TOR = 2,
    N_ESC = 120;
  const tornados = [];
  const matEmbudo = new T.MeshStandardMaterial({
    color: 0x5a5e63,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    side: T.DoubleSide,
    roughness: 1,
  });
  for (let i = 0; i < N_TOR; i++) {
    const g = new T.Group();
    for (let k = 0; k < 6; k++) {
      const seg = new T.Mesh(
        compartir(new T.CylinderGeometry(3 + (k + 1) * 4, 2 + k * 4, 14, 18, 1, true)),
        matEmbudo,
      );
      seg.position.y = 7 + k * 14;
      g.add(seg);
    }
    const polvo = [];
    for (let k = 0; k < 5; k++) {
      const sp = new T.Sprite(
        new T.SpriteMaterial({
          map: humoTex,
          color: 0x6b625a,
          transparent: true,
          depthWrite: false,
          opacity: 0.6,
        }),
      );
      g.add(sp);
      polvo.push(sp);
    }
    g.visible = false;
    sc.add(g);
    tornados.push({ g, polvo, x: 0, z: 0, vx: 0, on: false });
  }
  // escombros girando (tablas, ramas, láminas)
  const escMesh = new T.InstancedMesh(
    compartir(new T.BoxGeometry(1, 1, 1)),
    new T.MeshStandardMaterial({ roughness: 0.9 }),
    N_ESC,
  );
  escMesh.frustumCulled = false;
  escMesh.count = 0;
  sc.add(escMesh);
  const esc = [];
  const _c = new T.Color();
  for (let i = 0; i < N_ESC; i++) {
    esc.push({ h: R(0, 80), a: R(0, 6.28), w: R(0.3, 2.5), l: R(0.6, 3), giro: R(0, 6) });
    escMesh.setColorAt(i, _c.setHex([0x6d4c41, 0x8d6e63, 0x9e9e9e, 0x5d4037, 0x4caf50][i % 5]));
  }
  escMesh.instanceColor.needsUpdate = true;
  const ponerTornado = (t) =>
    Object.assign(t, {
      on: true,
      x: (Math.random() < 0.5 ? -1 : 1) * R(25, 60),
      z: B.z - R(180, 320),
      vx: 0,
    });

  // ===================== RAYOS =====================
  const flash = document.createElement("div");
  flash.style.cssText = "position:fixed;inset:0;background:#e8f0ff;opacity:0;pointer-events:none;z-index:5";
  document.body.appendChild(flash);
  const rayo = new T.Line(
    new T.BufferGeometry().setFromPoints(Array.from({ length: 12 }, () => new T.Vector3())),
    new T.LineBasicMaterial({ color: 0xffffff }),
  );
  rayo.frustumCulled = false;
  rayo.visible = false;
  sc.add(rayo);
  const fuego = new T.Sprite(
    new T.SpriteMaterial({
      map: llamaTex,
      color: 0xffb060,
      transparent: true,
      depthWrite: false,
      opacity: 0,
    }),
  );
  sc.add(fuego);
  let rayoVis = 0,
    flashV = 0,
    fuegoT = 0;
  const trueno = (fuerte) => {
    try {
      if (!AC) return;
      const t0 = AC.currentTime,
        n = AC.sampleRate * 1.6,
        buf = AC.createBuffer(1, n, AC.sampleRate),
        d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = AC.createBufferSource(),
        f = AC.createBiquadFilter(),
        v = AC.createGain();
      s.buffer = buf;
      f.type = "lowpass";
      f.frequency.value = 400;
      v.gain.value = fuerte ? 0.5 : 0.25;
      s.connect(f).connect(v).connect(AC.destination);
      s.start(t0 + (fuerte ? 0 : 0.4));
    } catch (e) {}
  };
  const caerRayo = () => {
    flashV = 1;
    const cerca = Math.random() < 0.45,
      x = cerca ? R(-12, 12) : (Math.random() < 0.5 ? -1 : 1) * R(30, 120),
      z = B.z - R(30, 200);
    const p = rayo.geometry.attributes.position;
    for (let i = 0; i < 12; i++)
      p.setXYZ(i, x + (i && i < 11 ? R(-4, 4) : 0), 140 - (140 * i) / 11, z + (i && i < 11 ? R(-4, 4) : 0));
    p.needsUpdate = true;
    rayo.visible = true;
    rayoVis = 0.18;
    trueno(cerca);
    if (!cerca) return;
    fuegoT = 1;
    fuego.position.set(x, 3, z);
    for (const c of cars)
      if (!c.vy && Math.hypot(c.x - x, c.z - z) < 8) {
        c.vy = R(8, 14);
        c.hit = 1;
      }
    if (Math.hypot(B.x - x, B.z - z) < 7 && B.y < 4) golpe(A.danioRayo, "⚡ ¡Te cayó un RAYO cerquita!");
    shake = Math.max(shake, 0.5);
  };

  // ===================== ÁRBOLES CAÍDOS =====================
  const arboles = [];
  for (let i = 0; i < 4; i++) {
    const g = new T.Group(),
      tronco = new T.Group();
    const t = new T.Mesh(compartir(new T.CylinderGeometry(0.45, 0.6, 10, 10)), mat(0x5d4037));
    t.position.y = 5;
    tronco.add(t);
    [7, 9, 10.5].forEach((y, k) => {
      const copa = new T.Mesh(compartir(new T.IcosahedronGeometry(1, 0)), mat(0x2e7d32));
      copa.scale.setScalar(2.6 - k * 0.5);
      copa.position.set(R(-0.6, 0.6), y, R(-0.6, 0.6));
      tronco.add(copa);
    });
    tronco.traverse((o) => o.isMesh && (o.castShadow = true));
    g.add(tronco);
    g.visible = false;
    sc.add(g);
    arboles.push({ g, tronco, t: -1, x: 0, z: 0, lado: 1, pego: false });
  }
  const tirarArbol = () => {
    const a = arboles.find((q) => q.t < 0);
    if (!a) return;
    a.lado = Math.random() < 0.5 ? -1 : 1;
    Object.assign(a, { t: 0, x: a.lado * 10, z: B.z - R(140, 220), pego: false });
    a.g.position.set(a.x, 0, a.z);
    a.tronco.rotation.z = 0;
    a.g.visible = true;
    if (state == "play") msg("🌳💨 ¡Se está cayendo un árbol en la carretera! Esquivalo", 2500);
  };

  // ===================== CUADRO A CUADRO =====================
  const m4 = new T.Matrix4(),
    q4 = new T.Quaternion(),
    e4 = new T.Euler(),
    v4 = new T.Vector3(),
    s4 = new T.Vector3(),
    gris = new T.Color(0x474c52);
  let zAnt = null;
  const apagar = () => {
    S.t = 0;
    tornados.forEach((t) => ((t.on = false), (t.g.visible = false)));
    arboles.forEach((a) => ((a.t = -1), (a.g.visible = false)));
    escMesh.count = 0;
    rayo.visible = false;
  };
  const tickAntes = window.mundoTick;
  window.mundoTick = function (dt) {
    tickAntes(dt);
    if ((zAnt != null && Math.abs(B.z - zAnt) > 30 && state == "play") || MONT.on) {
      if (S.t > 0) apagar();
      S.espera = R(A.cadaCuanto[0], A.cadaCuanto[1]);
    }
    zAnt = B.z;
    // el flash del rayo se apaga aunque el juego esté en pausa
    flashV = Math.max(0, flashV - dt * 4);
    flash.style.opacity = (flashV * 0.7).toFixed(2);
    if (state != "play" || MONT.on) return;
    S.reloj += dt;
    // ----- empieza sola de vez en cuando, en cualquier zona -----
    if (S.t <= 0) {
      if (A.sola && (!AP || AP.fase == "calma") && !(window.MODO_TRANQUILO && MODO_TRANQUILO())) {
        S.espera -= dt;
        if (S.espera <= 0) {
          S.espera = R(A.cadaCuanto[0], A.cadaCuanto[1]);
          S.empezar();
        }
      }
      if (tornados.some((t) => t.on)) apagar();
      rayo.visible = false;
      return;
    }
    S.t -= dt;
    if (S.t <= 0) {
      cash += A.premio;
      msg(`🌤 Pasó la tormenta de la vida real... ¡Sobreviviste! +₡${A.premio.toLocaleString("es-CR")}`, 4000);
      apagar();
      return;
    }
    // ----- cielo gris y aguacero -----
    rnv = 1;
    nt = Math.max(nt, 0.55);
    sc.fog.color.lerp(gris, 0.75);
    sc.fog.near = Math.min(sc.fog.near, 20);
    sc.fog.far = Math.min(sc.fog.far, 260);
    // ----- viento y caos en el tráfico -----
    S.viento = Math.sin(S.reloj * 0.4) * 0.6 + Math.sin(S.reloj * 1.7) * 0.4;
    if (B.y < 0.5 && !PV.tank) B.x += S.viento * A.viento * dt;
    if (Math.random() < dt * A.caos) {
      const c = pk_(cars);
      if (c && !c.vy && Math.abs(c.z - B.z) < 200) c.hit = 1; // un carro patina con el viento y el agua
    }
    // ----- rayos -----
    S.rayoT -= dt;
    if (S.rayoT <= 0) {
      S.rayoT = R(A.rayoCada[0], A.rayoCada[1]);
      caerRayo();
    }
    rayoVis -= dt;
    if (rayoVis <= 0) rayo.visible = false;
    if (fuegoT > 0) {
      fuegoT -= dt * 1.2;
      fuego.scale.setScalar(6 + (1 - fuegoT) * 12);
    }
    fuego.material.opacity = Math.max(0, fuegoT);
    // ----- tornados -----
    const nTor = Math.max(1, Math.round(A.tornados * Math.min(1, CALIDAD.efectos + 0.3)));
    let n = 0;
    tornados.forEach((t, i) => {
      if (i >= nTor) return;
      if (!t.on) ponerTornado(t);
      t.g.visible = true;
      t.vx += (B.x - t.x) * 0.02 * dt + R(-1, 1) * dt * 3;
      t.vx = Math.max(-9, Math.min(9, t.vx));
      t.x += t.vx * dt;
      t.z += 7 * dt;
      if (t.z - B.z > 60) ponerTornado(t);
      t.g.position.set(t.x, 0, t.z);
      t.g.rotation.y += dt * 2.5;
      t.polvo.forEach((sp, k) => {
        sp.position.set(Math.cos(S.reloj * 2 + k * 1.3) * 7, 2 + k * 2, Math.sin(S.reloj * 2 + k * 1.3) * 7);
        sp.scale.setScalar(14 + k * 4);
      });
      const d = Math.hypot(B.x - t.x, B.z - t.z);
      if (d < 10 && B.y < 30) {
        golpe(A.danioTornado, "🌪 ¡Te agarró el TORNADO!");
        B.x += (Math.sign(B.x - t.x) || 1) * 14 * dt;
      }
      for (const c of cars)
        if (!c.vy && Math.hypot(c.x - t.x, c.z - t.z) < 16) {
          c.vy = R(14, 24);
          c.vx = Math.sign(c.x - t.x || 1) * R(5, 12);
          c.hit = 1;
        }
      // escombros girando alrededor
      const porTornado = Math.round((N_ESC / N_TOR) * Math.max(0.4, CALIDAD.efectos));
      for (let k = 0; k < porTornado; k++) {
        const p = esc[i * (N_ESC / N_TOR) + k];
        p.a += dt * (2.8 - p.h * 0.015);
        p.giro += dt * 3;
        const r = 3 + p.h * 0.28;
        m4.compose(
          v4.set(t.x + Math.cos(p.a) * r, p.h, t.z + Math.sin(p.a) * r),
          q4.setFromEuler(e4.set(p.giro, p.a, p.giro * 0.5)),
          s4.set(p.w, 0.2, p.l),
        );
        escMesh.setMatrixAt(n++, m4);
      }
    });
    escMesh.count = n;
    escMesh.instanceMatrix.needsUpdate = true;
    // ----- árboles que se caen atravesados -----
    S.arbolT -= dt;
    if (S.arbolT <= 0) {
      S.arbolT = R(A.arbolCada[0], A.arbolCada[1]);
      tirarArbol();
    }
    arboles.forEach((a) => {
      if (a.t < 0) return;
      a.t += dt;
      const c = Math.min(1, a.t / 1.6);
      a.tronco.rotation.z = a.lado * c * c * (Math.PI / 2); // cae hacia la carretera
      if (c >= 1) {
        // tirado: ocupa de x = lado*10 hasta lado*0 (un carril)
        const xc = a.x - a.lado * 5;
        if (!a.pego && B.y < 1 && Math.abs(B.z - a.z) < 1.2 + PV.hl && Math.abs(B.x - xc) < 5 + PV.hw) {
          a.pego = true;
          B.v *= PV.crush ? 0.8 : 0.25;
          golpe(PV.crush ? 2 : A.danioArbol, "🌳💥 ¡Chocaste con un árbol caído!");
        }
        for (const car of cars)
          if (!car.vy && Math.abs(car.z - a.z) < 3 && Math.abs(car.x - xc) < 5.5) {
            car.hit = 1;
            car.vz *= 0.2;
          }
      }
      if (a.z - B.z > 120) {
        a.t = -1;
        a.g.visible = false;
      }
    });
  };
})();
