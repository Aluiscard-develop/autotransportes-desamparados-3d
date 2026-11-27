// =====================================================================
// DESASTRES. Se carga después de js/aeropuerto.js (zona 59).
//   ZONA 60 · PLANTA QUÍMICA · un incendio GIGANTE que dura 10 HORAS DE VERDAD (no del juego): la hora en
//             que empezó se guarda en este navegador, así que aunque cierres el juego sigue quemándose.
//             Cada vez está más chiquito hasta que los bomberos lo apagan; 2 horas después empieza otro.
//             Hay explosiones, humo negro altísimo, tanques ardiendo y bomberos echando agua.
//   ACCIDENTES EN TODO EL JUEGO · de vez en cuando hay adelante un choque, un carro en llamas o una
//             explosión, con policía y ambulancia. Arriba avisa qué hay.
// Los números están en AJUSTES.desastres (js/ajustes.js).
// =====================================================================
(function () {
  if (NZ <= 60) return;
  const A = AJUSTES.desastres,
    { caja, cilindro, cartel, compartir, mat, fusionar, humoTex, llamaTex } = MUNDO;
  const ZONA = 60,
    Z0 = -ZONA * 1000,
    FIN = Z0 - 1000 + 120, // es la última zona
    HORA = 3600 * 1000;
  const golpe = (n, t) => window.TORMENTA_COMIDA && TORMENTA_COMIDA.golpear(n, t);

  // ===================== LA PLANTA QUÍMICA =====================
  ZN.push("☣ Planta química (incendio)");
  CLIMA[ZONA] = { suelo: 0x5d5a52, niebla: [30, 380], oscuro: 0.45 };
  EXR.push([Z0, Z0 - 1000]);
  EXRL.push([Z0, Z0 - 1000]);
  const G = new T.Group();
  W(G);
  {
    const p = new T.Group();
    [-9.5, 9.5].forEach((x) => caja(p, 0.7, 7.6, 0.7, 0x8a8f94, x, 3.8, 0));
    caja(p, 19.6, 0.8, 0.8, 0x8a8f94, 0, 7.6, 0);
    cartel(p, "☣ PLANTA QUÍMICA · PELIGRO", 18.2, 2.3, "#f9a825", "#111111", 0, 9.2, 0.45);
    cartel(p, "☣ PLANTA QUÍMICA · PELIGRO", 18.2, 2.3, "#f9a825", "#111111", 0, 9.2, -0.45, Math.PI);
    p.position.set(0, 0, Z0 - 25);
    G.add(p);
  }
  // la planta, a la izquierda: tanques, chimeneas, bodegas, tubos y la malla
  const TANQUES = [];
  for (let i = 0; i < 14; i++) {
    const x = -R(30, 150),
      z = Z0 - 80 - i * 60 - R(0, 20),
      r = R(5, 10),
      h = R(8, 18);
    cilindro(G, r, h, [0xeceff1, 0xb0bec5, 0xffffff][i % 3], x, h / 2, z, { metalness: 0.5, roughness: 0.4 });
    caja(G, r * 1.6, 0.6, 0.15, 0xf9a825, x + r * 0.2, h * 0.6, z + r); // franja de peligro
    TANQUES.push({ x, z, r, h });
  }
  for (let i = 0; i < 6; i++) {
    const x = -R(60, 140),
      z = Z0 - 120 - i * 140;
    cilindro(G, 2.2, 45, 0x9e9e9e, x, 22.5, z);
    [10, 30].forEach((y) => cilindro(G, 2.3, 2, 0xd32f2f, x, y, z));
  }
  for (let i = 0; i < 5; i++) caja(G, 50, 14, 30, 0x78909c, -R(80, 170), 7, Z0 - 150 - i * 170);
  for (let z = Z0 - 60; z > FIN + 40; z -= 40) caja(G, 0.6, 1.2, 40, 0x8d6e63, -22, 4, z); // tubos
  for (let z = Z0 - 40; z > FIN + 20; z -= 6) caja(G, 0.1, 3, 0.1, 0x9e9e9e, -16, 1.5, z); // malla
  caja(G, 0.05, 3, Z0 - 40 - FIN, 0xb0bec5, -16, 1.5, (Z0 - 40 + FIN) / 2, {
    transparent: true,
    opacity: 0.35,
  });
  // camiones de bomberos parqueados al lado de la carretera
  const BOMBEROS = [];
  for (let i = 0; i < 6; i++) {
    const z = Z0 - 140 - i * 130,
      g = new T.Group();
    caja(g, 2.6, 2.4, 9, 0xc62828, 0, 1.6, 0);
    caja(g, 2.62, 0.25, 9, 0xffffff, 0, 1.2, 0);
    caja(g, 0.5, 0.3, 7, 0xb0bec5, 0, 3.1, 0.5);
    g.position.set(-12, 0, z);
    G.add(g);
    BOMBEROS.push(z);
  }
  G.add(fusionar(new T.Group().add(...G.children)));
  congelar(G, new Set());
  chunks.forEach(scatter);

  // ----- el fuego, el humo y el agua (se mueven) -----
  const llamas = [],
    humos = [],
    agua = [];
  for (let i = 0; i < 40; i++) {
    const sp = new T.Sprite(
      new T.SpriteMaterial({
        map: llamaTex,
        color: 0xff7b30,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: 0,
      }),
    );
    sc.add(sp);
    const tq = TANQUES[i % TANQUES.length];
    llamas.push({ sp, tq, dx: R(-0.6, 0.6), dz: R(-0.6, 0.6), f: R(0, 6) });
  }
  for (let i = 0; i < 28; i++) {
    const sp = new T.Sprite(
      new T.SpriteMaterial({
        map: humoTex,
        color: 0x1e1e1e,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    );
    sc.add(sp);
    humos.push({ sp, tq: TANQUES[i % TANQUES.length], t: R(0, 1) });
  }
  for (let i = 0; i < 24; i++) {
    const sp = new T.Sprite(
      new T.SpriteMaterial({
        map: humoTex,
        color: 0xb3e5fc,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    );
    sc.add(sp);
    agua.push({ sp, b: BOMBEROS[i % BOMBEROS.length], t: R(0, 1) });
  }
  const estallidos = [];
  for (let i = 0; i < 4; i++) {
    const sp = new T.Sprite(
      new T.SpriteMaterial({
        map: llamaTex,
        color: 0xffd180,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: 0,
      }),
    );
    sc.add(sp);
    estallidos.push({ sp, t: 0 });
  }
  // ----- el reloj de verdad del incendio (se guarda en este navegador) -----
  const leerInicio = () => {
    try {
      const v = +localStorage.getItem("incendioQuimico");
      if (v) return v;
    } catch (e) {}
    const ahora = Date.now();
    try {
      localStorage.setItem("incendioQuimico", String(ahora));
    } catch (e) {}
    return ahora;
  };
  let inicio = leerInicio();
  const estado = () => {
    const ciclo = (A.horasIncendio + A.horasApagado) * HORA;
    let pasado = Date.now() - inicio;
    if (pasado > ciclo) {
      // ya se apagó y pasaron las horas de calma: empieza otro incendio
      inicio = Date.now() - (pasado % ciclo);
      try {
        localStorage.setItem("incendioQuimico", String(inicio));
      } catch (e) {}
      pasado = Date.now() - inicio;
    }
    const falta = A.horasIncendio * HORA - pasado;
    return { falta, fuego: falta > 0 ? 0.25 + 0.75 * (falta / (A.horasIncendio * HORA)) : 0 };
  };
  window.INCENDIO_QUIMICO = {
    estado,
    reiniciar: () => (localStorage.removeItem("incendioQuimico"), (inicio = leerInicio())),
  };
  const hud = document.createElement("div");
  hud.id = "incendioQ";
  document.body.appendChild(hud);
  const texto = (ms) => {
    const m = Math.ceil(ms / 60000),
      h = Math.floor(m / 60);
    return `${h} h ${m % 60} min`;
  };

  // ===================== ACCIDENTES EN TODO EL JUEGO =====================
  const COLORES = [0xc62828, 0x1565c0, 0xf9a825, 0x2e7d32, 0x6a1b9a, 0xeeeeee, 0x37474f];
  const carroRoto = (g, c, x, z, ry, volcado) => {
    const k = new T.Group();
    caja(k, 1.9, 0.8, 4.2, c, 0, 0.7, 0);
    caja(k, 1.7, 0.6, 2, 0x263238, 0, 1.35, 0.2);
    caja(k, 1.92, 0.3, 1.2, 0x333333, 0, 0.9, -1.8); // frente abollado
    k.position.set(x, volcado ? 1.1 : 0, z);
    k.rotation.set(0, ry, volcado ? Math.PI : 0);
    g.add(k);
  };
  const policia = (g, x, z) => {
    const k = new T.Group();
    caja(k, 2, 0.8, 4.4, 0x1a237e, 0, 0.8, 0);
    caja(k, 1.8, 0.7, 2.2, 0xffffff, 0, 1.5, 0.2);
    const l1 = caja(k, 0.5, 0.25, 0.4, 0xff1744, -0.5, 1.95, 0, { emissive: 0xff1744 }),
      l2 = caja(k, 0.5, 0.25, 0.4, 0x2979ff, 0.5, 1.95, 0, { emissive: 0x2979ff });
    k.position.set(x, 0, z);
    g.add(k);
    return [l1, l2];
  };
  const ambulancia = (g, x, z) => {
    const k = new T.Group();
    caja(k, 2.3, 2.6, 5, 0xffffff, 0, 1.7, 0);
    caja(k, 2.32, 0.35, 5, 0xd32f2f, 0, 1.6, 0);
    const l = caja(k, 0.6, 0.25, 0.4, 0xff1744, 0, 3.1, -1, { emissive: 0xff1744 });
    k.position.set(x, 0, z);
    g.add(k);
    return [l];
  };
  const escenas = [];
  for (let i = 0; i < 3; i++) {
    const g = new T.Group();
    g.visible = false;
    sc.add(g);
    const fuego = [],
      humo = [];
    for (let k = 0; k < 6; k++) {
      const f = new T.Sprite(
        new T.SpriteMaterial({
          map: llamaTex,
          color: 0xff8a40,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          opacity: 0,
        }),
      );
      sc.add(f);
      fuego.push(f);
      const h = new T.Sprite(
        new T.SpriteMaterial({
          map: humoTex,
          color: 0x2a2a2a,
          transparent: true,
          depthWrite: false,
          opacity: 0,
        }),
      );
      sc.add(h);
      humo.push({ sp: h, t: k / 6 });
    }
    escenas.push({ g, fuego, humo, on: false, tipo: "", x: 0, z: 0, luces: [], pego: false, exploto: false });
  }
  const TIPOS = {
    choque: "💥🚗🚙 Choque adelante",
    incendio: "🔥🚗 Carro en llamas adelante",
    explosion: "⚠💥 ¡Camión en llamas adelante: peligro de explosión!",
    volcado: "🚗🔄 Carro volcado adelante",
  };
  const ponerEscena = () => {
    const e = escenas.find((q) => !q.on);
    if (!e) return;
    while (e.g.children.length) e.g.remove(e.g.children[0]);
    e.tipo = pk_(Object.keys(TIPOS));
    e.x = (Math.random() < 0.5 ? -1 : 1) * R(2.5, 5.5);
    e.z = B.z - R(260, 420);
    e.pego = e.exploto = false;
    const c1 = pk_(COLORES),
      c2 = pk_(COLORES);
    if (e.tipo == "choque") {
      carroRoto(e.g, c1, 0, 0, 0.5);
      carroRoto(e.g, c2, 1.2, -3.8, -2.2);
    } else if (e.tipo == "volcado") carroRoto(e.g, c1, 0, 0, 1.2, true);
    else if (e.tipo == "incendio") carroRoto(e.g, 0x222222, 0, 0, 0.3);
    else {
      // camión (para la explosión)
      caja(e.g, 2.6, 2.6, 3, 0x37474f, 0, 1.8, -4);
      caja(e.g, 2.6, 3, 8, 0x5d4037, 0, 2, 1.5);
    }
    e.luces = [
      ...policia(e.g, Math.sign(e.x) * 3.5, 14),
      ...(e.tipo != "explosion" ? ambulancia(e.g, Math.sign(e.x) * 3, 22) : []),
    ];
    e.g.position.set(e.x, 0, e.z);
    e.g.visible = e.on = true;
    if (state == "play") msg(TIPOS[e.tipo], 2800);
  };
  let accT = R(A.accidenteCada[0] * 0.4, A.accidenteCada[1] * 0.4);

  // ===================== CUADRO A CUADRO =====================
  let reloj = 0,
    estT = 0;
  const tickAntes = window.mundoTick;
  window.mundoTick = function (dt) {
    tickAntes(dt);
    reloj += dt;
    const juega = state == "play" && !MONT.on;
    // ----- el incendio de la planta química -----
    const u = B.z - CZ,
      cerca = !MONT.on && u < Z0 + 150 && u > Z0 - 1000,
      st = estado();
    hud.style.display = cerca && state == "play" ? "block" : "none";
    if (cerca) {
      hud.textContent =
        st.falta > 0
          ? `🔥 Incendio en la Planta Química · faltan ${texto(st.falta)} para apagarlo (tiempo real)`
          : `✅ Los bomberos apagaron el incendio de la Planta Química · otro empieza en ${texto(st.falta + A.horasApagado * HORA)}`;
      const dz = CZ; // la planta está en coordenadas del recorrido
      llamas.forEach((l) => {
        l.f += dt * 8;
        const alto = l.tq.h + (6 + Math.sin(l.f) * 3) * (0.4 + st.fuego);
        l.sp.position.set(l.tq.x + l.dx * l.tq.r, alto * 0.75, dz + l.tq.z + l.dz * l.tq.r);
        l.sp.scale.set(l.tq.r * 2.6 * st.fuego, alto * 1.3 * st.fuego, 1);
        l.sp.material.opacity = st.fuego > 0 ? 0.9 : 0;
      });
      humos.forEach((h) => {
        h.t = (h.t + dt * 0.06) % 1;
        h.sp.position.set(h.tq.x + h.t * 60, h.tq.h + h.t * 260 * Math.max(0.3, st.fuego), dz + h.tq.z);
        h.sp.scale.setScalar(20 + h.t * 110 * Math.max(0.3, st.fuego));
        h.sp.material.color.setHex(st.fuego > 0 ? 0x1e1e1e : 0x9e9e9e);
        h.sp.material.opacity = (st.fuego > 0 ? 0.85 : 0.25) * (1 - h.t);
      });
      agua.forEach((w, i) => {
        w.t = (w.t + dt * 0.9) % 1;
        const tq = TANQUES[i % TANQUES.length];
        w.sp.position.set(
          -12 + (tq.x + 12) * w.t,
          3 + Math.sin(w.t * Math.PI) * 14,
          dz + w.b + (tq.z - w.b) * w.t,
        );
        w.sp.scale.setScalar(1 + w.t * 4);
        w.sp.material.opacity = st.fuego > 0 ? 0.7 * (1 - w.t * 0.5) : 0;
      });
      if (sc.fog && st.fuego > 0) sc.fog.color.lerp(_humo, 0.5 * st.fuego);
      // explosiones de vez en cuando (más seguido mientras más grande es el fuego)
      if (juega && st.fuego > 0 && !(window.MODO_TRANQUILO && MODO_TRANQUILO())) {
        estT -= dt;
        if (estT <= 0) {
          estT = R(3, 8) / st.fuego;
          const e = estallidos.find((q) => q.t <= 0) || estallidos[0],
            tq = pk_(TANQUES);
          e.t = 1;
          e.sp.position.set(tq.x, tq.h + 5, dz + tq.z);
          if (Math.abs(B.z - (dz + tq.z)) < 250) {
            shake = Math.max(shake, 0.6);
            msg("💥☣ ¡EXPLOTÓ un tanque de la planta química!", 1800);
          }
        }
      }
    } else llamas.forEach((l) => (l.sp.material.opacity = 0));
    estallidos.forEach((e) => {
      if (e.t <= 0) return;
      e.t -= dt * 0.8;
      e.sp.scale.setScalar(20 + (1 - e.t) * 60);
      e.sp.material.opacity = Math.max(0, e.t);
    });
    if (!cerca) {
      humos.forEach((h) => (h.sp.material.opacity = 0));
      agua.forEach((w) => (w.sp.material.opacity = 0));
    }

    // ----- accidentes en todo el juego -----
    if (juega && !B.fl && !(window.MODO_TRANQUILO && MODO_TRANQUILO())) {
      accT -= dt;
      if (accT <= 0) {
        accT = R(A.accidenteCada[0], A.accidenteCada[1]);
        ponerEscena();
      }
    }
    escenas.forEach((e) => {
      if (!e.on) return;
      if (e.z - B.z > 100 || B.z - e.z > 800) {
        e.on = e.g.visible = false;
        e.fuego.forEach((f) => (f.material.opacity = 0));
        e.humo.forEach((h) => (h.sp.material.opacity = 0));
        return;
      }
      const prende = Math.floor(reloj * 5) % 2;
      e.luces.forEach((l, i) => (l.visible = (i + prende) % 2 == 0));
      const quema =
        e.tipo == "incendio" || (e.tipo == "explosion" && !e.exploto) ? 1 : e.tipo == "choque" ? 0.25 : 0;
      e.fuego.forEach((f, i) => {
        f.position.set(e.x + Math.sin(i * 2) * 1.2, 1.5 + (i % 3), e.z + (i - 3) * 0.9);
        f.scale.set(2 + quema * 2, 2.5 + quema * 4 + Math.random(), 1);
        f.material.opacity = quema * 0.9;
      });
      e.humo.forEach((h) => {
        h.t = (h.t + dt * 0.35) % 1;
        h.sp.position.set(e.x + h.t * 4, 2 + h.t * 22, e.z);
        h.sp.scale.setScalar(3 + h.t * 12);
        h.sp.material.opacity = (quema > 0 ? 0.7 : 0.35) * (1 - h.t);
      });
      // los carros pasan despacio por la orilla (no le pegan a la escena)
      for (const c of cars) if (!c.vy && Math.abs(c.z - e.z) < 6 && Math.abs(c.x - e.x) < 3) c.z = e.z + 6;
      // el camión explota cuando te acercás
      if (e.tipo == "explosion" && !e.exploto && juega && B.z - e.z < 70) {
        e.exploto = true;
        const s = estallidos.find((q) => q.t <= 0) || estallidos[0];
        s.t = 1;
        s.sp.position.set(e.x, 5, e.z);
        shake = 1;
        for (const c of cars)
          if (!c.vy && Math.hypot(c.x - e.x, c.z - e.z) < 30)
            ((c.vy = R(12, 22)), (c.vx = Math.sign(c.x - e.x || 1) * R(5, 12)), (c.hit = 1));
        if (Math.hypot(B.x - e.x, B.z - e.z) < A.radioExplosion)
          golpe(A.danioExplosion, "💥💥 ¡EXPLOTÓ el camión en llamas!");
        else msg("💥💥 ¡EXPLOTÓ el camión en llamas! Menos mal que estabas lejos", 2500);
      }
      if (!e.pego && juega && Math.abs(B.x - e.x) < PV.hw + 1.8 && Math.abs(B.z - e.z) < PV.hl + 4) {
        e.pego = true;
        B.v *= 0.3;
        golpe(A.danioChoque, "💥 ¡Te metiste en el accidente!");
      }
    });
  };
  const _humo = new T.Color(0x4a3a30);
})();
