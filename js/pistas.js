// =====================================================================
// PISTAS NUEVAS (zonas 55 a 58), TANQUES DE GUERRA EN TODO EL JUEGO y MÁS TRÁFICO.
// Se carga después de js/mundo7.js (zonas 51 a 54).
// Busca estos títulos con Ctrl+F:
//   ZONA 55 · RALLY DE TIERRA     · carretera de tierra con curvas fuertes, pacas, conos y arcos de rally
//   ZONA 56 · MOTOCROSS           · lomas de tierra atravesadas: si vas rápido saltás (¡hacé volteretas con T!)
//   ZONA 57 · ACANTILADOS         · a la derecha el acantilado y el mar allá abajo (¡no te caigás!),
//                                   a la izquierda la pared de roca
//   ZONA 58 · CAÑÓN DEL DESIERTO  · paredes de roca roja a los dos lados, arcos de piedra, cactus y
//                                   bolas de zacate seco rodando
//   TANQUES EN TODO EL JUEGO      · tanques de guerra a la orilla de la carretera que disparan
//   TRÁFICO                       · buses de muchos colores y tanques en el tráfico de todas las zonas
// Los números están en js/ajustes.js (AJUSTES.pistas y AJUSTES.trafico). Las curvas y lomas de cada zona
// están en CURVAS y RELIEVE (js/juego/01-base.js).
// =====================================================================
(function () {
  if (NZ <= 58) return;
  const A = AJUSTES.pistas,
    AT = AJUSTES.trafico,
    { caja, cilindro, cartel, compartir, mat, fusionar, humoTex, llamaTex, deModelo, DER, IZQ } = MUNDO;
  const z0 = (zona) => -zona * 1000;
  const lado = (i) => (i % 2 ? 1 : -1);
  const golpe = (n, t) => {
    if (window.TORMENTA_COMIDA) return TORMENTA_COMIDA.golpear(n, t);
    dmg += n;
    msg(t, 2000);
    if (dmg >= 100) ((dmg = 100), end());
  };
  const plano = (padre, w, d, c, x, z, y = 0.03, o = {}) => {
    const m = new T.Mesh(
      compartir(new T.PlaneGeometry(w, d, 1, Math.min(120, Math.ceil(d / 8)))),
      mat(
        c,
        Object.assign(
          { roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 },
          o,
        ),
      ),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    padre.add(m);
    return m;
  };
  const malla = (padre, geo, c, x, y, z, o) => {
    const m = new T.Mesh(compartir(geo), mat(c, o));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    padre.add(m);
    return m;
  };
  const nuevaZona = (zona, nombre, clima, conSuelo = true) => {
    ZN.push(nombre);
    CLIMA[zona] = clima;
    EXR.push([z0(zona), z0(zona) - 1000]);
    EXRL.push([z0(zona), z0(zona) - 1000]);
    const g = new T.Group();
    W(g);
    if (conSuelo)
      [-1, 1].forEach((q) =>
        plano(g, 1500, 1000, clima.suelo, q * (7.5 + 750), z0(zona) - 500, 0.025, {
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        }),
      );
    return g;
  };
  const terminar = (g) => {
    g.add(fusionar(new T.Group().add(...g.children)));
    congelar(g, new Set());
  };
  const portico = (padre, z, texto, fondo, letra = "#ffffff") => {
    const g = new T.Group();
    [-9.5, 9.5].forEach((x) => caja(g, 0.7, 7.6, 0.7, 0x8a8f94, x, 3.8, 0));
    caja(g, 19.6, 0.8, 0.8, 0x8a8f94, 0, 7.6, 0);
    cartel(g, texto, 18.2, 2.3, fondo, letra, 0, 9.2, 0.45);
    cartel(g, texto, 18.2, 2.3, fondo, letra, 0, 9.2, -0.45, Math.PI);
    g.position.set(0, 0, z);
    padre.add(g);
  };
  // carretera de tierra: un plano café encima del asfalto, con huellas
  const tierra = (g, zona, color = 0x9c7448, hasta = 1000) => {
    plano(g, 15.4, hasta - 10, color, 0, z0(zona) - hasta / 2, 0.05, {
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    [-3.5, -1.5, 1.5, 3.5].forEach((x) =>
      plano(g, 0.6, hasta - 10, 0x7a5a36, x, z0(zona) - hasta / 2, 0.06, {
        polygonOffsetFactor: -5,
        polygonOffsetUnits: -5,
      }),
    );
  };
  const animados = new T.Group();
  W(animados);
  const u = () => B.z - CZ; // dónde vas dentro del ciclo
  const enZona = (zona, margen = 0) => u() < z0(zona) + margen && u() > z0(zona) - 1000 - margen;

  // ===================== ZONA 55 · RALLY DE TIERRA =====================
  const RAL = nuevaZona(55, "🏁 Rally de tierra", { suelo: 0x6b4f33, niebla: [60, 520] });
  const Z55 = z0(55);
  portico(RAL, Z55 - 25, "🏁 RALLY DE TIERRA", "#e65100");
  tierra(RAL, 55);
  for (let i = 0; i < 40; i++) {
    const p = cilindro(RAL, 0.9, 1.6, 0xe6c35c, lado(i) * R(9, 14), 0.9, Z55 - R(40, 980));
    p.rotation.z = Math.PI / 2;
  }
  for (let z = Z55 - 60; z > Z55 - 980; z -= 18)
    [-1, 1].forEach((q) => malla(RAL, new T.ConeGeometry(0.35, 0.9, 8), 0xff6d00, q * 8.3, 0.45, z));
  for (let z = Z55 - 200; z > Z55 - 950; z -= 250) {
    const g = new T.Group();
    [-9, 9].forEach((x) => caja(g, 0.5, 6, 0.5, 0x212121, x, 3, 0));
    cartel(g, "RALLY · ETAPA ESPECIAL", 18, 1.8, "#1a237e", "#ffeb3b", 0, 6.5, 0.3);
    cartel(g, "RALLY · ETAPA ESPECIAL", 18, 1.8, "#1a237e", "#ffeb3b", 0, 6.5, -0.3, Math.PI);
    g.position.z = z;
    RAL.add(g);
  }
  for (let i = 0; i < 60; i++) {
    const r = R(0.6, 2.5),
      m = malla(
        RAL,
        new T.DodecahedronGeometry(1, 0),
        0x7d6a55,
        lado(i) * R(14, 120),
        r * 0.4,
        Z55 - R(20, 990),
      );
    m.scale.setScalar(r);
  }
  for (let i = 0; i < 30; i++) {
    const x = lado(i) * R(16, 90),
      z = Z55 - R(30, 980);
    cilindro(RAL, 0.3, 5, 0x5d4037, x, 2.5, z);
    malla(RAL, new T.IcosahedronGeometry(2.2, 0), 0x6d8b3a, x, 5.5, z);
  }
  terminar(RAL);

  // ===================== ZONA 56 · MOTOCROSS =====================
  const MOT = nuevaZona(56, "🏍 Motocross", { suelo: 0x7a5534, niebla: [60, 480] });
  const Z56 = z0(56);
  portico(MOT, Z56 - 25, "🏍 MOTOCROSS · ¡SALTÁ!", "#2e7d32");
  tierra(MOT, 56, 0x8d6239);
  // lomas atravesadas: subida de 8 m y bajada de 6 m (el salto pasa en js, abajo)
  const forma = new T.Shape();
  forma.moveTo(0, 0);
  forma.lineTo(8, A.altoLoma);
  forma.lineTo(9.5, A.altoLoma);
  forma.lineTo(15.5, 0);
  forma.lineTo(0, 0);
  const geoLoma = new T.ExtrudeGeometry(forma, { depth: 16, bevelEnabled: false })
    .translate(0, 0, -8)
    .rotateY(Math.PI / 2);
  const LOMAS = [];
  for (let z = Z56 - 90; z > Z56 - 960; z -= A.lomaCada) {
    const m = malla(MOT, geoLoma, 0x8d6239, 0, 0, z);
    m.rotation.y = 0;
    LOMAS.push(z);
  }
  // banderitas y llantas a los lados
  for (let z = Z56 - 60; z > Z56 - 980; z -= 30)
    [-1, 1].forEach((q) => {
      cilindro(MOT, 0.05, 2.2, 0xeeeeee, q * 9.2, 1.1, z);
      caja(MOT, 0.03, 0.6, 0.9, (z / 30) % 2 ? 0xff1744 : 0x2979ff, q * 9.2, 1.9, z - 0.45);
      malla(MOT, new T.TorusGeometry(0.6, 0.28, 8, 14), 0x212121, q * 11, 0.3, z + 10).rotation.x =
        Math.PI / 2;
    });
  for (let i = 0; i < 8; i++) {
    // gradas con gente
    const g = new T.Group();
    for (let k = 0; k < 4; k++) caja(g, 14, 0.5, 1.4, 0x90a4ae, 0, 0.5 + k * 0.8, k * 1.4);
    for (let k = 0; k < 16; k++)
      caja(
        g,
        0.5,
        0.9,
        0.4,
        [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047][k % 4],
        -6.5 + (k % 8) * 1.8,
        1.4 + Math.floor(k / 8) * 1.6,
        0.3 + Math.floor(k / 8) * 2.8,
      );
    g.position.set(lado(i) * 22, 0, Z56 - 100 - i * 110);
    g.rotation.y = lado(i) > 0 ? DER : IZQ;
    MOT.add(g);
  }
  terminar(MOT);

  // ===================== ZONA 57 · ACANTILADOS =====================
  // A la derecha no hay suelo: el acantilado baja hasta el mar. Por eso el suelo normal se esconde en esta zona.
  const ACA = nuevaZona(57, "🌊 Acantilados", { suelo: 0x6f7d52, niebla: [80, 700] }, false);
  const Z57 = z0(57);
  portico(ACA, Z57 - 25, "🌊 ACANTILADOS · NO TE ACERQUÉS A LA ORILLA", "#37474f");
  plano(ACA, 1500, 1000, 0x6f7d52, -(7.5 + 750), Z57 - 500, 0.025); // suelo a la izquierda
  plano(ACA, 4, 1000, 0x8d8d84, 9.5, Z57 - 500, 0.03); // orilla de piedra a la derecha
  plano(ACA, 3000, 1000, 0x1565c0, 1500 + 11, Z57 - 500, -A.alturaAcantilado, {
    roughness: 0.2,
    metalness: 0.2,
  }); // el mar
  // la cara del acantilado (bajando) en pedazos irregulares
  for (let z = Z57 - 5; z > Z57 - 1000; z -= 20) {
    const p = caja(
      ACA,
      R(3, 8),
      A.alturaAcantilado,
      21,
      0x6d5f53,
      11.5 + R(0, 3),
      -A.alturaAcantilado / 2,
      z - 10,
    );
    p.rotation.y = R(-0.05, 0.05);
  }
  for (let z = Z57 - 5; z > Z57 - 1000; z -= 6)
    caja(ACA, 0.25, 0.4, 6, 0xb0bec5, 9, 0.75, z - 3, { metalness: 0.6 }); // baranda
  for (let z = Z57 - 5; z > Z57 - 1000; z -= 6) caja(ACA, 0.15, 0.8, 0.15, 0x78909c, 9, 0.4, z);
  // espuma abajo
  for (let z = Z57 - 30; z > Z57 - 990; z -= 40)
    malla(
      ACA,
      new T.CircleGeometry(R(4, 9), 12),
      0xffffff,
      18 + R(0, 6),
      -A.alturaAcantilado + 0.2,
      z,
    ).rotation.x = -Math.PI / 2;
  // pared de roca a la izquierda
  for (let z = Z57 - 5; z > Z57 - 1000; z -= 15) {
    const h = R(25, 70),
      p = caja(
        ACA,
        R(10, 20),
        h,
        16,
        [0x6d5f53, 0x7b6b5d, 0x5d5148][Math.floor(R(0, 3))],
        -18 - R(0, 6),
        h / 2,
        z - 7,
      );
    p.rotation.y = R(-0.15, 0.15);
  }
  // un faro
  {
    const g = new T.Group();
    for (let k = 0; k < 6; k++)
      cilindro(g, 2.2 - k * 0.15, 3, k % 2 ? 0xd32f2f : 0xffffff, 0, 1.5 + k * 3, 0);
    cilindro(g, 1.4, 2, 0xfff59d, 0, 19, 0, { emissive: 0xffee58, emissiveIntensity: 1.5 });
    g.position.set(60, -A.alturaAcantilado, Z57 - 520);
    ACA.add(g);
    cilindro(ACA, 14, A.alturaAcantilado, 0x5d5148, 60, -A.alturaAcantilado / 2 - 0.5, Z57 - 520);
  }
  terminar(ACA);

  // ===================== ZONA 58 · CAÑÓN DEL DESIERTO =====================
  const CAN = nuevaZona(58, "🏜 Cañón del desierto", { suelo: 0xb5683a, niebla: [60, 600] });
  const Z58 = z0(58),
    FIN = Z58 - 1000 + 120; // es la última zona: el escenario llega hasta FIN
  portico(CAN, Z58 - 25, "🏜 CAÑÓN DEL DESIERTO", "#bf360c");
  tierra(CAN, 58, 0xc08a5a, 880);
  const ROJOS = [0xb5562b, 0xc96b3c, 0xa4462a, 0xd9895a];
  for (let z = Z58 - 10; z > FIN; z -= 22)
    [-1, 1].forEach((q) => {
      const h = R(40, 90);
      for (let k = 0; k < 4; k++)
        caja(
          CAN,
          R(14, 22),
          h / 4,
          23,
          ROJOS[(k + Math.floor(-z / 22)) % 4],
          q * (30 + R(0, 8) + k * 1.5),
          h / 8 + (k * h) / 4,
          z - 11,
        );
    });
  for (let z = Z58 - 160; z > FIN + 60; z -= 260) {
    // arco de piedra sobre la carretera
    const a = malla(CAN, new T.TorusGeometry(26, 4, 8, 20, Math.PI), 0xa4462a, 0, 0, z);
    a.scale.set(1, 1.3, 1);
  }
  for (let i = 0; i < 40; i++) {
    const x = lado(i) * R(10, 26),
      z = Z58 - R(30, 860),
      h = R(2, 4.5);
    cilindro(CAN, 0.35, h, 0x2e7d32, x, h / 2, z);
    cilindro(CAN, 0.25, 1.4, 0x2e7d32, x + 0.7, h * 0.6, z).rotation.z = 0.9;
  }
  terminar(CAN);
  const zacates = [];
  for (let i = 0; i < 8; i++) {
    const m = new T.Mesh(compartir(new T.IcosahedronGeometry(0.9, 0)), mat(0xa1887f, { wireframe: true }));
    animados.add(m);
    zacates.push({ m, x: R(-30, 30), z: Z58 - R(50, 850), v: lado(i) * R(3, 7) });
  }

  // el motocross no tiene tráfico (las lomas atraviesan la carretera)
  const sinTraficoAntes = window.sinTrafico;
  window.sinTrafico = (uu) => (sinTraficoAntes && sinTraficoAntes(uu)) || (uu < Z56 && uu > Z56 - 1000);

  // ===================== TRÁFICO: buses y tanques en todas las zonas =====================
  const COLORES_BUS = [
    0xd32f2f, 0x1565c0, 0xfbc02d, 0x2e7d32, 0x6a1b9a, 0xef6c00, 0x00838f, 0xeceff1, 0x37474f, 0xc2185b,
  ];
  const crearBus = (c) => {
    const g = new T.Group();
    g.add(
      mm(2.6, 2.9, 11.4, c, 0, 1.85, 0),
      mm(2.64, 1, 9.8, 0x1d2733, 0, 2.5, 0.4, { metalness: 0.5, roughness: 0.2 }),
      mm(2.4, 1.3, 0.1, 0x1d2733, 0, 2.4, -5.72),
      mm(2.62, 0.25, 11.42, 0xffffff, 0, 1.2, 0),
      mm(2.3, 0.4, 0.1, 0x111111, 0, 3.05, -5.73),
    );
    wr(
      g,
      [
        [-1.15, -3.9],
        [1.15, -3.9],
        [-1.15, 3.6],
        [1.15, 3.6],
      ],
      0.55,
    );
    g.userData.hl = 5.8;
    return g;
  };
  const crearTanque = (c = 0x556b2f) => {
    const g = new T.Group();
    g.add(
      mm(3, 1, 6, c, 0, 1.1, 0),
      mm(2.6, 0.6, 1, c, 0, 1.2, -3.2),
      mm(2.2, 0.8, 2.6, c, 0, 2, 0.4),
      mm(0.3, 0.3, 3.8, 0x2f3a24, 0, 2.05, -2.6),
    );
    [-1, 1].forEach((q) => g.add(mm(0.8, 1, 6.2, 0x2b2b2b, q * 1.65, 0.55, 0)));
    g.userData.hl = 3.2;
    return g;
  };
  window.CREAR_TANQUE = crearTanque;
  const vehAntes = window.vehNuevo;
  window.vehNuevo = function (zz) {
    const r = Math.random();
    if (r < AT.buses) {
      const c = pk_(COLORES_BUS);
      return deModelo("bus-trafico" + c, () => crearBus(c));
    }
    if (r < AT.buses + AT.tanques) return deModelo("tanque-trafico", () => crearTanque());
    return vehAntes ? vehAntes(zz) : null;
  };

  // ===================== TANQUES EN TODO EL JUEGO =====================
  // a la orilla de la carretera, se mueven despacio, giran la torreta y disparan cañonazos
  const tanques = [];
  for (let i = 0; i < 6; i++) {
    const g = new T.Group(),
      cuerpo = crearTanque([0x556b2f, 0x6b6b47, 0x4b5320][i % 3]);
    // la torreta: aparte para que gire
    const torreta = new T.Group();
    torreta.add(mm(2.2, 0.8, 2.6, 0x4b5320, 0, 0, 0), mm(0.3, 0.3, 4, 0x2f3a24, 0, 0.05, -2.8));
    torreta.position.set(0, 2.2, 0.4);
    cuerpo.children.splice(2, 2); // sin la torreta fija
    g.add(cuerpo, torreta);
    g.visible = false;
    sc.add(g);
    tanques.push({ g, torreta, on: false, x: 0, z: 0, lado: 1, t: R(2, 6) });
  }
  const balas = [],
    avisos = [],
    fuegos = [];
  for (let i = 0; i < 6; i++) {
    const b = new T.Mesh(new T.SphereGeometry(0.4, 8, 6), new T.MeshBasicMaterial({ color: 0xffcc66 }));
    b.visible = false;
    sc.add(b);
    const av = new T.Mesh(
      new T.RingGeometry(3.5, 4.8, 20),
      new T.MeshBasicMaterial({ color: 0xff1744, transparent: true, opacity: 0.6, depthWrite: false }),
    );
    av.rotation.x = -Math.PI / 2;
    av.visible = false;
    sc.add(av);
    const f = new T.Sprite(
      new T.SpriteMaterial({
        map: llamaTex,
        color: 0xffa040,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    );
    sc.add(f);
    balas.push({ b, av, t: -1, x0: 0, z0: 0, x1: 0, z1: 0, dur: 1.4 });
    fuegos.push({ f, t: 0 });
  }
  const explotar = (x, z) => {
    const e = fuegos.find((q) => q.t <= 0) || fuegos[0];
    e.t = 1;
    e.f.position.set(x, 3, z);
    for (const c of cars)
      if (!c.vy && Math.hypot(c.x - x, c.z - z) < 8) {
        c.vy = R(10, 16);
        c.vx = Math.sign(c.x - x || 1) * R(4, 9);
        c.hit = 1;
      }
    if (state == "play" && Math.hypot(B.x - x, B.z - z) < 6 && B.y < 4)
      golpe(A.danioTanque, "💥 ¡Te cayó un cañonazo de un tanque!");
    if (Math.abs(B.z - z) < 70) shake = Math.max(shake, 0.4);
  };
  // dónde no van tanques: el motocross (56) y los lados con agua o acantilado
  const ladoPermitido = (zona) => (zona == 52 || zona == 57 ? -1 : zona == 56 || zona == 18 ? 0 : null);
  const ponerTanque = (t) => {
    const zz = B.z - R(120, 350),
      zona = zoneAt(zz - CZ),
      p = ladoPermitido(zona);
    if (p === 0) return (t.on = false);
    t.lado = p || (Math.random() < 0.5 ? -1 : 1);
    Object.assign(t, { on: true, x: t.lado * R(22, 45), z: zz, t: R(2, 5) });
    t.g.position.set(t.x, 0, t.z);
    t.g.rotation.y = Math.random() < 0.5 ? 0 : Math.PI;
    t.g.visible = true;
  };

  // ===================== CUADRO A CUADRO =====================
  let zAnt = null,
    reloj = 0,
    sobreLoma = false,
    caidaT = 0;
  const tickAntes = window.mundoTick;
  window.mundoTick = function (dt) {
    tickAntes(dt);
    reloj += dt;
    const reinicio = zAnt != null && Math.abs(B.z - zAnt) > 30;
    zAnt = B.z;
    const juega = state == "play" && !MONT.on;
    // ----- acantilados: sin suelo normal (se ve el mar allá abajo) -----
    if (enZona(57) && !MONT.on) ground.visible = false;
    if (juega && enZona(57) && B.x > 9.6 && !B.fl) {
      B.x = 8;
      B.v *= 0.3;
      if (caidaT <= 0) {
        caidaT = 2;
        golpe(A.danioAcantilado, "🌊😱 ¡Casi te caés por el acantilado! Te agarró la baranda");
      }
    }
    caidaT -= dt;
    // ----- motocross: las lomas te hacen saltar -----
    if (juega && enZona(56) && !B.fl) {
      const enLoma = LOMAS.some((z) => u() < z && u() > z - 9);
      if (enLoma && !B.bal && B.y < 0.3) {
        const k = LOMAS.find((z) => u() < z && u() > z - 9),
          s = (k - u()) / 8;
        B.y = Math.min(1, s) * A.altoLoma; // subiendo la loma
        sobreLoma = true;
      } else if (sobreLoma && !B.bal) {
        sobreLoma = false;
        if (Math.abs(B.v) > 8) {
          B.vy = 4 + Math.abs(B.v) * 0.32;
          B.bal = 1;
          B.truco = 1; // caer de un salto no daña
          cash += A.plataSalto;
          msg(`🏍💨 ¡SALTO! +₡${A.plataSalto} · apretá T para dar una voltereta`, 1400);
        } else B.y = 0;
      }
    }
    // ----- zacate seco rodando en el cañón -----
    if (enZona(58, 200))
      zacates.forEach((p) => {
        p.x += p.v * dt;
        if (Math.abs(p.x) > 32) p.v = -p.v;
        p.m.position.set(p.x, 0.9, p.z);
        p.m.rotation.z -= (p.v * dt) / 0.9;
      });
    // ----- tanques en todo el juego -----
    if (reinicio || !A.tanquesEnTodo || MONT.on || (window.MODO_TRANQUILO && MODO_TRANQUILO())) {
      tanques.forEach((t) => ((t.on = false), (t.g.visible = false)));
      balas.forEach((b) => ((b.t = -1), (b.b.visible = b.av.visible = false)));
    }
    if (A.tanquesEnTodo && juega && !(window.MODO_TRANQUILO && MODO_TRANQUILO())) {
      const n = Math.max(2, Math.round(A.tanques * Math.min(1, CALIDAD.efectos + 0.3)));
      tanques.forEach((t, i) => {
        if (i >= n) return;
        if (!t.on || t.z - B.z > 60) {
          t.g.visible = false;
          if (Math.random() < dt * 0.5) ponerTanque(t);
          return;
        }
        t.z += Math.cos(t.g.rotation.y) * -3 * dt; // avanzan despacio
        t.g.position.z = t.z;
        // la torreta apunta hacia la carretera, un poco adelante de vos
        const ang = Math.atan2(t.x - B.x, t.z - (B.z - 40));
        t.torreta.rotation.y = ang - t.g.rotation.y;
        t.t -= dt;
        if (t.t <= 0 && Math.abs(t.z - B.z) < 320) {
          t.t = R(A.tanqueDispara[0], A.tanqueDispara[1]);
          const b = balas.find((q) => q.t < 0);
          if (b) {
            const alCamino = Math.random() < A.alCamino,
              x1 = alCamino ? R(-7, 7) : -t.lado * R(15, 40),
              z1 = B.z - Math.max(30, B.v * 2) - R(0, 60);
            Object.assign(b, { t: 0, x0: t.x, z0: t.z, x1, z1 });
            b.b.visible = true;
            b.av.visible = alCamino;
            b.av.position.set(x1, 0.08, z1);
          }
        }
      });
    }
    balas.forEach((b) => {
      if (b.t < 0) return;
      if (state == "play") b.t += dt;
      const f = Math.min(1, b.t / b.dur);
      b.b.position.set(b.x0 + (b.x1 - b.x0) * f, 3 + Math.sin(f * Math.PI) * 25, b.z0 + (b.z1 - b.z0) * f);
      b.av.material.opacity = 0.35 + 0.3 * Math.sin(b.t * 16);
      if (f >= 1) {
        b.t = -1;
        b.b.visible = b.av.visible = false;
        explotar(b.x1, b.z1);
      }
    });
    fuegos.forEach((e) => {
      if (e.t <= 0) return;
      e.t -= dt * 1.5;
      e.f.scale.setScalar(5 + (1 - e.t) * 14);
      e.f.material.opacity = Math.max(0, e.t);
    });
  };
})();
