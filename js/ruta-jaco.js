// =====================================================================
// RUTA 655 · SAN JOSÉ → PLAYA JACÓ (zonas 61 a 69) y el BUS A JACÓ. Se carga después de js/desastres.js.
// La ruta de verdad mide unos 100 km (Ruta 27 hasta Orotina y después la Costanera Sur, Ruta 34).
// En el juego va en 9 km (cada zona es un pedazo de la ruta) en el mismo orden que en la vida real:
//   61 Terminal Atlántico Norte (San José) · 62 Paseo Colón y La Sabana · 63 Ruta 27: Escazú y Santa Ana
//   64 Ciudad Colón · 65 Atenas · 66 Orotina · 67 Puente del Río Tárcoles (¡cocodrilos!) · 68 Herradura
//   69 Playa Jacó
// Arriba dice cuántos km reales faltan para Jacó (aproximados). En los PEAJES hay que frenar para pagar.
// También: el MODO TRANQUILO (🌪 Apocalipsis: No) apaga la avalancha y todo lo que destruye, y los
// pasajeros caminan hasta el bus y se suben de uno en uno en cada parada.
// =====================================================================
(function () {
  // ----- modo tranquilo: sin apocalipsis no hay destrucción (lo usan los otros archivos) -----
  const selApo = document.getElementById("apo");
  window.MODO_TRANQUILO = () =>
    !!selApo &&
    selApo.value == "0" &&
    !(window.APOCALIPSIS && APOCALIPSIS.forzada) &&
    !(window.FIN_DEL_MUNDO && FIN_DEL_MUNDO.on);

  // ===================== EL BUS A JACÓ =====================
  // plateado con franjas naranja y amarillo, como los de la ruta a Playa Jacó
  SK.push({
    b: 0xa9aeb4,
    s: 0xff8f00,
    t: 0x1c2a4a,
    side: "SAN JOSÉ - PLAYA JACÓ · RUTA 655",
    bg: "#c9cdd2",
    fg: "#c62828",
    dest: "PLAYA JACÓ",
    fr: "SAN JOSÉ - JACÓ",
  });
  const N_JACO = VN.length;
  BUS_EXTRA[N_JACO] = SK.length - 1;
  PVS.push(PVS[0]);
  VN.push("Bus a Playa Jacó");
  // ----- carrocería de bus de turismo (se pone encima del bus normal solo con este vehículo) -----
  // más alto, ventanas negras grandes, trompa redondeada, espejos tipo "orejas" y llamas amarillas y
  // naranjas en los lados y atrás (dibujo propio, sin el nombre de ninguna empresa)
  {
    const kit = new T.Group(),
      PLATA = 0x9aa0a7,
      NEGRO_V = 0x12161c;
    const pz = (w, h, d, c, x, y, z, o = {}) => {
      const m = new T.Mesh(
        new T.BoxGeometry(w, h, d),
        new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.35, metalness: 0.55 }, o)),
      );
      m.position.set(x, y, z);
      m.castShadow = true;
      kit.add(m);
      return m;
    };
    pz(2.66, 1.55, 11.6, PLATA, 0, 1.0, 0.05); // falda plateada (tapa las franjas del bus normal)
    pz(2.68, 1.35, 10.6, NEGRO_V, 0, 2.45, 0.45, { roughness: 0.08, metalness: 0.3 }); // ventanas negras
    pz(2.6, 0.5, 11.4, PLATA, 0, 3.35, 0.1); // techo alto
    pz(2.3, 0.18, 9, 0xc3c8ce, 0, 3.66, 0.4); // tapa del techo
    pz(2.66, 1.2, 0.5, NEGRO_V, 0, 2.55, -5.55, { roughness: 0.05 }).rotation.x = -0.28; // parabrisas inclinado
    pz(2.62, 0.6, 0.6, PLATA, 0, 3.25, -5.45).rotation.x = -0.4; // visera redondeada
    pz(2.6, 0.35, 0.5, 0xd0d4d9, 0, 0.5, -5.85); // bómper
    [-1, 1].forEach((s) => {
      // espejos tipo "orejas"
      const brazo = pz(0.12, 0.12, 0.9, 0x222222, s * 1.55, 2.7, -5.8);
      brazo.rotation.y = s * 0.5;
      pz(0.12, 0.9, 0.35, 0x222222, s * 1.85, 2.4, -6.1);
      pz(0.5, 0.22, 0.06, 0xfff3c0, s * 0.95, 0.9, -5.86, { emissive: 0xfff3c0, emissiveIntensity: 0.6 }); // focos
      pz(0.06, 0.24, 11.4, 0xd32f2f, s * 1.34, 0.4, 0.05); // franja roja y blanca de abajo
    });
    // llamas dibujadas en un lienzo
    const llamas = (w, h, voltear) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const x = c.getContext("2d");
      const capa = (color, escala, desfase) => {
        x.fillStyle = color;
        x.beginPath();
        x.moveTo(0, h);
        const n = 7;
        for (let i = 0; i <= n; i++) {
          const px = (i / n) * w,
            alto = h * (0.25 + 0.65 * escala * (0.55 + 0.45 * Math.sin(i * 2.3 + desfase)));
          x.quadraticCurveTo(px - w / n / 2, h - alto * 0.4, px, h - alto);
          x.quadraticCurveTo(px + w / n / 3, h - alto * 0.5, px + w / n / 2, h * 0.8);
        }
        x.lineTo(w, h);
        x.closePath();
        x.fill();
      };
      capa("#e65100", 1, 0.3);
      capa("#ff9800", 0.8, 1.1);
      capa("#ffd600", 0.55, 2.0);
      const t = new T.CanvasTexture(c);
      if (voltear) {
        t.wrapS = T.RepeatWrapping;
        t.repeat.x = -1;
      }
      return t;
    };
    const lado = (s) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(11, 1.55),
        new T.MeshStandardMaterial({
          map: llamas(1024, 160, s < 0),
          transparent: true,
          roughness: 0.4,
          metalness: 0.2,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
      );
      m.position.set(s * 1.345, 1.05, 0.2);
      m.rotation.y = s * (Math.PI / 2);
      kit.add(m);
    };
    lado(1);
    lado(-1);
    const atras = new T.Mesh(
      new T.PlaneGeometry(2.6, 1.2),
      new T.MeshStandardMaterial({
        map: llamas(256, 120, false),
        transparent: true,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    atras.position.set(0, 1.0, 5.87);
    kit.add(atras);
    // rótulo de destino atrás y adelante
    const rot = (z, ry) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(2.2, 0.45),
        new T.MeshBasicMaterial({ map: S("PLAYA JACÓ", 512, 96, "#111", "#ffb020", 44) }),
      );
      m.position.set(0, 3.05, z);
      m.rotation.y = ry;
      kit.add(m);
    };
    rot(-5.86, Math.PI);
    rot(5.87, 0);
    kit.visible = false;
    body.add(kit);
    const setAntes = setVeh;
    setVeh = function (i) {
      setAntes(i);
      kit.visible = i == N_JACO;
    };
  }
  VI.push("🚌");
  TUN.push({});

  if (NZ <= 69) return;
  const { caja, cilindro, cartel, compartir, mat, fusionar, VIDRIO, DER, IZQ } = MUNDO;
  const z0 = (zona) => -zona * 1000;
  const lado = (i) => (i % 2 ? 1 : -1);
  // km reales (aproximados) desde San José al empezar cada zona, y el final en Jacó
  const KM = { 61: 0, 62: 2, 63: 7, 64: 18, 65: 32, 66: 52, 67: 72, 68: 86, 69: 94, 70: 100 };
  const NOMBRES = {
    61: "🚌 Terminal Atlántico Norte (San José)",
    62: "🏙 Paseo Colón y La Sabana",
    63: "🛣 Ruta 27 · Escazú y Santa Ana",
    64: "⛰ Ruta 27 · Ciudad Colón",
    65: "🌄 Ruta 27 · Atenas",
    66: "🍊 Ruta 27 · Orotina",
    67: "🐊 Costanera · Puente del Río Tárcoles",
    68: "🌊 Costanera · Herradura",
    69: "🏖 Playa Jacó",
  };
  const SUELO = {
    61: 0x555555,
    62: 0x4a7a3a,
    63: 0x4a7a3a,
    64: 0x477536,
    65: 0x557a35,
    66: 0x6b7536,
    67: 0x5f6838,
    68: 0x4a7a3a,
    69: 0xa88d58,
  };
  const G = new T.Group();
  W(G);
  const plano = (w, d, c, x, z, y = 0.03, o = {}) => {
    const m = new T.Mesh(
      compartir(new T.PlaneGeometry(w, d)),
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
    G.add(m);
    return m;
  };
  const malla = (geo, c, x, y, z, o) => {
    const m = new T.Mesh(compartir(geo), mat(c, o));
    m.position.set(x, y, z);
    m.castShadow = true;
    G.add(m);
    return m;
  };
  // rótulo verde de carretera
  const rotulo = (z, texto, x = 9.5) => {
    const g = new T.Group();
    [-2.6, 2.6].forEach((dx) => caja(g, 0.25, 6, 0.25, 0x9e9e9e, dx, 3, 0));
    cartel(g, texto, 6.4, 2.2, "#1b5e20", "#ffffff", 0, 6, 0.15);
    g.position.set(x, 0, z);
    g.rotation.y = 0;
    G.add(g);
  };
  const palmera = (x, z, h = 8) => {
    cilindro(G, 0.28, h, 0x8d6e63, x, h / 2, z);
    for (let i = 0; i < 7; i++) {
      const hj = caja(
        G,
        0.6,
        0.08,
        4.4,
        0x2e7d32,
        x + Math.cos(i * 0.9) * 1.8,
        h,
        z + Math.sin(i * 0.9) * 1.8,
      );
      hj.rotation.set(0.4, -i * 0.9 + Math.PI / 2, 0);
    }
  };
  const arbol = (x, z, r = 3) => {
    cilindro(G, 0.35, 4, 0x6d4c41, x, 2, z);
    const c = malla(new T.IcosahedronGeometry(1, 0), 0x3f8f3a, x, 4 + r * 0.6, z);
    c.scale.setScalar(r);
  };
  const edificio = (x, z, w, h, d, c) => {
    caja(G, w, h, d, c, x, h / 2, z);
    for (let y = 3; y < h - 1; y += 3.2) caja(G, w + 0.05, 1.2, d * 0.8, 0x9ec6e0, x, y, z, VIDRIO);
  };
  // peaje que atraviesa la carretera
  const PEAJES = [];
  const peaje = (z, nombre) => {
    caja(G, 32, 0.8, 8, 0x37474f, 0, 6.5, z);
    cartel(G, "PEAJE " + nombre.toUpperCase(), 14, 1.8, "#1565c0", "#ffffff", 0, 8, z + 4.1);
    for (let x = -12; x <= 12; x += 6) {
      caja(G, 1.4, 3, 2.4, 0xeceff1, x, 1.5, z);
      caja(G, 0.12, 0.12, 2.6, 0xd32f2f, x + 1.6, 1.1, z - 1); // aguja
    }
    PEAJES.push({ z, nombre, pagado: -1, lento: false });
  };

  for (let zona = 61; zona <= 69; zona++) {
    ZN.push(NOMBRES[zona]);
    CLIMA[zona] = { suelo: SUELO[zona], niebla: zona >= 67 ? [100, 700] : undefined };
    EXR.push([z0(zona), z0(zona) - 1000]);
    EXRL.push([z0(zona), z0(zona) - 1000]);
    [-1, 1].forEach((q) =>
      plano(1500, 1000, SUELO[zona], q * (7.5 + 750), z0(zona) - 500, 0.025, {
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    // rótulo de cuánto falta para Jacó al empezar cada zona
    if (zona > 61) rotulo(z0(zona) - 30, `JACÓ ${KM[70] - KM[zona]} km`);
  }
  const Z = (zona, m) => z0(zona) - m;

  // ----- 61 · Terminal Atlántico Norte -----
  {
    caja(G, 40, 9, 120, 0xe0e0e0, 34, 4.5, Z(61, 160));
    caja(G, 42, 0.8, 124, 0x1565c0, 34, 9.2, Z(61, 160));
    cartel(G, "TERMINAL ATLÁNTICO NORTE", 30, 3.4, "#0d47a1", "#ffffff", 13.9, 7, Z(61, 160), IZQ);
    cartel(
      G,
      "SAN JOSÉ · BUSES A JACÓ · SAN CARLOS · MONTEVERDE",
      30,
      1.6,
      "#ffffff",
      "#0d47a1",
      13.9,
      3.6,
      Z(61, 160),
      IZQ,
    );
    for (let i = 0; i < 5; i++) {
      // buses parqueados en los andenes
      const z = Z(61, 120) - i * 18;
      caja(G, 3, 3.4, 12.5, i % 2 ? 0xc9cdd2 : 0xeceff1, 22, 1.9, z);
      caja(G, 3.05, 1.2, 10, 0x1c2a4a, 22, 2.6, z);
      caja(G, 3.06, 0.4, 12.5, i % 2 ? 0xff8f00 : 0x1565c0, 22, 1.2, z);
    }
    for (let i = 0; i < 12; i++)
      edificio(
        -R(24, 70),
        Z(61, 40 + i * 80),
        R(14, 24),
        R(12, 40),
        R(14, 24),
        pk_([0xb0bec5, 0xd7ccc8, 0xcfd8dc, 0xffccbc]),
      );
    for (let i = 0; i < 8; i++)
      edificio(
        R(60, 90),
        Z(61, 300 + i * 85),
        R(14, 24),
        R(12, 34),
        R(14, 24),
        pk_([0xb0bec5, 0xd7ccc8, 0xcfd8dc]),
      );
  }
  // ----- 62 · Paseo Colón y La Sabana -----
  {
    for (let i = 0; i < 10; i++)
      edificio(
        -R(24, 60),
        Z(62, 30 + i * 45),
        R(12, 20),
        R(10, 30),
        R(12, 20),
        pk_([0xb0bec5, 0xffe0b2, 0xcfd8dc]),
      );
    rotulo(Z(62, 60), "PASEO COLÓN", -9.5);
    // el parque La Sabana a la derecha: zacate, árboles, lago y el estadio
    plano(400, 520, 0x5f9e4a, 210, Z(62, 680), 0.03);
    for (let i = 0; i < 40; i++) arbol(R(14, 180), Z(62, R(480, 980)), R(2, 4));
    malla(new T.CircleGeometry(30, 24), 0x4fa3c7, 120, 0.06, Z(62, 760)).rotation.x = -Math.PI / 2;
    malla(new T.CylinderGeometry(55, 60, 22, 28, 1, true), 0xeceff1, 260, 11, Z(62, 860), {
      side: T.DoubleSide,
    });
    cartel(G, "PARQUE METROPOLITANO LA SABANA", 20, 2, "#2e7d32", "#ffffff", 12, 3, Z(62, 500), IZQ);
  }
  // ----- 63 a 66 · Ruta 27 -----
  peaje(Z(63, 420), "Escazú");
  peaje(Z(64, 380), "Ciudad Colón");
  peaje(Z(65, 520), "Atenas");
  peaje(Z(66, 300), "San Rafael");
  rotulo(Z(63, 700), "SANTA ANA");
  rotulo(Z(64, 700), "CIUDAD COLÓN");
  rotulo(Z(65, 160), "ATENAS · MEJOR CLIMA DEL MUNDO");
  rotulo(Z(66, 600), "OROTINA");
  for (let zona = 63; zona <= 66; zona++)
    for (let i = 0; i < 30; i++) arbol(lado(i) * R(16, 120), Z(zona, R(20, 980)), R(2.5, 5));
  for (let i = 0; i < 6; i++)
    edificio(lado(i) * R(30, 60), Z(63, 60 + i * 50), R(14, 22), R(14, 36), R(14, 22), 0xeceff1); // Escazú
  // cerros de Atenas
  [
    [-260, Z(65, 400), 170, 140],
    [300, Z(65, 700), 200, 160],
    [-320, Z(64, 600), 180, 120],
  ].forEach(([x, z, r, h]) => malla(new T.ConeGeometry(r, h, 18), 0x5e8f45, x, h / 2, z));
  // ventas de frutas en Orotina
  for (let i = 0; i < 6; i++) {
    const z = Z(66, 640 + i * 40);
    caja(G, 4, 0.2, 3, 0x8d6e63, 13, 1, z);
    caja(G, 4.4, 0.15, 3.4, pk_([0xff7043, 0x43a047, 0xfdd835]), 13, 2.8, z);
    [-1, 1].forEach((d) => caja(G, 0.15, 2.8, 0.15, 0x5d4037, 13 + d * 1.9, 1.4, z));
    for (let k = 0; k < 6; k++)
      malla(
        new T.SphereGeometry(0.3, 8, 6),
        pk_([0xff9800, 0xffeb3b, 0x8bc34a, 0xe53935]),
        12 + k * 0.4,
        1.3,
        z + R(-1, 1),
      );
  }
  cartel(G, "FRUTAS DE OROTINA · MANGOS · SANDÍAS", 12, 1.6, "#2e7d32", "#ffffff", 11, 4, Z(66, 700), IZQ);
  // ----- 67 · Puente del Río Tárcoles -----
  const ZP = Z(67, 500);
  plano(1500, 60, 0x3f5f48, 0, ZP, 0.08, { roughness: 0.3 }); // el río
  [-1, 1].forEach((s) => {
    caja(G, 1, 1.3, 64, 0xb0bec5, s * 8, 0.65, ZP);
    for (let i = 0; i < 8; i++) caja(G, 0.3, 1.2, 0.3, 0x9e9e9e, s * 8, 0.6, ZP - 30 + i * 8.6);
  });
  caja(G, 16, 1.5, 64, 0x9e9e9e, 0, -0.8, ZP); // el puente
  for (let i = 0; i < 4; i++)
    plano(R(20, 40), R(8, 14), 0xc2a878, lado(i) * R(25, 80), ZP + R(-15, 15), 0.09); // bancos de arena
  cartel(
    G,
    "PUENTE RÍO GRANDE DE TÁRCOLES · ¡NO SE ASOME! 🐊",
    22,
    2,
    "#1b5e20",
    "#ffffff",
    9.5,
    4,
    ZP + 36,
    IZQ,
  );
  rotulo(Z(67, 60), "COSTANERA SUR · RUTA 34");
  // gente viendo los cocodrilos
  for (let i = 0; i < 8; i++) {
    const g = new T.Group();
    caja(g, 0.5, 0.8, 0.3, pk_([0x1565c0, 0xc62828, 0xfdd835, 0x2e7d32]), 0, 1.0, 0);
    caja(g, 0.35, 0.35, 0.35, 0xf1c27d, 0, 1.6, 0);
    caja(g, 0.4, 0.6, 0.25, 0x263238, 0, 0.3, 0);
    g.position.set(8.8, 0, ZP - 20 + i * 5);
    G.add(g);
  }
  // ----- 68 · Herradura -----
  plano(1400, 1000, 0x1e88c7, 760, Z(68, 500), 0.04, { roughness: 0.2 });
  plano(30, 1000, 0xd9c08a, 45, Z(68, 500), 0.035);
  for (let i = 0; i < 30; i++) palmera(i % 3 ? R(14, 50) : -R(14, 60), Z(68, R(20, 980)), R(7, 10));
  rotulo(Z(68, 500), "HERRADURA · JACÓ 8 km");
  // ----- 69 · Playa Jacó -----
  plano(1400, 1000, 0x1e88c7, 790, Z(69, 500), 0.04, { roughness: 0.2 });
  plano(60, 1000, 0xe6d3a3, 60, Z(69, 500), 0.035);
  for (let i = 0; i < 26; i++) palmera(R(14, 80), Z(69, R(20, 980)), R(7, 10));
  for (let i = 0; i < 14; i++) {
    // tablas de surf paradas en la arena
    const t = caja(
      G,
      0.6,
      2.4,
      0.12,
      pk_([0xff7043, 0x29b6f6, 0xffee58, 0xec407a]),
      R(30, 80),
      1.2,
      Z(69, R(40, 900)),
    );
    t.rotation.y = R(0, 3);
  }
  for (let i = 0; i < 16; i++)
    edificio(
      -R(20, 50),
      Z(69, 30 + i * 60),
      R(8, 14),
      R(5, 12),
      R(8, 12),
      pk_([0xffcc80, 0x80deea, 0xf48fb1, 0xfff59d, 0xa5d6a7]),
    );
  {
    const g = new T.Group();
    [-9.5, 9.5].forEach((x) => caja(g, 0.7, 7.6, 0.7, 0x8d6e63, x, 3.8, 0));
    caja(g, 19.6, 0.8, 0.8, 0x8d6e63, 0, 7.6, 0);
    cartel(g, "🏖 BIENVENIDOS A PLAYA JACÓ 🌴", 18.2, 2.3, "#ff7043", "#ffffff", 0, 9.2, 0.45);
    cartel(g, "🏖 BIENVENIDOS A PLAYA JACÓ 🌴", 18.2, 2.3, "#ff7043", "#ffffff", 0, 9.2, -0.45, Math.PI);
    g.position.set(0, 0, Z(69, 25));
    G.add(g);
  }
  caja(G, 30, 6, 40, 0xffe0b2, -30, 3, Z(69, 600));
  cartel(G, "TERMINAL DE BUSES DE JACÓ", 18, 2.2, "#c62828", "#ffffff", -14.9, 4.5, Z(69, 600), DER);
  G.add(fusionar(new T.Group().add(...G.children)));
  congelar(G, new Set());
  chunks.forEach(scatter);

  // ----- los cocodrilos (se mueven un poquito) -----
  const cocodrilos = [];
  for (let i = 0; i < 9; i++) {
    const g = new T.Group();
    caja(g, 1, 0.45, 3.2, 0x3e5b2f, 0, 0.25, 0);
    caja(g, 0.6, 0.3, 1.4, 0x3e5b2f, 0, 0.2, -2.2); // trompa
    const cola = caja(g, 0.5, 0.3, 2.4, 0x34502a, 0, 0.2, 2.6);
    [-0.6, 0.6].forEach((x) => [-0.9, 0.9].forEach((z) => caja(g, 0.3, 0.2, 0.4, 0x34502a, x, 0.1, z)));
    g.scale.setScalar(R(1.1, 1.8));
    g.userData.cola = cola;
    g.userData.base = { x: lado(i) * R(14, 70), z: ZP + R(-18, 18), ry: R(0, 6) };
    W(g);
    cocodrilos.push(g);
  }

  // ===================== PASAJEROS CAMINANDO A LA PUERTA =====================
  const N_GENTE = 12,
    gente = [];
  const COL = [0x1565c0, 0xc62828, 0x2e7d32, 0xf9a825, 0x6a1b9a, 0xef6c00, 0x00838f, 0xad1457];
  for (let i = 0; i < N_GENTE; i++) {
    const g = new T.Group();
    caja(g, 0.5, 0.8, 0.3, COL[i % COL.length], 0, 1.0, 0);
    caja(g, 0.35, 0.35, 0.35, 0xf1c27d, 0, 1.6, 0);
    caja(g, 0.18, 0.6, 0.18, 0x263238, -0.12, 0.3, 0);
    caja(g, 0.18, 0.6, 0.18, 0x263238, 0.12, 0.3, 0);
    g.visible = false;
    sc.add(g);
    gente.push(g);
  }

  // ===================== CUADRO A CUADRO =====================
  const hud = document.createElement("div");
  hud.id = "rutaJaco";
  document.body.appendChild(hud);
  let reloj = 0,
    llego = -1,
    zAnt = null;
  const tickAntes = window.mundoTick;
  window.mundoTick = function (dt) {
    tickAntes(dt);
    reloj += dt;
    const juega = state == "play" && !MONT.on,
      u = B.z - CZ,
      zona = Math.floor(-u / 1000);
    // ----- en la ruta: cuántos km reales faltan -----
    const enRuta = juega && zona >= 61 && zona <= 69;
    hud.style.display = enRuta ? "block" : "none";
    if (enRuta) {
      const f = (-u - zona * 1000) / 1000,
        km = KM[zona] + (KM[zona + 1] - KM[zona]) * f;
      hud.textContent = `🚌 Ruta 655 · San José → Playa Jacó · faltan ${Math.max(0, Math.round(100 - km))} km`;
      if (zona == 69 && f > 0.6 && llego != cyc) {
        llego = cyc;
        cash += 20000;
        msg("🏖🎉 ¡Llegaste a Playa Jacó! Terminaste la Ruta 655 · +₡20 000", 4500);
      }
    }
    // ----- peajes: hay que frenar para pagar -----
    if (juega)
      PEAJES.forEach((p) => {
        const d = u - p.z; // positivo: todavía no llegás
        if (d < 25 && d > -3 && Math.abs(B.v) < 2) p.lento = true;
        if (d < -3 && p.pagado != cyc && d > -40) {
          p.pagado = cyc;
          if (p.lento) {
            cash = Math.max(0, cash - 850);
            msg(`🧾 Pagaste el peaje de ${p.nombre} · −₡850`, 2000);
          } else {
            cash = Math.max(0, cash - 3000);
            msg(`🚨 ¡Te volaste el peaje de ${p.nombre} sin pagar! Multa −₡3000 (frená en el peaje)`, 2800);
          }
          p.lento = false;
        }
        if (d > 60) p.lento = false;
      });
    // ----- cocodrilos -----
    if (zona == 67 || zona == 66 || zona == 68)
      cocodrilos.forEach((g, i) => {
        const b = g.userData.base;
        g.position.set(b.x + Math.sin(reloj * 0.2 + i) * 2, 0.1, b.z + Math.cos(reloj * 0.15 + i) * 2);
        g.rotation.y = b.ry + Math.sin(reloj * 0.3 + i) * 0.4;
        g.userData.cola.rotation.y = Math.sin(reloj * 2 + i) * 0.4;
      });
    // ----- los pasajeros caminan desde la parada hasta la puerta del bus -----
    const s = typeof stop != "undefined" && stop;
    if (s && s.subiendo && juega) {
      gente.forEach((g, i) => {
        const turno = i,
          visible = i < s.sub && turno >= Math.floor(s.subidos) - 0.01 && turno < s.sub;
        g.visible = visible && i < Math.floor(s.subidos) + 3; // los que vienen caminando
        if (!g.visible) return;
        const k = Math.max(0, Math.min(1, s.subidos - i + 1)); // 0 = en la parada, 1 = en la puerta
        const x0 = 8.6,
          z0_ = s.z + (i % 4) * 1.2 - 2,
          x1 = B.x + PV.hw + 0.3,
          z1 = B.z - PV.hl * 0.7;
        g.position.set(x0 + (x1 - x0) * k, 0, z0_ + (z1 - z0_) * k);
        g.rotation.y = Math.atan2(x1 - x0, z1 - z0_);
      });
    } else gente.forEach((g) => (g.visible = false));
    if (zAnt != null && Math.abs(B.z - zAnt) > 30) llego = -1;
    zAnt = B.z;
  };
})();
