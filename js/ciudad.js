// =====================================================================
// CIUDAD LIBRE (estilo Brookhaven + GTA). Se carga al final de todo.
// Un modo aparte: en el menú, el botón "🏙 CIUDAD LIBRE". Tiene su propia escena y su propio bucle;
// el juego de la carretera queda igual. Busca estos títulos con Ctrl+F:
//   MAPA            · la cuadrícula de calles y qué hay en cada cuadra (LUGARES)
//   EDIFICIOS       · edificios de varios pisos que se pueden quemar y se caen piso por piso
//   PERSONAJE       · tu personaje (colores en "Mi personaje"), caminar, correr, saltar, hambre
//   VEHÍCULOS       · carros, buses, moto, el crawler verde, la policía; subirse y bajarse con E
//   TRÁFICO         · los carros que andan solos y la presa en la salida a la carretera
//   MI CASA         · entrar a tu casa, comer en la refri, dormir
//   ASALTOS         · asaltar la tienda y el banco; estrellas de buscado y la policía te persigue
//   FUEGO           · F cerca de un edificio: se quema, llegan los bomberos y se derrumba
//   CONSTRUIR       · B: poner paredes, casitas, rampas y torres (cuestan plata)
//   EMPRESA         · sos el jefe de la empresa de buses: comprás buses y ganás plata sola
//   CARRERAS        · la bandera de carreras: 8 puntos por la ciudad contra 3 rivales
//   ROCK BOUNCER    · el concurso obligatorio de freestyle con el crawler verde en la arena de piedras
// Teclas: ↑↓←→ o WASD mover · Shift correr · Espacio saltar · E acción (subirse, entrar, asaltar…)
//         F prender fuego · B construir (1-4 la pieza, E poner) · T voltereta con el crawler · Esc menú
// =====================================================================
(function () {
  const { caja, cilindro, cartel, compartir, mat, humoTex, llamaTex } = MUNDO;
  const $c = (id) => document.getElementById(id);
  const CI = { on: false };
  window.CIUDAD = CI;

  // ===================== ESCENA PROPIA =====================
  const CS = new T.Scene();
  CS.background = new T.Color(0x8fc8f0);
  CS.fog = new T.Fog(0x8fc8f0, 120, 620);
  const CC = new T.PerspectiveCamera(62, innerWidth / innerHeight, 0.3, 1500);
  addEventListener("resize", () => {
    CC.aspect = innerWidth / innerHeight;
    CC.updateProjectionMatrix();
  });
  CS.add(new T.HemisphereLight(0xdfefff, 0x4a5a3a, 0.42));
  const sol = new T.DirectionalLight(0xfff3dd, 0.65);
  sol.position.set(120, 200, 80);
  CS.add(sol);
  const piso = new T.Mesh(
    new T.PlaneGeometry(2400, 2400),
    new T.MeshStandardMaterial({ color: 0x3f7a33, roughness: 1 }),
  );
  piso.rotation.x = -Math.PI / 2;
  piso.position.y = -0.2; // un poquito abajo de las calles para que no parpadee (z-fighting) en ningún celular
  CS.add(piso);

  // ===================== MAPA =====================
  // calles cada 80 m (de -240 a 240); las cuadras quedan en el medio (66 m de lado)
  const CALLES = [-240, -160, -80, 0, 80, 160, 240],
    ANCHO = 14,
    CUADRA = (i) => -200 + i * 80; // centro de la cuadra i (0 a 5)
  const asfalto = new T.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.95 }),
    acera = new T.MeshStandardMaterial({ color: 0x8d8d88, roughness: 0.9 });
  CALLES.forEach((c) => {
    [
      [520 + ANCHO, ANCHO, 0, c],
      [ANCHO, 520 + ANCHO, c, 0],
    ].forEach(([w, d, x, z]) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, d), asfalto);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.02, z);
      CS.add(m);
    });
    for (let k = -250; k < 250; k += 10) {
      caja(CS, 0.3, 0.02, 4, 0xffffff, c, 0.04, k + 5);
      caja(CS, 4, 0.02, 0.3, 0xffffff, k + 5, 0.04, c);
    }
  });
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++) {
      const a = new T.Mesh(new T.BoxGeometry(66, 0.25, 66), acera);
      a.position.set(CUADRA(i), 0.12, CUADRA(j));
      CS.add(a);
    }
  // salida a la carretera: sale por el este por la calle z = 0
  const SALIDA = { x0: 247, x1: 560, z: 0 };
  {
    const m = new T.Mesh(new T.PlaneGeometry(SALIDA.x1 - SALIDA.x0, 18), asfalto);
    m.rotation.x = -Math.PI / 2;
    m.position.set((SALIDA.x0 + SALIDA.x1) / 2, 0.02, 0);
    CS.add(m);
    for (let x = SALIDA.x0; x < SALIDA.x1; x += 10) caja(CS, 4, 0.02, 0.3, 0xffd600, x, 0.04, 0);
    const g = new T.Group();
    [-10, 10].forEach((z) => caja(g, 0.6, 7, 0.6, 0x8a8f94, 0, 3.5, z));
    caja(g, 0.8, 0.8, 21, 0x8a8f94, 0, 7, 0);
    cartel(g, "➡ SALIDA A LA CARRETERA", 18, 2.2, "#1b5e20", "#ffffff", -0.45, 8.6, 0, -Math.PI / 2);
    g.position.set(300, 0, 0);
    CS.add(g);
  }

  const colisiones = []; // cajas que no se pueden atravesar: { x0, x1, z0, z1, on, alto }
  const tapa = (x, z, w, d, alto = 20, extra = {}) => {
    const c = Object.assign(
      { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, on: true, alto },
      extra,
    );
    colisiones.push(c);
    return c;
  };
  // vestimentas: casual · elegante (saco y corbata) · gala (esmoquin, corbatín y sombrero de copa)
  // · vestido · chofer (uniforme con gorra) · deportivo (sudadera con rayas y gorra)
  const persona = (ropa, piel = 0xf1c27d, pelo = 0x3e2723, pantalon = 0x263238, traje = "casual") => {
    if (traje == "elegante" || traje == "gala") pantalon = ropa;
    if (traje == "chofer") ((ropa = 0x90caf9), (pantalon = 0x1a237e));
    const g = new T.Group(),
      cuerpo = caja(g, 0.6, 0.8, 0.34, ropa, 0, 1.15, 0);
    caja(g, 0.42, 0.42, 0.42, piel, 0, 1.8, 0);
    caja(g, 0.46, 0.14, 0.46, pelo, 0, 2.05, 0);
    if (traje == "elegante" || traje == "gala") {
      caja(g, 0.2, 0.62, 0.02, 0xffffff, 0, 1.24, -0.18); // camisa blanca
      if (traje == "elegante")
        caja(g, 0.08, 0.5, 0.03, 0xc62828, 0, 1.2, -0.2); // corbata
      else {
        caja(g, 0.2, 0.08, 0.04, 0x111111, 0, 1.5, -0.2); // corbatín
        caja(g, 0.5, 0.05, 0.5, 0x111111, 0, 2.12, 0); // sombrero de copa
        caja(g, 0.34, 0.4, 0.34, 0x111111, 0, 2.34, 0);
      }
      [-1, 1].forEach((s) => caja(g, 0.05, 0.4, 0.02, 0xffd54f, s * 0.22, 1.3, -0.18)); // botones dorados del saco
    } else if (traje == "vestido") {
      const falda = new T.Mesh(compartir(new T.CylinderGeometry(0.32, 0.55, 0.75, 12)), mat(ropa));
      falda.position.y = 0.55;
      g.add(falda);
      caja(g, 0.62, 0.08, 0.36, 0xffffff, 0, 0.92, 0); // cinturón
      caja(g, 0.5, 0.3, 0.5, pelo, 0, 1.75, 0.12); // pelo largo
    } else if (traje == "chofer") {
      caja(g, 0.5, 0.12, 0.5, 0x1a237e, 0, 2.08, 0); // gorra
      caja(g, 0.46, 0.04, 0.22, 0x111111, 0, 2.03, -0.3); // visera
      caja(g, 0.12, 0.1, 0.02, 0xffd54f, 0.16, 1.35, -0.18); // placa de la empresa
      caja(g, 0.06, 0.5, 0.03, 0x1a237e, 0, 1.2, -0.18);
    } else if (traje == "deportivo") {
      caja(g, 0.48, 0.1, 0.48, ropa, 0, 2.1, 0);
      caja(g, 0.4, 0.04, 0.2, ropa, 0, 2.08, 0.32); // gorra para atrás
    }
    const pieI = new T.Group(),
      pieD = new T.Group(),
      brI = new T.Group(),
      brD = new T.Group();
    caja(pieI, 0.22, 0.75, 0.24, pantalon, 0, -0.37, 0);
    caja(pieD, 0.22, 0.75, 0.24, pantalon, 0, -0.37, 0);
    caja(brI, 0.18, 0.7, 0.2, traje == "vestido" ? piel : ropa, 0, -0.33, 0);
    caja(brD, 0.18, 0.7, 0.2, traje == "vestido" ? piel : ropa, 0, -0.33, 0);
    if (traje == "deportivo")
      [pieI, pieD, brI, brD].forEach((p) => caja(p, 0.03, 0.66, 0.21, 0xffffff, 0.1, -0.33, 0)); // rayas blancas
    if (traje == "vestido") [pieI, pieD].forEach((p) => (p.children[0].material = mat(piel)));
    caja(pieI, 0.24, 0.12, 0.34, 0x111111, 0, -0.74, -0.05); // zapatos
    caja(pieD, 0.24, 0.12, 0.34, 0x111111, 0, -0.74, -0.05);
    pieI.position.set(-0.15, 0.75, 0);
    pieD.position.set(0.15, 0.75, 0);
    brI.position.set(-0.42, 1.52, 0);
    brD.position.set(0.42, 1.52, 0);
    g.add(pieI, pieD, brI, brD);
    g.userData = { pieI, pieD, brI, brD, cuerpo };
    return g;
  };
  const caminar = (g, fase, k) => {
    const u = g.userData,
      a = Math.sin(fase) * 0.7 * k;
    u.pieI.rotation.x = a;
    u.pieD.rotation.x = -a;
    u.brI.rotation.x = -a;
    u.brD.rotation.x = a;
  };

  // ===================== EDIFICIOS =====================
  // cada edificio es una pila de pisos; si se quema, los pisos se ponen negros y se caen de arriba para abajo
  const EDIF = [];
  const COL_ED = [0xd7ccc8, 0xb0bec5, 0xffe0b2, 0xc5cae9, 0xdcedc8, 0xf8bbd0, 0xcfd8dc];
  const edificio = (x, z, w, d, pisos, color, nombre) => {
    const g = new T.Group(),
      lista = [];
    for (let p = 0; p < pisos; p++) {
      const piso_ = new T.Group();
      const m = caja(piso_, w, 3.4, d, color, 0, 1.7, 0);
      m.material = m.material.clone();
      const v = [];
      for (let k = -w / 2 + 2; k < w / 2 - 1; k += 3.2)
        [-1, 1].forEach((s) => {
          const vv = caja(piso_, 1.8, 1.4, 0.1, 0x9ec6e0, k, 1.9, s * (d / 2 + 0.02));
          vv.material = vv.material.clone();
          v.push(vv);
        });
      piso_.position.y = p * 3.4;
      g.add(piso_);
      lista.push({ g: piso_, m, v });
    }
    const techo = caja(g, w + 0.4, 0.5, d + 0.4, 0x616161, 0, pisos * 3.4 + 0.25, 0);
    if (nombre) cartel(g, nombre, Math.min(w - 1, 16), 2, "#263238", "#ffffff", 0, 4.2, d / 2 + 0.25);
    g.position.set(x, 0.25, z);
    CS.add(g);
    const e = {
      g,
      pisos: lista,
      x,
      z,
      w,
      d,
      alto: pisos * 3.4,
      fuego: -1,
      caido: 0,
      col: tapa(x, z, w, d, pisos * 3.4),
      nombre,
      techo,
      color,
      base: pisos,
    };
    EDIF.push(e);
    return e;
  };

  // ===================== LUGARES =====================
  const L = {}; // los lugares importantes: L.plantel, L.casa, L.tienda…
  const marcador = (x, z, color) => {
    const m = new T.Mesh(
      new T.CylinderGeometry(1.4, 1.4, 0.1, 20),
      new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.6 }),
    );
    m.position.set(x, 0.3, z);
    CS.add(m);
    return m;
  };
  // (0,0) plantel de la empresa: muro alrededor, un portón que se abre solo y adentro todos los buses
  const PORTON = { x: CUADRA(0), z: CUADRA(0) + 33, abre: 0, hojas: [] };
  {
    const x = CUADRA(0),
      z = CUADRA(0);
    caja(CS, 64, 0.05, 64, 0x4a4a4a, x, 0.27, z);
    // muro (con el hueco del portón adelante)
    const muro = (mx, mz, w, d) => {
      caja(CS, w, 3.2, d, 0xd7ccc8, mx, 1.6, mz);
      caja(CS, w + 0.1, 0.25, d + 0.1, 0xa1887f, mx, 3.3, mz);
      tapa(mx, mz, w, d, 3.2);
    };
    muro(x, z - 32.5, 65, 0.6);
    muro(x - 32.5, z, 0.6, 65);
    muro(x + 32.5, z, 0.6, 65);
    muro(x - 20.5, z + 32.5, 24, 0.6);
    muro(x + 20.5, z + 32.5, 24, 0.6);
    // las columnas y el rótulo encima del portón
    [-8.8, 8.8].forEach((dx) => caja(CS, 1.2, 6.5, 1.2, 0x8d6e63, x + dx, 3.25, z + 32.5));
    caja(CS, 18.8, 1.6, 0.8, 0x0d47a1, x, 6.9, z + 32.5);
    cartel(CS, "PLANTEL · AUTOTRANSPORTES DESAMPARADOS", 17, 1.4, "#0d47a1", "#ffffff", x, 6.9, z + 32.95);
    // dos hojas de portón de barrotes que se corren a los lados
    [-1, 1].forEach((s_) => {
      const h = new T.Group();
      caja(h, 8, 0.25, 0.15, 0x37474f, 0, 2.8, 0);
      caja(h, 8, 0.25, 0.15, 0x37474f, 0, 0.4, 0);
      for (let k = -3.8; k <= 3.8; k += 0.55) caja(h, 0.1, 2.6, 0.1, 0x455a64, k, 1.6, 0);
      h.position.set(x + s_ * 4, 0.25, z + 32.5);
      CS.add(h);
      PORTON.hojas.push({ h, s: s_ });
    });
    PORTON.col = tapa(x, z + 32.5, 16, 0.6, 3);
    const of = edificio(x - 22, z - 24, 18, 14, 2, 0xfafafa, "🚌 OFICINA · MI EMPRESA");
    of.noQuemar = true;
    L.oficina = { x: x - 22, z: z - 15.5, txt: "E: entrar a la oficina de tu empresa" };
    marcador(L.oficina.x, L.oficina.z, 0x2196f3);
    L.plantel = { x: x + 2, z: z + 24 };
  }
  // (1,0) mi casa
  {
    const x = CUADRA(1),
      z = CUADRA(0) + 4;
    const g = new T.Group();
    caja(g, 16, 3.4, 12, 0xf7f7f2, 0, 1.7, 0);
    caja(g, 16, 3.2, 12, 0xf7f7f2, 0, 5, 0);
    const t = new T.Shape();
    t.moveTo(-8.6, 0);
    t.lineTo(8.6, 0);
    t.lineTo(0, 3.6);
    const techo = new T.Mesh(
      new T.ExtrudeGeometry(t, { depth: 13, bevelEnabled: false }).translate(0, 0, -6.5),
      mat(0xc62828),
    );
    techo.position.y = 6.6;
    g.add(techo);
    caja(g, 1.6, 2.6, 0.2, 0x6d4c41, 0, 1.3, 6.05);
    [-5, 5].forEach((k) => [1.9, 5.1].forEach((y) => caja(g, 2.4, 1.5, 0.12, 0x9ec6e0, k, y, 6.02)));
    cartel(g, "🏠 MI CASA", 5, 1.2, "#c62828", "#ffffff", 0, 3.1, 6.2);
    g.position.set(x, 0.25, z);
    CS.add(g);
    tapa(x, z, 16, 12, 8);
    L.casa = { x, z: z + 7.6, txt: "E: entrar a tu casa" };
    marcador(L.casa.x, L.casa.z, 0x4caf50);
  }
  // (2,0) tienda · (3,1) banco · (2,2) comisaría · (3,3) bomberos · (4,0) gasolinera
  const negocio = (i, j, w, d, color, nombre, clave, txt, colorMarca) => {
    const x = CUADRA(i),
      z = CUADRA(j);
    const e = edificio(x, z, w, d, 1, color, nombre);
    L[clave] = { x, z: z + d / 2 + 2, txt, e };
    marcador(L[clave].x, L[clave].z, colorMarca);
    return e;
  };
  negocio(
    2,
    0,
    22,
    14,
    0xffe082,
    "🛒 SÚPER EL BARATO",
    "tienda",
    "E: comprar comida · mantené E para ASALTAR",
    0xffc107,
  );
  negocio(
    3,
    1,
    26,
    18,
    0xeceff1,
    "🏦 BANCO DE MENTIRITA",
    "banco",
    "Mantené E para ASALTAR el banco",
    0xffc107,
  );
  negocio(2, 2, 24, 16, 0x1a237e, "🚓 COMISARÍA", "comisaria", "Comisaría", 0x2196f3).noQuemar = true;
  negocio(3, 3, 24, 16, 0xc62828, "🚒 BOMBEROS", "bomberos", "Estación de bomberos", 0xf44336).noQuemar =
    true;
  negocio(
    4,
    0,
    18,
    12,
    0xfff3e0,
    "⛽ GASOLINERA Y COMIDAS",
    "comidas",
    "E: comprar comida (₡1 500)",
    0xffc107,
  );
  // (5,2)-(5,3) arena del Rock Bouncer
  const ARENA = { x: CUADRA(5), z: (CUADRA(2) + CUADRA(3)) / 2, r: 60 };
  // (1,4) la bandera de carreras · (4,4)-(5,5) lote para construir
  L.carrera = { x: CUADRA(1), z: CUADRA(4) - 26, txt: "E: empezar la CARRERA (₡ premio)" };
  {
    cilindro(CS, 0.15, 6, 0xeeeeee, L.carrera.x + 3, 3, L.carrera.z);
    const b = new T.Mesh(
      new T.PlaneGeometry(3, 2),
      new T.MeshBasicMaterial({
        map: (() => {
          const c = document.createElement("canvas");
          c.width = c.height = 64;
          const x = c.getContext("2d");
          for (let i = 0; i < 8; i++)
            for (let k = 0; k < 8; k++)
              ((x.fillStyle = (i + k) % 2 ? "#111" : "#fff"), x.fillRect(i * 8, k * 8, 8, 8));
          return new T.CanvasTexture(c);
        })(),
        side: T.DoubleSide,
      }),
    );
    b.position.set(L.carrera.x + 4.5, 5, L.carrera.z);
    CS.add(b);
    marcador(L.carrera.x, L.carrera.z, 0xffffff);
  }
  caja(CS, 130, 0.06, 130, 0x8d7b5a, CUADRA(4.5), 0.28, CUADRA(4.5)); // lote de tierra
  cartel(
    CS,
    "🏗 LOTE PARA CONSTRUIR (B)",
    14,
    1.8,
    "#f57f17",
    "#111111",
    CUADRA(4) - 30,
    2.2,
    CUADRA(4) - 33,
    0,
  );
  const LOTES = [];
  // el resto de las cuadras: edificios normales (se pueden quemar)
  const OCUPADAS = new Set([
    "0,0",
    "0,1",
    "1,0",
    "1,1",
    "2,0",
    "3,1",
    "2,2",
    "3,3",
    "4,0",
    "5,2",
    "5,3",
    "4,4",
    "4,5",
    "5,4",
    "5,5",
    "1,4",
  ]);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++) {
      if (OCUPADAS.has(i + "," + j)) continue;
      const x = CUADRA(i),
        z = CUADRA(j);
      [
        [-16, -16],
        [16, -16],
        [-16, 16],
        [16, 16],
      ].forEach(([dx, dz], k) => {
        if ((i + j + k) % 4 == 3) return LOTES.push({ x: x + dx, z: z + dz, k: LOTES.length }); // lotes vacíos (la ciudad crece ahí)
        edificio(
          x + dx,
          z + dz,
          R(18, 26),
          R(18, 26),
          2 + ((i * 7 + j * 3 + k) % 7),
          COL_ED[(i + j * 2 + k) % COL_ED.length],
        );
      });
      for (let k = 0; k < 3; k++) {
        const ax = x + R(-28, 28),
          az = z + R(-28, 28);
        cilindro(CS, 0.3, 3, 0x6d4c41, ax, 1.7, az);
        const c = new T.Mesh(compartir(new T.IcosahedronGeometry(2, 0)), mat(0x3f8f3a));
        c.position.set(ax, 4.2, az);
        CS.add(c);
      }
    }

  // ===================== ROCK BOUNCER: el piso de piedras =====================
  // la altura del piso en cualquier punto (solo la arena y las rampas que construís tienen altura)
  const PIEDRAS = [];
  for (let i = 0; i < 22; i++)
    PIEDRAS.push({
      x: ARENA.x + R(-45, 45),
      z: ARENA.z + R(-48, 48),
      r: R(5, 11),
      h: R(2, 7),
    });
  PIEDRAS.forEach((p) => {
    const m = new T.Mesh(
      compartir(new T.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)),
      mat(0x8d7f72, { roughness: 1, flatShading: true }),
    );
    m.scale.set(p.r, p.h, p.r);
    m.position.set(p.x, 0, p.z);
    CS.add(m);
  });
  caja(CS, 110, 0.08, 120, 0xa1887f, ARENA.x, 0.27, ARENA.z);
  for (let k = -55; k <= 55; k += 5) {
    caja(CS, 0.3, 1.2, 0.3, 0xffffff, ARENA.x - 56, 0.6, ARENA.z + k);
  }
  cartel(
    CS,
    "🪨 CONCURSO ROCK BOUNCER FREESTYLE",
    24,
    2.6,
    "#33691e",
    "#ffffff",
    ARENA.x - 56.5,
    4,
    ARENA.z,
    -Math.PI / 2,
  );
  L.rock = {
    x: ARENA.x - 50,
    z: ARENA.z - 50,
    txt: "E: inscribirte en el CONCURSO ROCK BOUNCER (con el crawler verde)",
  };
  marcador(L.rock.x, L.rock.z, 0x76ff03);
  const CONSTR = []; // lo que construís (las rampas dan altura)
  const altura = (x, z) => {
    let h = 0;
    if (Math.abs(x - ARENA.x) < 56 && Math.abs(z - ARENA.z) < 60)
      for (const p of PIEDRAS) {
        const d = Math.hypot(x - p.x, z - p.z);
        if (d < p.r) h = Math.max(h, p.h * Math.sqrt(1 - (d / p.r) ** 2));
      }
    for (const c of CONSTR)
      if (c.tipo == "rampa") {
        const lx = (x - c.x) * Math.cos(c.ry) - (z - c.z) * Math.sin(c.ry),
          lz = (x - c.x) * Math.sin(c.ry) + (z - c.z) * Math.cos(c.ry);
        if (Math.abs(lx) < 3 && lz < 4 && lz > -4) h = Math.max(h, ((4 - lz) / 8) * 3);
      }
    return h;
  };

  // ===================== VEHÍCULOS =====================
  const rueda = (g, r, x, y, z, color = 0x1d1d1d) => {
    const m = cilindro(g, r, r * 0.8, color, x, y, z);
    m.rotation.z = Math.PI / 2;
    return m;
  };
  const MODELOS = {
    carro(c) {
      const g = new T.Group();
      caja(g, 2, 0.8, 4.4, c, 0, 0.8, 0);
      caja(g, 1.8, 0.7, 2.2, c, 0, 1.5, 0.2);
      caja(g, 1.82, 0.5, 2, 0x263238, 0, 1.55, 0.2, { roughness: 0.1 });
      [-1, 1].forEach((x) => [-1.4, 1.4].forEach((z) => rueda(g, 0.4, x * 0.95, 0.4, z)));
      return g;
    },
    bus(c = 0xffffff) {
      const g = new T.Group();
      caja(g, 2.6, 3, 11, c, 0, 1.9, 0);
      caja(g, 2.62, 1.2, 9.5, 0x263238, 0, 2.6, 0.4);
      caja(g, 2.62, 0.4, 11, 0x1565c0, 0, 1.1, 0);
      caja(g, 2.4, 1.2, 0.1, 0x263238, 0, 2.6, -5.5);
      [-1, 1].forEach((x) => [-3.6, 3.4].forEach((z) => rueda(g, 0.55, x * 1.25, 0.55, z)));
      return g;
    },
    moto(c) {
      const g = new T.Group();
      caja(g, 0.5, 0.6, 2, c, 0, 0.8, 0);
      caja(g, 0.6, 0.15, 0.9, 0x111111, 0, 1.15, 0.3);
      rueda(g, 0.4, 0, 0.4, -0.9);
      rueda(g, 0.4, 0, 0.4, 0.9);
      return g;
    },
    crawler() {
      const g = new T.Group(),
        V = 0x43a047;
      caja(g, 2, 0.5, 3.6, V, 0, 1.4, 0);
      caja(g, 1.6, 0.4, 1.2, 0x111111, 0, 1.8, 0.4); // asientos
      [
        [-0.9, -1.2],
        [0.9, -1.2],
        [-0.9, 1.4],
        [0.9, 1.4],
      ].forEach(([x, z]) => caja(g, 0.12, 1.4, 0.12, 0x76ff03, x, 2.3, z)); // jaula
      caja(g, 1.9, 0.12, 2.7, 0x76ff03, 0, 3, 0.1);
      [-1, 1].forEach((x) => [-1.3, 1.3].forEach((z) => rueda(g, 0.85, x * 1.35, 0.85, z, 0x222222)));
      return g;
    },
    muscle(c = 0x1d4fb3) {
      const g = new T.Group(),
        CR = { metalness: 0.9, roughness: 0.2 },
        P_ = { metalness: 0.6, roughness: 0.25 };
      caja(g, 2.1, 0.75, 4.8, c, 0, 0.85, 0, P_); // carrocería larga
      caja(g, 1.8, 0.6, 1.9, c, 0, 1.5, 0.5, P_); // cabina
      caja(g, 1.82, 0.5, 1.7, 0x1c2430, 0, 1.52, 0.5, { roughness: 0.08 }); // vidrios
      [-0.35, 0.35].forEach((x) => caja(g, 0.28, 0.02, 4.8, 0xf2f2f2, x, 1.235, 0)); // rayas blancas
      [-0.35, 0.35].forEach((x) => caja(g, 0.28, 0.02, 1.9, 0xf2f2f2, x, 1.81, 0.5));
      caja(g, 0.9, 0.35, 1.1, 0xc0c0c0, 0, 1.4, -1.3, CR); // compresor (blower)
      [-0.25, 0.25].forEach((x) => caja(g, 0.18, 0.1, 0.18, 0x888888, x, 1.62, -1.35, CR));
      [-0.3, 0, 0.3].forEach((x) => cilindro(g, 0.12, 0.35, 0xd32f2f, x, 1.8, -1.2, { emissive: 0x550000 })); // tomas rojas
      caja(g, 2.2, 0.22, 0.25, 0xd0d0d0, 0, 0.6, -2.45, CR); // bómper
      caja(g, 1.6, 0.3, 0.05, 0x111111, 0, 0.9, -2.41); // parrilla
      [-0.65, 0.65].forEach((x) =>
        caja(g, 0.35, 0.35, 0.05, 0xfff3c0, x, 0.92, -2.42, { emissive: 0xfff3c0, emissiveIntensity: 0.5 }),
      );
      rueda(g, 0.36, -0.98, 0.36, -1.5);
      rueda(g, 0.36, 0.98, 0.36, -1.5);
      [-1, 1].forEach((x) => {
        const r = rueda(g, 0.55, x * 1.05, 0.55, 1.55); // llantas de atrás grandotas
        r.scale.set(1, 1.5, 1);
        cilindro(g, 0.3, 0.6, 0xd0d0d0, x * 1.32, 0.55, 1.55, CR).rotation.z = Math.PI / 2;
      });
      return g;
    },
    monociclo() {
      const g = new T.Group(),
        N = 0x1b1b1b,
        NAR = 0xff7a00;
      const r = rueda(g, 0.55, 0, 0.55, 0, 0x151515);
      r.scale.set(1, 0.42, 1); // la llanta, angosta y vertical
      caja(g, 0.42, 1.0, 1.2, N, 0, 0.75, 0, { roughness: 0.4 }); // carcasa
      [-1, 1].forEach((s) => {
        caja(g, 0.02, 0.06, 0.9, NAR, s * 0.215, 0.8, 0); // rayas naranja
        caja(g, 0.02, 0.06, 0.6, NAR, s * 0.215, 0.65, 0.1);
        caja(g, 0.35, 0.05, 0.4, 0x333333, s * 0.38, 0.32, 0); // pedales
      });
      caja(g, 0.46, 0.2, 0.3, NAR, 0, 1.15, -0.55); // defensa naranja
      caja(g, 0.2, 0.2, 0.06, 0xffffff, 0, 1.0, -0.62, { emissive: 0xffffff, emissiveIntensity: 0.8 }); // foco
      caja(g, 0.5, 0.12, 0.15, N, 0, 1.38, 0.1); // asa
      return g;
    },
    policia() {
      const g = MODELOS.carro(0x1a237e);
      caja(g, 1.85, 0.2, 2.3, 0xffffff, 0, 1.2, 0.2);
      const a = caja(g, 0.5, 0.25, 0.35, 0xff1744, -0.4, 1.95, 0.2, { emissive: 0xff1744 }),
        b = caja(g, 0.5, 0.25, 0.35, 0x2979ff, 0.4, 1.95, 0.2, { emissive: 0x2979ff });
      g.userData.luces = [a, b];
      return g;
    },
    bomberos() {
      const g = new T.Group();
      caja(g, 2.6, 2.6, 9, 0xc62828, 0, 1.7, 0);
      caja(g, 2.62, 0.25, 9, 0xffffff, 0, 1.3, 0);
      caja(g, 0.5, 0.3, 7, 0xb0bec5, 0, 3.2, 0.5);
      [-1, 1].forEach((x) => [-3, 3].forEach((z) => rueda(g, 0.55, x * 1.25, 0.55, z)));
      return g;
    },
  };
  // [nombre, modelo, máx m/s, aceleración, giro, radio, ancho, largo, a qué vehículo de la carretera equivale]
  const TIPOS = {
    carro: { n: "Carro", max: 30, acc: 14, giro: 1.7, r: 2.2, vc: 4 },
    deportivo: { n: "Carro deportivo", max: 44, acc: 22, giro: 1.9, r: 2.2, vc: 4 },
    muscle: { n: "Muscle car", max: 50, acc: 26, giro: 1.6, r: 2.4, vc: 4 },
    monociclo: { n: "Monociclo eléctrico", max: 18, acc: 11, giro: 2.8, r: 0.8, vc: 37, montado: true },
    bus: { n: "Bus de la empresa", max: 22, acc: 7, giro: 1.0, r: 5.5, vc: 0 },
    moto: { n: "Moto", max: 38, acc: 20, giro: 2.3, r: 1.1, vc: 37 },
    crawler: { n: "Crawler verde (Rock Bouncer)", max: 26, acc: 16, giro: 1.6, r: 2.2, vc: 4, crawler: true },
    policia: { n: "Patrulla", max: 36, acc: 18, giro: 1.8, r: 2.2, vc: 4 },
  };
  const VEH = [];
  const ponerVeh = (tipo, x, z, h, color, gExt) => {
    const g = gExt
      ? gExt
      : tipo == "carro" || tipo == "deportivo"
        ? MODELOS.carro(color)
        : tipo == "bus"
          ? MODELOS.bus(color)
          : MODELOS[tipo](color);
    CS.add(g);
    const v = {
      g,
      tipo,
      t: TIPOS[tipo],
      x,
      z,
      h,
      v: 0,
      y: 0,
      vy: 0,
      rx: 0,
      rz: 0,
      spin: 0,
      x0: x,
      z0: z,
      h0: h,
    };
    g.position.set(x, 0.25, z);
    g.rotation.y = h;
    VEH.push(v);
    return v;
  };
  // todos los buses del juego, parqueados en filas dentro del plantel (cada uno es el de la carretera)
  {
    const lista = [];
    for (let i = 0; i < VN.length; i++) if (esBus(i)) lista.push(i);
    lista.slice(0, 24).forEach((i, k) => {
      const fila = Math.floor(k / 9),
        col = k % 9;
      const sk = SK[i < 4 ? i : BUS_EXTRA[i]],
        v = ponerVeh(
          "bus",
          CUADRA(0) - 26 + col * 5.6 + (fila == 0 ? 8 : 0),
          CUADRA(0) - 9 + fila * 13,
          Math.PI,
          sk ? sk.b : 0xffffff,
        );
      v.nombre = VN[i];
      v.vc = i;
      if (sk && sk.s != null) v.g.children[2].material = mat(sk.s);
    });
  }
  ponerVeh("muscle", CUADRA(2) + 30, CUADRA(0) + 36, Math.PI / 2, 0x1d4fb3);
  ponerVeh("monociclo", CUADRA(1) - 4, CUADRA(0) + 17, 0, 0);
  ponerVeh("deportivo", CUADRA(1) + 12, CUADRA(0) + 18, Math.PI / 2, 0xff1744); // en tu casa
  ponerVeh("moto", CUADRA(1) - 10, CUADRA(0) + 18, 0, 0x212121);
  ponerVeh("crawler", L.rock.x + 6, L.rock.z + 4, Math.PI, 0);
  [
    [-80, -40],
    [0, 120],
    [-160, 40],
    [80, 200],
    [160, -120],
    [-240, 160],
  ].forEach(([x, z], k) =>
    ponerVeh("carro", x + 4, z, 0, [0x1e88e5, 0xfdd835, 0x8e24aa, 0x43a047, 0xf4511e, 0xeeeeee][k]),
  );

  // ===================== TRÁFICO =====================
  const TRAF = [];
  const COL_TRAF = [0x1e88e5, 0xfdd835, 0xe53935, 0x43a047, 0xeeeeee, 0x212121, 0x8e24aa, 0xff7043];
  const ponerTraf = (x, z, dx, dz, presa) => {
    const g = MODELOS.carro(pk_(COL_TRAF));
    CS.add(g);
    TRAF.push({ g, x, z, dx, dz, v: 0, max: R(9, 14), presa, hit: 0, vy: 0, y: 0 });
  };
  for (let k = 0; k < 26; k++) {
    const eje = Math.random() < 0.5,
      c = pk_(CALLES),
      s = Math.random() < 0.5 ? 1 : -1,
      p = R(-240, 240);
    if (eje) ponerTraf(p, c + s * 3.5, -s, 0);
    else ponerTraf(c - s * 3.5, p, 0, s);
  }
  // la presa: una fila de carros casi quietos entrando a la ciudad por la salida a la carretera
  for (let k = 0; k < 14; k++) ponerTraf(SALIDA.x0 + 30 + k * 7, -3.5, -1, 0, true);
  for (let k = 0; k < 10; k++) ponerTraf(SALIDA.x0 + 40 + k * 7.5, 3.5, 1, 0, true);

  // gente caminando por las aceras
  const GENTE = [];
  for (let k = 0; k < 18; k++) {
    const g = persona(pk_(COL_TRAF), pk_([0xf1c27d, 0xc68642, 0x8d5524, 0xffdbac]));
    CS.add(g);
    const i = (Math.random() * 6) | 0,
      j = (Math.random() * 6) | 0;
    GENTE.push({
      g,
      cx: CUADRA(i),
      cz: CUADRA(j),
      a: R(0, 6.28),
      v: R(0.04, 0.07) * (Math.random() < 0.5 ? 1 : -1),
      fase: R(0, 6),
    });
  }

  // ===================== PERSONAJE =====================
  let PJ_COL = {
    traje: "elegante",
    ropa: 0x212121,
    piel: 0xf1c27d,
    pelo: 0x3e2723,
    pantalon: 0x263238,
    nombre: "Yo",
  };
  try {
    PJ_COL = Object.assign(PJ_COL, JSON.parse(localStorage.getItem("ciudadPJ") || "{}"));
  } catch (e) {}
  let pj = persona(PJ_COL.ropa, PJ_COL.piel, PJ_COL.pelo, PJ_COL.pantalon, PJ_COL.traje);
  CS.add(pj);
  const P = {
    x: 0,
    z: 0,
    h: 0,
    y: 0,
    vy: 0,
    fase: 0,
    hambre: 100,
    dentro: null,
    enCasa: false,
    estrellas: 0,
    estrT: 0,
    preso: 0,
  };
  const rehacerPJ = () => {
    CS.remove(pj);
    pj = persona(PJ_COL.ropa, PJ_COL.piel, PJ_COL.pelo, PJ_COL.pantalon, PJ_COL.traje);
    CS.add(pj);
  };

  // ===================== MI CASA (por dentro) =====================
  // el cuarto está lejos de la ciudad (x = 3000) y se ve solo cuando estás adentro
  const CASA_IN = { x: 3000, z: 0 };
  {
    const g = new T.Group();
    caja(g, 22, 0.2, 16, 0xbcaaa4, 0, 0, 0); // piso de madera
    caja(g, 22, 4, 0.3, 0xfff8e1, 0, 2, -8);
    caja(g, 22, 4, 0.3, 0xfff8e1, 0, 2, 8);
    caja(g, 0.3, 4, 16, 0xfff8e1, -11, 2, 0);
    caja(g, 0.3, 4, 16, 0xfff8e1, 11, 2, 0);
    caja(g, 1.6, 2.6, 0.1, 0x6d4c41, 0, 1.3, 7.8); // puerta
    caja(g, 1.6, 3, 1.2, 0xeceff1, -9, 1.5, -6.8); // refri
    caja(g, 0.1, 1.2, 0.1, 0x9e9e9e, -8.4, 1.8, -6.15);
    caja(g, 4, 0.9, 1.2, 0x8d6e63, -5, 0.45, -7); // cocina
    caja(g, 3, 0.6, 5, 0x1565c0, 8, 0.4, -5); // cama
    caja(g, 3, 0.3, 1.2, 0xffffff, 8, 0.85, -7);
    caja(g, 4.2, 0.9, 1.6, 0x795548, 3, 0.45, 4); // sillón
    caja(g, 3, 1.8, 0.1, 0x111111, 3, 2.2, 7.7, { emissive: 0x2244aa, emissiveIntensity: 0.6 }); // tele
    caja(g, 2.4, 0.7, 2.4, 0xa1887f, -4, 0.35, 2); // mesa
    cartel(g, "🍗 REFRI (E: comer)", 4, 0.8, "#1565c0", "#ffffff", -9, 3.4, -6.1);
    cartel(g, "🛏 (E: dormir)", 3.4, 0.8, "#1565c0", "#ffffff", 8, 2, -7.6);
    const luz = new T.PointLight(0xfff3dd, 1, 30);
    luz.position.set(0, 3.6, 0);
    g.add(luz);
    g.position.set(CASA_IN.x, 0, CASA_IN.z);
    CS.add(g);
  }

  // ===================== HUD Y BOTONES =====================
  const hud = document.createElement("div");
  hud.id = "ciuHud";
  hud.innerHTML = `<div id="ciuInfo"></div><div id="ciuEstr"></div><div id="ciuAyuda"></div>
    <div id="ciuBtns"><button data-ck="KeyE">E</button><button data-ck="KeyF">🔥</button><button data-ck="KeyB">🏗</button><button data-ck="Space">⤒</button><button data-ck="KeyT">🤸</button><button data-ck="Escape">☰</button></div>
    <div id="ciuPanel"></div>`;
  document.body.appendChild(hud);
  const info = $c("ciuInfo"),
    estr = $c("ciuEstr"),
    ayuda = $c("ciuAyuda"),
    panel = $c("ciuPanel");
  const K = {}; // teclas en la ciudad
  const plata = () => (window.DINERO_INFINITO && DINERO_INFINITO() ? Infinity : wallet);
  const pagar = (n) => {
    if (plata() == Infinity) return true;
    if (wallet < n) {
      aviso(`💸 No te alcanza: cuesta ₡${n.toLocaleString("es-CR")}`);
      return false;
    }
    wallet -= n;
    return true;
  };
  const ganar = (n) => {
    if (plata() != Infinity) wallet += n;
  };
  let avisoT = 0;
  const aviso = (t, ms = 2600) => {
    const m = $c("msg");
    m.textContent = t;
    m.style.opacity = 1;
    avisoT = ms / 1000;
  };
  hud.querySelectorAll("[data-ck]").forEach((b) => {
    const k = b.dataset.ck;
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      apretar(k);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => b.addEventListener(ev, () => (K[k] = 0)));
  });
  // en la ciudad las teclas son de la ciudad (no reinician ni cambian la cámara de la carretera)
  const apretar = (k) => {
    if (!K[k]) pulsos[k] = true;
    K[k] = 1;
    if (k == "Escape") abrirMenu();
  };
  const pulsos = {};
  const pulso = (k) => {
    const p = pulsos[k];
    pulsos[k] = false;
    return p;
  };
  document.addEventListener(
    "keydown",
    (e) => {
      if (!CI.on || e.target.tagName == "INPUT") return;
      e.stopPropagation();
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
      if (!e.repeat) apretar(e.code);
      if (AC && AC.state == "suspended") AC.resume();
    },
    true,
  );
  document.addEventListener(
    "keyup",
    (e) => {
      if (!CI.on) return;
      e.stopPropagation();
      K[e.code] = 0;
    },
    true,
  );
  const tecla = (...ks) => ks.some((k) => K[k] || keys[k]);
  const ARR = () => tecla("ArrowUp", "KeyW", "TG"),
    ABA = () => tecla("ArrowDown", "KeyS", "TB"),
    IZQ = () => tecla("ArrowLeft", "KeyA", "TL"),
    DER = () => tecla("ArrowRight", "KeyD", "TR");

  // ===================== ASALTOS Y POLICÍA =====================
  const POLI = [];
  const ponerPoli = () => {
    const ang = R(0, 6.28),
      g = MODELOS.policia();
    CS.add(g);
    POLI.push({ g, x: P.x + Math.cos(ang) * 160, z: P.z + Math.sin(ang) * 160, h: 0, v: 0, cerca: 0 });
  };
  const buscado = (n, porque) => {
    P.estrellas = Math.min(5, Math.max(P.estrellas, n));
    P.estrT = 0;
    aviso(`🚨 ${porque} · ¡Te busca la policía! ${"⭐".repeat(P.estrellas)}`, 3000);
  };
  const asalto = { lugar: null, t: 0 };
  const arrestar = () => {
    const multa = Math.min(wallet, 5000 * P.estrellas);
    if (plata() != Infinity) wallet -= multa;
    P.estrellas = 0;
    POLI.forEach((p) => CS.remove(p.g));
    POLI.length = 0;
    bajarse(true);
    P.x = L.comisaria.x;
    P.z = L.comisaria.z + 3;
    P.preso = 4;
    aviso(
      `🚔 ¡TE ARRESTARON! Pagaste ₡${multa.toLocaleString("es-CR")} de multa y te soltaron en la comisaría`,
      4000,
    );
  };

  // ===================== FUEGO =====================
  const LLAMAS = [],
    HUMOS = [],
    ESC = [];
  for (let k = 0; k < 60; k++) {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: llamaTex,
        color: 0xff8a3d,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: 0,
      }),
    );
    CS.add(s);
    LLAMAS.push({ s, e: null, dx: 0, dz: 0, piso: 0, f: R(0, 6) });
    const h = new T.Sprite(
      new T.SpriteMaterial({
        map: humoTex,
        color: 0x262626,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    );
    CS.add(h);
    HUMOS.push({ s: h, e: null, t: R(0, 1) });
  }
  const escMesh = new T.InstancedMesh(
    compartir(new T.BoxGeometry(1, 1, 1)),
    new T.MeshStandardMaterial({ color: 0x8a8580, roughness: 1 }),
    220,
  );
  escMesh.count = 0;
  escMesh.frustumCulled = false;
  CS.add(escMesh);
  for (let k = 0; k < 220; k++)
    ESC.push({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, s: 1, rx: 0, quieto: true });
  let escI = 0;
  const escombros = (x, y, z, w, d, n) => {
    for (let k = 0; k < n; k++) {
      const p = ESC[escI++ % ESC.length];
      Object.assign(p, {
        x: x + R(-w / 2, w / 2),
        y,
        z: z + R(-d / 2, d / 2),
        vx: R(-6, 6),
        vy: R(0, 6),
        vz: R(-6, 6),
        s: R(0.6, 2.4),
        rx: R(0, 6),
        quieto: false,
      });
    }
  };
  const BOMB = { g: MODELOS.bomberos(), e: null, t: 0 };
  BOMB.g.visible = false;
  CS.add(BOMB.g);
  const quemar = (e) => {
    if (e.fuego >= 0 || e.caido) return;
    e.fuego = 0;
    let n = 0;
    for (const l of LLAMAS)
      if (!l.e && n < 10) {
        l.e = e;
        l.dx = R(-e.w / 2, e.w / 2);
        l.dz = Math.random() < 0.5 ? -e.d / 2 - 0.4 : e.d / 2 + 0.4;
        l.piso = n % e.pisos.length;
        n++;
      }
    n = 0;
    for (const h of HUMOS)
      if (!h.e && n < 6) {
        h.e = e;
        n++;
      }
    buscado(2, "🔥 ¡Le prendiste fuego a un edificio!");
  };

  // ===================== CONSTRUIR =====================
  const PIEZAS = [
    { n: "Pared", costo: 1000, w: 8, d: 0.6, h: 3, color: 0xbcaaa4 },
    { n: "Casita", costo: 8000, w: 8, d: 8, h: 4, color: 0xffcc80 },
    { n: "Rampa", costo: 2500, w: 6, d: 8, h: 3, color: 0x9e9e9e, tipo: "rampa" },
    { n: "Torre", costo: 15000, w: 6, d: 6, h: 14, color: 0x90a4ae },
  ];
  const CONS = { on: false, k: 0, fantasma: null };
  const hacerPieza = (p) => {
    const g = new T.Group();
    if (p.tipo == "rampa") {
      const s = new T.Shape();
      s.moveTo(-4, 0);
      s.lineTo(4, 0);
      s.lineTo(4, 3);
      s.lineTo(-4, 0);
      const m = new T.Mesh(
        new T.ExtrudeGeometry(s, { depth: 6, bevelEnabled: false }).translate(0, 0, -3),
        mat(p.color),
      );
      m.rotation.y = Math.PI / 2;
      g.add(m);
    } else if (p.n == "Casita") {
      caja(g, p.w, p.h, p.d, p.color, 0, p.h / 2, 0);
      const t = new T.Mesh(new T.ConeGeometry(6.2, 3, 4), mat(0x8d6e63));
      t.position.y = p.h + 1.5;
      t.rotation.y = Math.PI / 4;
      g.add(t);
      caja(g, 1.4, 2.4, 0.1, 0x6d4c41, 0, 1.2, p.d / 2 + 0.02);
    } else {
      caja(g, p.w, p.h, p.d, p.color, 0, p.h / 2, 0);
      if (p.n == "Torre")
        for (let y = 2; y < p.h; y += 3) caja(g, p.w + 0.1, 1, p.d + 0.1, 0x9ec6e0, 0, y, 0);
    }
    return g;
  };
  const elegirPieza = (k) => {
    CONS.k = k;
    if (CONS.fantasma) CS.remove(CONS.fantasma);
    CONS.fantasma = hacerPieza(PIEZAS[k]);
    CONS.fantasma.traverse(
      (o) =>
        o.isMesh &&
        ((o.material = o.material.clone()), (o.material.transparent = true), (o.material.opacity = 0.45)),
    );
    CS.add(CONS.fantasma);
  };

  // ===================== EMPRESA =====================
  let EMP = { buses: 1, nivel: 1, nombre: "Autotransportes Desamparados" };
  try {
    EMP = Object.assign(EMP, JSON.parse(localStorage.getItem("ciudadEmpresa") || "{}"));
  } catch (e) {}
  const guardarEmp = () => {
    try {
      localStorage.setItem("ciudadEmpresa", JSON.stringify(EMP));
    } catch (e) {}
  };
  const porMinuto = () => EMP.buses * 1500 * EMP.nivel;

  // ===================== LA CIUDAD CRECE =====================
  // Cada vez que agrandás tu empresa crece toda la ciudad: los edificios suben pisos, aparecen edificios
  // nuevos en los lotes vacíos, hay más carros y más gente, y el plantel se vuelve una TERMINAL que usan
  // otras empresas de buses (nivel 2: llegan sus buses · 3: andenes techados y pasajeros esperando ·
  // 4: sus buses entran y salen por el portón).
  const agregarPiso = (e) => {
    const piso_ = new T.Group(),
      m = caja(piso_, e.w, 3.4, e.d, e.color, 0, 1.7, 0);
    m.material = m.material.clone();
    // pisos nuevos, modernos: vidrio corrido (una sola franja por lado, así no pesa en celulares)
    const v = [-1, 1].map((s_) => {
      const vv = caja(piso_, e.w - 2, 1.4, 0.1, 0x9ec6e0, 0, 1.9, s_ * (e.d / 2 + 0.02));
      vv.material = vv.material.clone();
      return vv;
    });
    piso_.position.y = e.pisos.length * 3.4;
    e.g.add(piso_);
    e.pisos.push({ g: piso_, m, v });
    e.alto = e.pisos.length * 3.4;
    e.col.alto = e.alto;
    e.techo.position.y = e.alto + 0.25;
  };
  const EMPRESAS = [
    ["Transportes La Montaña", 0x2e7d32, 0xffffff],
    ["Buses del Sur", 0xf9a825, 0x1565c0],
    ["Expreso Caribe", 0x00838f, 0xffeb3b],
    ["Rápidos del Valle", 0x6a1b9a, 0xffffff],
    ["Autobuses Pura Vida", 0xd84315, 0xfff3e0],
    ["Transportes El Volcán", 0x37474f, 0xff7043],
  ];
  // la cuadra de enfrente del plantel (0,1) está reservada: ahí se construye la terminal
  const TX = CUADRA(0),
    TZ = CUADRA(1);
  caja(CS, 64, 0.05, 64, 0x555555, TX, 0.27, TZ);
  for (let k = -24; k <= 24; k += 8.8) caja(CS, 0.25, 0.02, 12, 0xffffff, TX + k + 4.4, 0.31, TZ - 8);
  const TERM = { puestos: 0, techo: false, gente: [], moviles: [] };
  TERM.letrero = cartel(
    CS,
    "🚧 AQUÍ VA A IR LA TERMINAL · agrandá tu empresa",
    16,
    1.6,
    "#f9a825",
    "#212121",
    TX,
    2.4,
    TZ - 31.5,
    Math.PI,
    true,
  );
  const crecerCiudad = (anunciar) => {
    const n = EMP.nivel;
    // los edificios suben pisos (no los quemados), hasta 8 pisos más
    EDIF.forEach((e) => {
      if (e.nombre || e.noQuemar || e.fuego != -1 || e.caido || e.base == null) return;
      const meta = e.base + Math.min(8, (n - 1) * 2);
      while (e.pisos.length < meta) agregarPiso(e);
    });
    // edificios nuevos en los lotes vacíos (4 por nivel)
    LOTES.forEach((l) => {
      if (l.usado || l.obra || l.k >= (n - 1) * 4) return;
      l.usado = true;
      edificio(l.x, l.z, R(16, 22), R(16, 22), 3 + Math.min(8, n * 2), COL_ED[l.k % COL_ED.length]);
    });
    // más carros y más gente
    while (TRAF.filter((c) => !c.presa).length < 26 + Math.min(32, (n - 1) * 8)) {
      const c = pk_(CALLES),
        s_ = Math.random() < 0.5 ? 1 : -1;
      if (Math.random() < 0.5) ponerTraf(R(-240, 240), c + s_ * 3.5, -s_, 0);
      else ponerTraf(c - s_ * 3.5, R(-240, 240), 0, s_);
    }
    while (GENTE.length < 18 + Math.min(24, (n - 1) * 6)) {
      const g = persona(pk_(COL_TRAF), pk_([0xf1c27d, 0xc68642, 0x8d5524, 0xffdbac]));
      CS.add(g);
      GENTE.push({
        g,
        cx: CUADRA((Math.random() * 6) | 0),
        cz: CUADRA((Math.random() * 6) | 0),
        a: R(0, 6.28),
        v: R(0.04, 0.07) * (Math.random() < 0.5 ? 1 : -1),
        fase: R(0, 6),
      });
    }
    // nivel 2+: otras empresas de buses empiezan a parquear sus buses (2 empresas más por nivel)
    const meta = n >= 2 ? Math.min(EMPRESAS.length, (n - 1) * 2) : 0;
    while (TERM.puestos < meta) {
      const [nom, c1, c2] = EMPRESAS[TERM.puestos],
        v = ponerVeh("bus", TX - 22 + TERM.puestos * 8.8, TZ - 8, Math.PI, c1);
      v.g.children[2].material = mat(c2);
      v.nombre = "Bus de " + nom;
      v.vc = 0;
      cartel(
        CS,
        nom,
        7.6,
        0.9,
        "#263238",
        "#ffffff",
        TX - 22 + TERM.puestos * 8.8,
        1.2,
        TZ - 15.2,
        Math.PI,
        true,
      );
      TERM.puestos++;
    }
    if (n >= 2) TERM.letrero.visible = false;
    if (n == 2 && !TERM.l2) {
      TERM.l2 = cartel(
        CS,
        "🚌 PARQUEO DE BUSES · VARIAS EMPRESAS",
        16,
        1.6,
        "#1565c0",
        "#ffffff",
        TX,
        2.4,
        TZ - 31.5,
        Math.PI,
        true,
      );
    }
    // nivel 3+: ya es una TERMINAL: andén techado, bancas, pasajeros esperando y rótulo grande
    if (n >= 3 && !TERM.techo) {
      TERM.techo = true;
      if (TERM.l2) TERM.l2.visible = false;
      caja(CS, 60, 0.4, 6, 0xbdbdbd, TX, 0.45, TZ + 2); // el andén
      caja(CS, 62, 0.3, 9, 0xeceff1, TX, 5.4, TZ + 1); // el techo
      caja(CS, 62, 0.6, 0.3, 0xe65100, TX, 5.1, TZ - 3.4);
      for (let k = -28; k <= 28; k += 8) {
        caja(CS, 0.4, 5, 0.4, 0x90a4ae, TX + k, 2.9, TZ + 4.5);
        caja(CS, 3, 0.15, 0.8, 0x6d4c41, TX + k + 4, 1.1, TZ + 4); // banca
      }
      cartel(
        CS,
        "🚏 TERMINAL DE BUSES · VARIAS EMPRESAS",
        26,
        2.2,
        "#e65100",
        "#ffffff",
        TX,
        7.6,
        TZ - 3.6,
        Math.PI,
        true,
      );
      // el plantel también cambia de rótulo
      cartel(
        CS,
        "TERMINAL · AUTOTRANSPORTES DESAMPARADOS",
        17,
        1.4,
        "#e65100",
        "#ffffff",
        PORTON.x,
        6.9,
        PORTON.z + 0.5,
      );
      for (let k = 0; k < 16; k++) {
        const g = persona(pk_(COL_TRAF), pk_([0xf1c27d, 0xc68642, 0x8d5524, 0xffdbac]));
        g.position.set(TX - 28 + R(0, 56), 0.65, TZ + 1 + R(-1.5, 2));
        g.rotation.y = Math.PI + R(-0.6, 0.6); // viendo hacia los buses
        CS.add(g);
        TERM.gente.push(g);
      }
    }
    // nivel 4+: los buses de otras empresas entran y salen de la terminal todo el tiempo
    while (n >= 4 && TERM.moviles.length < 3) {
      const k = TERM.moviles.length,
        [nom, c1, c2] = EMPRESAS[(k * 2 + 1) % EMPRESAS.length],
        g = MODELOS.bus(c1);
      g.children[2].material = mat(c2);
      CS.add(g);
      TERM.moviles.push({ g, t: k * 15, nom });
    }
    if (anunciar)
      aviso(
        `🏙 ¡TODA LA CIUDAD ESTÁ CRECIENDO! Nivel ${n}: edificios más altos, edificios nuevos, más carros y más gente` +
          (n == 2
            ? " · otras empresas de buses empiezan a usar tu plantel"
            : n == 3
              ? " · ¡tu plantel ya es una TERMINAL DE BUSES!"
              : n == 4
                ? " · los buses de otras empresas ya entran y salen de la terminal"
                : ""),
        6500,
      );
  };
  // el recorrido de los buses de otras empresas: llegan por la calle, entran a la terminal, esperan
  // pasajeros en el andén y se van por el otro carril
  const RUTA_T = [
    [-262, -156.5],
    [-208, -156.5],
    [-208, -138],
    [-208, -138],
    [-192, -138],
    [-192, -138],
    [-192, -163.5],
    [-262, -163.5],
  ];
  const moverTerminal = (dt) => {
    TERM.moviles.forEach((m) => {
      m.t = (m.t + dt) % 45;
      const f = (m.t / 45) * (RUTA_T.length - 1),
        i = Math.floor(f),
        a = RUTA_T[i],
        b = RUTA_T[i + 1],
        k = f - i;
      if (b[0] != a[0] || b[1] != a[1]) m.g.rotation.y = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));
      m.g.position.set(a[0] + (b[0] - a[0]) * k, 0.25, a[1] + (b[1] - a[1]) * k);
    });
  };

  let empT = 0;

  // ===================== CARRERAS =====================
  const PUNTOS = [
    [CUADRA(1), -160],
    [-80, -160],
    [-80, 80],
    [80, 80],
    [80, -80],
    [240, -80],
    [240, 160],
    [0, 160],
  ].map(([x, z]) => {
    const m = new T.Mesh(new T.TorusGeometry(6, 0.5, 8, 24), new T.MeshBasicMaterial({ color: 0xffd600 }));
    m.position.set(x, 6, z);
    m.visible = false;
    CS.add(m);
    return { x, z, m };
  });
  const CAR = { on: false, t: 0, i: 0, cuenta: 0, rivales: [] };
  const empezarCarrera = () => {
    if (!P.dentro) return aviso("🏁 Subite a un vehículo para correr la carrera");
    Object.assign(CAR, { on: true, t: 0, i: 0, cuenta: 3 });
    P.dentro.x = L.carrera.x;
    P.dentro.z = L.carrera.z + 6;
    P.dentro.h = Math.PI;
    P.dentro.v = 0;
    CAR.rivales.forEach((r) => CS.remove(r.g));
    CAR.rivales = [0xe53935, 0xfdd835, 0x8e24aa].map((c, k) => {
      const g = MODELOS.carro(c);
      CS.add(g);
      return { g, x: L.carrera.x - 4 - k * 4, z: L.carrera.z + 6, i: 0, v: 0, max: R(25, 31), fin: 0 };
    });
    PUNTOS.forEach((p, k) => (p.m.visible = k == 0));
    aviso("🏁 ¡CARRERA! Pasá por los 8 aros amarillos antes que los rivales · 3…", 2000);
  };

  // ===================== ROCK BOUNCER =====================
  const RB = { on: false, t: 0, puntos: 0, aire: 0, alto: 0, vueltas: 0, hecho: false };
  const empezarRB = () => {
    if (!P.dentro || !P.dentro.t.crawler)
      return aviso("🪨 El concurso es con el CRAWLER VERDE: está parqueado aquí al lado");
    menuRB();
  };
  const iniciarRB = (modo) => {
    cerrarPanel();
    if (!P.dentro || !P.dentro.t.crawler) return;
    Object.assign(RB, { on: true, t: 60, puntos: 0, aire: 0, alto: 0, vueltas: 0, modo });
    ESTADIO.grito = 1.5;
    P.dentro.x = ARENA.x - 40;
    P.dentro.z = ARENA.z;
    P.dentro.h = -Math.PI / 2;
    aviso(`🏟🪨 ¡${RB_MODOS[modo][0]}! ${RB_MODOS[modo][1]} (T = voltereta) · ¡el estadio está lleno!`, 4000);
  };

  // ===================== SUBIRSE Y BAJARSE =====================
  const subirse = (v) => {
    P.dentro = v;
    pj.visible = !!v.t.montado; // en el monociclo vas parado encima
    aviso(`🚗 Te subiste: ${v.nombre || v.t.n} · E para bajarte`, 2000);
  };
  const bajarse = (callado) => {
    const v = P.dentro;
    if (!v) return;
    P.dentro = null;
    pj.visible = true;
    P.x = v.x + Math.cos(v.h) * (v.t.r + 1.2);
    P.z = v.z - Math.sin(v.h) * (v.t.r + 1.2);
    P.y = 0;
    v.v = 0;
    if (!callado) aviso("🚶 Te bajaste", 1200);
  };

  // =====================================================================
  // FUSIÓN CON EL JUEGO DE LA CARRETERA: todo el juego de la carretera dentro de la ciudad
  //   🔧 TALLER     · cualquier vehículo del juego de la carretera (el modelo de verdad) con tu tuning
  //   🏟 ESTADIO    · tribunas con público, torres de luz, pizarra y eventos del Rock Bouncer
  //   🚌 BUSES      · buses de rutas manejados por choferes, con paradas y pasajeros
  //   🏗 OBRAS      · construcciones con grúas: los edificios se van levantando solos
  // =====================================================================

  // ---------- 🔧 TALLER Y AGENCIA (cuadra 1,1) ----------
  const TALLER = { veh: null, ultimo: 0 };
  {
    const x = CUADRA(1),
      z = CUADRA(1);
    const e = edificio(x, z - 12, 30, 18, 1, 0x37474f, "🔧 TALLER · TUNING · AGENCIA");
    e.noQuemar = true;
    caja(CS, 10, 4, 0.2, 0x111111, x - 6, 2.2, z - 2.9); // portón del taller (abierto)
    caja(CS, 34, 0.08, 22, 0x9e9e9e, x, 0.29, z + 10); // patio de la agencia
    L.taller = {
      x: x + 8,
      z: z - 1,
      txt: "E: entrar al TALLER (cualquier vehículo de la carretera + tuning)",
    };
    marcador(L.taller.x, L.taller.z, 0xff9800);
    TALLER.sale = { x: x - 6, z: z + 12 };
    // en la vitrina de la agencia, algunos vehículos de la carretera de verdad
    [35, 36, 33].forEach((i, k) => {
      if (!VM[i]) return;
      const g = VM[i].g.clone();
      g.visible = true;
      g.position.set(x + 4 + k * 7, 0.6, z + 14);
      g.rotation.y = 0.5;
      cilindro(CS, 3, 0.3, 0xeceff1, x + 4 + k * 7, 0.42, z + 14);
      CS.add(g);
      TALLER["vitrina" + k] = g;
    });
  }
  // arma un vehículo de la ciudad con el modelo de verdad del juego de la carretera
  const modeloCarretera = (i) => {
    let g;
    if (esBus(i)) {
      applySkin(i < 4 ? i : BUS_EXTRA[i]);
      g = new T.Group();
      g.add(body.clone());
      wheels.forEach((w) => g.add(w.clone()));
      g.traverse((o) => {
        o.visible = true;
        if (o.isMesh && o.material)
          o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
      });
      const act = +$("bs").value;
      if (esBus(act)) applySkin(act < 4 ? act : BUS_EXTRA[act]); // el bus de la carretera queda como estaba
    } else {
      g = VM[i].g.clone();
      g.visible = true;
    }
    return g;
  };
  const sacarVehiculo = (i) => {
    cerrarPanel();
    if (TALLER.veh) {
      if (P.dentro == TALLER.veh) bajarse(true);
      CS.remove(TALLER.veh.g);
      VEH.splice(VEH.indexOf(TALLER.veh), 1);
      TALLER.veh = null;
    }
    const k = esBus(i) ? 0 : i - 3,
      p = tuned(PVS[k], k),
      g = modeloCarretera(i),
      caja3 = new T.Box3().setFromObject(g),
      largo = Math.max(caja3.max.z - caja3.min.z, caja3.max.x - caja3.min.x),
      lim = (v, a, b) => Math.max(a, Math.min(b, v)),
      niveles = Object.values(TUN[k] || {}).reduce((s, l) => s + l, 0),
      clave = "carretera" + i;
    TIPOS[clave] = {
      n: VN[i],
      max: lim(p.max * 0.9, 14, 60),
      acc: lim(p.acc * 1.3, 6, 32),
      giro: lim((p.turn || 1) * 1.4, 0.9, 2.6),
      r: lim(largo * 0.45, 1, 6),
      vc: i,
    };
    const v = ponerVeh(clave, TALLER.sale.x, TALLER.sale.z, Math.PI, 0, g);
    v.nombre = `${VI[i]} ${VN[i]}${niveles ? " · 🔧" + niveles : ""}`;
    v.vc = i;
    TALLER.veh = v;
    TALLER.ultimo = i;
    P.x = v.x;
    P.z = v.z;
    subirse(v);
    aviso(`🔧 ¡Sacaste del taller: ${VN[i]}!${niveles ? " Con tus mejoras de tuning" : ""}`, 2600);
  };
  const menuTaller = () => {
    mostrarPanel(`<b>🔧 TALLER · TUNING · AGENCIA</b>
      <div>Todos los vehículos del juego de la carretera, con las mejoras que les pusiste en el tuning.</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px">${VN.map(
        (n, i) =>
          `<button data-a="tv:${i}" style="flex:1 1 120px;padding:6px;border:0;border-radius:8px;background:${i == TALLER.ultimo ? "#ef6c00" : "#2f80ed"};color:#fff;font:600 13px Rubik,system-ui">${VI[i]} ${n}</button>`,
      ).join("")}</div>
      <button data-a="tuning">🔧 Tuning: mejorar piezas (motor, llantas, nitro…)</button>
      <button data-a="seguir">Salir del taller</button>`);
  };
  const abrirTuning = () => {
    cerrarPanel();
    $("bs").value = String(TALLER.ultimo);
    openGarage();
  };

  // ---------- 🏟 ESTADIO DE LA CIUDAD (alrededor de la arena del Rock Bouncer) ----------
  const ESTADIO = { grito: 0, publico: [], pizarra: null, ctx: null, tex: null, pT: 0 };
  {
    const X = ARENA.x,
      Z = ARENA.z,
      LARGO = 104;
    const cuerpos = [],
      cabezas = [];
    [-1, 1].forEach((s) => {
      for (let k = 0; k < 5; k++) {
        const alto = 0.9 * (k + 1),
          zz = Z + s * (62 + k * 2);
        caja(CS, LARGO, alto, 2, k % 2 ? 0x9e9e9e : 0xbdbdbd, X, alto / 2, zz);
        for (let x = -LARGO / 2 + 1; x < LARGO / 2; x += 1.1)
          if (Math.random() < 0.82) cuerpos.push([X + x + R(-0.15, 0.15), alto, zz, s]);
      }
      tapa(X, Z + s * 66, LARGO, 10, 4.5);
      // techo de la tribuna
      caja(CS, LARGO + 2, 0.35, 12, 0xeceff1, X, 9.2, Z + s * 67);
      for (let x = -50; x <= 50; x += 20) caja(CS, 0.4, 9, 0.4, 0x78909c, X + x, 4.6, Z + s * 72.5);
    });
    // el público: dos InstancedMesh (cuerpos de colores y cabezas) para que no pese
    const n = cuerpos.length,
      mCuerpo = new T.InstancedMesh(
        compartir(new T.BoxGeometry(0.6, 0.9, 0.45)),
        new T.MeshStandardMaterial({ roughness: 0.8 }),
        n,
      ),
      mCabeza = new T.InstancedMesh(
        compartir(new T.BoxGeometry(0.38, 0.38, 0.38)),
        new T.MeshStandardMaterial({ roughness: 0.8 }),
        n,
      ),
      COLS = [0x1e88e5, 0xe53935, 0x43a047, 0xfdd835, 0x8e24aa, 0xffffff, 0xff7043, 0x76ff03],
      PIEL = [0xffdbac, 0xf1c27d, 0xc68642, 0x8d5524],
      c = new T.Color();
    cuerpos.forEach((q, k) => {
      mCuerpo.setColorAt(k, c.setHex(COLS[k % COLS.length]));
      mCabeza.setColorAt(k, c.setHex(PIEL[(k * 7) % 4]));
      ESTADIO.publico.push({ x: q[0], y: q[1], z: q[2], f: R(0, 6.28) });
    });
    CS.add(mCuerpo, mCabeza);
    Object.assign(ESTADIO, { mCuerpo, mCabeza, m4: new T.Matrix4() });
    // torres de luz en las cuatro esquinas
    [-1, 1].forEach((sx) =>
      [-1, 1].forEach((sz) => {
        caja(CS, 0.8, 24, 0.8, 0x607d8b, X + sx * 54, 12, Z + sz * 74);
        caja(CS, 5, 2.4, 0.6, 0xffffff, X + sx * 54, 24, Z + sz * 73.6, {
          emissive: 0xfff8e1,
          emissiveIntensity: 1.2,
        });
      }),
    );
    cartel(
      CS,
      "🏟 ESTADIO DE LA CIUDAD · ROCK BOUNCER",
      40,
      3.2,
      "#1a237e",
      "#ffffff",
      X,
      11.6,
      Z + 73.3,
      Math.PI,
      true,
    );
    cartel(
      CS,
      "🏟 ESTADIO DE LA CIUDAD · ROCK BOUNCER",
      40,
      3.2,
      "#1a237e",
      "#ffffff",
      X,
      11.6,
      Z - 73.3,
      0,
      true,
    );
    // pizarra electrónica
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 192;
    ESTADIO.ctx = cv.getContext("2d");
    ESTADIO.tex = new T.CanvasTexture(cv);
    const piz = new T.Mesh(new T.PlaneGeometry(16, 6), new T.MeshBasicMaterial({ map: ESTADIO.tex }));
    piz.position.set(X, 15.5, Z + 72.6);
    piz.rotation.y = Math.PI;
    CS.add(piz);
    caja(CS, 16.6, 6.6, 0.4, 0x212121, X, 15.5, Z + 72.9);
    caja(CS, 0.5, 12, 0.5, 0x424242, X, 6, Z + 72.9);
    ESTADIO.pizarra = piz;
  }
  const pintarPizarra = (l1, l2, color = "#ffd54f") => {
    const x = ESTADIO.ctx;
    x.fillStyle = "#050505";
    x.fillRect(0, 0, 512, 192);
    x.fillStyle = color;
    x.font = "bold 46px monospace";
    x.textAlign = "center";
    x.fillText(l1, 256, 78);
    x.fillStyle = "#ffffff";
    x.font = "bold 34px monospace";
    x.fillText(l2, 256, 140);
    ESTADIO.tex.needsUpdate = true;
  };
  pintarPizarra("ROCK BOUNCER", "¡HOY HAY EVENTO!");
  const tickEstadio = (dt) => {
    const lejos = Math.hypot(P.x - ARENA.x, P.z - ARENA.z) > 260;
    ESTADIO.grito = Math.max(RB.on ? 0.35 : 0.08, ESTADIO.grito - dt * 0.8);
    if (lejos) return;
    const { mCuerpo, mCabeza, m4 } = ESTADIO;
    ESTADIO.publico.forEach((q, k) => {
      const brinco = ESTADIO.grito * Math.abs(Math.sin(reloj * 7 + q.f)) * 0.9;
      m4.makeTranslation(q.x, q.y + 0.45 + brinco, q.z);
      mCuerpo.setMatrixAt(k, m4);
      m4.makeTranslation(q.x, q.y + 1.1 + brinco, q.z);
      mCabeza.setMatrixAt(k, m4);
    });
    mCuerpo.instanceMatrix.needsUpdate = mCabeza.instanceMatrix.needsUpdate = true;
    if (RB.on && (ESTADIO.pT -= dt) <= 0) {
      ESTADIO.pT = 0.3;
      pintarPizarra(`⭐ ${puntosRB()} PTS`, `${RB_MODOS[RB.modo][0]} · ${Math.max(0, Math.ceil(RB.t))} s`);
    }
  };
  // los eventos del Rock Bouncer: cada uno se gana distinto; compiten 3 rivales
  const RB_MODOS = {
    libre: ["FREESTYLE", "60 s: subí piedras, volá y da volteretas", [500, 1500]],
    alto: ["SALTO MÁS ALTO", "60 s: lo que cuenta es el salto más alto", [700, 1300]],
    vueltas: ["VOLTERETAS", "60 s: cada voltereta en el aire vale 250", [500, 1750]],
  };
  const RIVALES = ["Toro Verde", "La Cabra Loca", "Rocky Tico"];
  const puntosRB = () =>
    Math.round(RB.modo == "alto" ? RB.alto * 120 : RB.modo == "vueltas" ? RB.vueltas * 250 : RB.puntos);
  const menuRB = () =>
    mostrarPanel(`<b>🏟 EVENTOS DEL ROCK BOUNCER</b>
      <div>Elegí el evento. Compiten 3 rivales y el estadio está lleno.</div>
      ${Object.entries(RB_MODOS)
        .map(([k, m]) => `<button data-a="rb:${k}">🪨 ${m[0]} · <small>${m[1]}</small></button>`)
        .join("")}
      <button data-a="seguir">Ahora no</button>`);
  const terminarRB = () => {
    const yo = puntosRB(),
      [a, b] = RB_MODOS[RB.modo][2],
      tabla = RIVALES.map((n) => [n, Math.round(R(a, b))])
        .concat([["🟢 VOS", yo]])
        .sort((p, q) => q[1] - p[1]),
      lugar = tabla.findIndex((q) => q[0] == "🟢 VOS") + 1,
      premio = [80000, 40000, 20000, 8000][lugar - 1];
    ganar(premio);
    ESTADIO.grito = lugar == 1 ? 3 : 1.2;
    pintarPizarra(
      lugar == 1 ? "🏆 ¡CAMPEÓN!" : `LUGAR #${lugar}`,
      `${yo} puntos`,
      lugar == 1 ? "#76ff03" : "#ffd54f",
    );
    mostrarPanel(`<b>🏟 ${RB_MODOS[RB.modo][0]} · RESULTADOS</b>
      ${tabla.map((q, k) => `<div style="padding:4px 8px;border-radius:8px;background:${q[0] == "🟢 VOS" ? "#2e7d32" : "#ffffff14"}">${["🥇", "🥈", "🥉", "4️⃣"][k]} ${q[0]} · <b>${q[1]}</b></div>`).join("")}
      <div>${lugar == 1 ? "🏆 ¡GANASTE EL EVENTO!" : "¡Buen intento! Probá otra vez"} · +₡${premio.toLocaleString("es-CR")}</div>
      <button data-a="seguir">Seguir</button>`);
  };

  // ---------- 🚌 BUSES DE RUTA CON CHOFER ----------
  MODELOS.busRuta = (c, c2, letrero) => {
    const g = new T.Group();
    caja(g, 2.6, 1.6, 11, c, 0, 1.2, 0);
    caja(g, 2.62, 0.35, 11.02, c2, 0, 1.15, 0);
    caja(g, 2.6, 0.3, 11, c, 0, 3.4, 0);
    caja(g, 2.5, 1.25, 10.9, 0x90caf9, 0, 2.62, 0, { transparent: true, opacity: 0.3, depthWrite: false });
    [-1, 1].forEach((sx) => [-5.45, 5.45].forEach((zz) => caja(g, 0.16, 1.3, 0.16, c, sx * 1.22, 2.62, zz)));
    caja(g, 1.6, 0.35, 0.06, 0xfff3c0, 0, 1.0, -5.53, { emissive: 0xffe08a, emissiveIntensity: 0.8 });
    cartel(g, letrero, 2.4, 0.42, "#111111", "#ffb020", 0, 3.05, -5.54, Math.PI);
    [-1, 1].forEach((x) => [-3.6, 3.4].forEach((z) => rueda(g, 0.55, x * 1.25, 0.55, z)));
    // el chofer y algunos pasajeros
    const chofer = persona(
      0x90caf9,
      pk_([0xf1c27d, 0xc68642, 0x8d5524, 0xffdbac]),
      0x212121,
      0x1a237e,
      "chofer",
    );
    chofer.position.set(-0.7, 0.35, -4.4);
    g.add(chofer);
    for (let k = 0; k < 4; k++) {
      const p = persona(pk_(COL_TRAF), pk_([0xf1c27d, 0xc68642, 0x8d5524, 0xffdbac]));
      p.position.set(k % 2 ? 0.7 : -0.7, 0.35, -1.5 + k * 1.6);
      p.visible = false;
      g.add(p);
    }
    g.userData.chofer = chofer;
    return g;
  };
  const BUSES = [],
    PARADAS = new Map();
  const parada = (x, z, ry) => {
    const k = Math.round(x) + "," + Math.round(z);
    if (PARADAS.has(k)) return PARADAS.get(k);
    const g = new T.Group();
    caja(g, 4, 0.15, 1.6, 0x1565c0, 0, 2.6, 0);
    caja(g, 0.12, 2.5, 0.12, 0x90a4ae, -1.9, 1.3, 0.7);
    caja(g, 0.12, 2.5, 0.12, 0x90a4ae, 1.9, 1.3, 0.7);
    caja(g, 3.6, 1.4, 0.06, 0x90caf9, 0, 1.6, 0.75, { transparent: true, opacity: 0.4 });
    caja(g, 3, 0.12, 0.5, 0x6d4c41, 0, 0.75, 0.45);
    cartel(g, "🚏 PARADA", 1.6, 0.4, "#1565c0", "#ffffff", 0, 3.0, -0.8, Math.PI, true);
    g.position.set(x, 0.25, z);
    g.rotation.y = ry;
    CS.add(g);
    const gente = [];
    for (let i = 0; i < 3; i++) {
      const p = persona(pk_(COL_TRAF), pk_([0xf1c27d, 0xc68642, 0x8d5524, 0xffdbac]));
      p.position.set(-1.2 + i * 1.2, 0, -0.3);
      p.rotation.y = Math.PI;
      g.add(p);
      gente.push(p);
    }
    const pa = { g, gente, x, z, vuelve: 0 };
    PARADAS.set(k, pa);
    return pa;
  };
  // ruta: un rectángulo de calles; el bus va por el carril de adentro y para a media cuadra
  const cruzaEstadio = (x1, x2, z1, z2) => {
    const ax0 = ARENA.x - 58,
      ax1 = ARENA.x + 58,
      az0 = ARENA.z - 76,
      az1 = ARENA.z + 76,
      h = (z) => z > az0 && z < az1 && x2 > ax0 && x1 < ax1,
      v = (x) => x > ax0 && x < ax1 && z2 > az0 && z1 < az1;
    return h(z1) || h(z2) || v(x1) || v(x2);
  };
  // todas las rutas posibles (rectángulos de 1 o 2 cuadras) que no pasan por el estadio
  const RUTAS = [];
  for (let i = 0; i < 6; i++)
    for (let i2 = i + 1; i2 <= Math.min(6, i + 2); i2++)
      for (let j = 0; j < 6; j++)
        for (let j2 = j + 1; j2 <= Math.min(6, j + 2); j2++) {
          const r = [CALLES[i] + 3.5, CALLES[i2] - 3.5, CALLES[j] + 3.5, CALLES[j2] - 3.5];
          if (!cruzaEstadio(...r)) RUTAS.push(r);
        }
  const nuevoBus = (k, propio) => {
    const [x1, x2, z1, z2] = RUTAS[(k * 37 + 5) % RUTAS.length];
    const pts = [
      [x1, z1],
      [x2, z1],
      [x2, z2],
      [x1, z2],
    ];
    if (k % 3 == 1) pts.reverse();
    const [nom, c1, c2] = propio
        ? ["Autotransportes Desamparados", 0xffffff, 0x1565c0]
        : EMPRESAS[k % EMPRESAS.length],
      num = 100 + ((k * 37) % 800),
      g = MODELOS.busRuta(c1, c2, `${num} · ${propio ? "DESAMPARADOS" : nom.split(" ").pop().toUpperCase()}`);
    CS.add(g);
    const b = { g, pts, seg: k % 4, d: R(0, 30), v: 0, espera: 0, nom, num, propio, paradas: [] };
    // una parada a media cuadra en cada lado (en la acera de adentro)
    for (let s = 0; s < 4; s++) {
      const a = pts[s],
        c = pts[(s + 1) % 4],
        mx = (a[0] + c[0]) / 2,
        mz = (a[1] + c[1]) / 2,
        dx = Math.sign(c[0] - a[0]),
        dz = Math.sign(c[1] - a[1]),
        cx = (x1 + x2) / 2,
        cz = (z1 + z2) / 2,
        ox = dz ? Math.sign(cx - mx) * 6 : 0,
        oz = dx ? Math.sign(cz - mz) * 6 : 0;
      b.paradas.push(parada(mx + ox, mz + oz, Math.atan2(ox, oz)));
    }
    BUSES.push(b);
  };
  const actualizarBuses = () => {
    const propios = Math.min(6, EMP.buses),
      meta = Math.min(18, 6 + propios + (EMP.nivel - 1) * 2);
    while (BUSES.length < meta) nuevoBus(BUSES.length, BUSES.filter((b) => b.propio).length < propios);
  };
  actualizarBuses();
  const tickBuses = (dt) => {
    for (const b of BUSES) {
      const a = b.pts[b.seg],
        c = b.pts[(b.seg + 1) % 4],
        largo = Math.hypot(c[0] - a[0], c[1] - a[1]),
        ux = (c[0] - a[0]) / largo,
        uz = (c[1] - a[1]) / largo;
      // frena si tenés algo adelante (vos o tu vehículo)
      const px = P.x - b.g.position.x,
        pz = P.z - b.g.position.z,
        adelante = px * ux + pz * uz,
        lado = Math.abs(px * uz - pz * ux),
        bloqueado = adelante > 0 && adelante < 12 && lado < 2.6;
      if (b.espera > 0) {
        b.espera -= dt;
        b.v = 0;
        if (b.espera <= 0)
          b.g.children.forEach(
            (o) =>
              o.userData && o.userData.pieI && o != b.g.userData.chofer && (o.visible = Math.random() < 0.8),
          );
      } else b.v += ((bloqueado ? 0 : 10) - b.v) * Math.min(1, dt * (bloqueado ? 4 : 0.8));
      const antes = b.d;
      b.d += b.v * dt;
      // la parada a media cuadra
      if (antes < largo / 2 && b.d >= largo / 2) {
        b.espera = 4;
        const pa = b.paradas[b.seg];
        if (pa && pa.gente[0].visible) {
          pa.gente.forEach((p) => (p.visible = false)); // se suben
          pa.vuelve = R(20, 40);
        }
      }
      if (b.d >= largo) {
        b.d -= largo;
        b.seg = (b.seg + 1) % 4;
      }
      const x = a[0] + ux * Math.min(b.d, largo),
        z = a[1] + uz * Math.min(b.d, largo),
        meta = Math.atan2(-ux, -uz);
      let dh = meta - b.g.rotation.y;
      dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      b.g.rotation.y += dh * Math.min(1, dt * 5);
      b.g.position.set(x, 0.25, z);
    }
    PARADAS.forEach((pa) => {
      if (pa.vuelve > 0 && (pa.vuelve -= dt) <= 0) pa.gente.forEach((p) => (p.visible = true)); // llega más gente
    });
  };

  // ---------- 🏗 OBRAS CON GRÚAS ----------
  const OBRAS = [];
  const COL_OBRA = 0xbdbdbd;
  const nuevaObra = () => {
    const libres = LOTES.filter((l) => !l.usado && !l.obra);
    if (!libres.length) return;
    const l = libres[libres.length - 1 - (OBRAS.length % Math.max(1, libres.length))];
    l.obra = true;
    const w = 18,
      d = 18,
      g = new T.Group();
    g.position.set(l.x, 0.25, l.z);
    CS.add(g);
    // cerca amarilla
    [-1, 1].forEach((s) => {
      caja(g, w + 4, 1.6, 0.2, 0xfdd835, 0, 0.8, s * (d / 2 + 2));
      caja(g, 0.2, 1.6, d + 4, 0xfdd835, s * (w / 2 + 2), 0.8, 0);
    });
    cartel(g, "🏗 OBRA EN CONSTRUCCIÓN", 8, 1, "#f9a825", "#111111", 0, 2.4, d / 2 + 2.15, 0, true);
    // la grúa torre
    const alto = 40,
      grua = new T.Group();
    for (let k = 0; k < alto; k += 4) {
      caja(grua, 1.4, 4, 0.15, 0xffb300, 0, k + 2, 0.7);
      caja(grua, 1.4, 4, 0.15, 0xffb300, 0, k + 2, -0.7);
      caja(grua, 0.15, 4, 1.4, 0xffb300, 0.7, k + 2, 0);
      caja(grua, 0.15, 4, 1.4, 0xffb300, -0.7, k + 2, 0);
    }
    const brazo = new T.Group();
    caja(brazo, 30, 1, 1, 0xffb300, 9, 0, 0); // pluma
    caja(brazo, 10, 1, 1, 0xffb300, -6, 0, 0); // contrapluma
    caja(brazo, 3, 2.4, 2, 0x616161, -9.5, -1.2, 0); // contrapeso
    caja(brazo, 2, 2, 2, 0x455a64, 0, -1.4, 0); // cabina
    const cable = caja(brazo, 0.08, 1, 0.08, 0x212121, 16, -6, 0),
      carga = caja(brazo, 3, 1, 1.4, 0x8d6e63, 16, -12, 0);
    brazo.position.y = alto + 0.5;
    grua.add(brazo);
    grua.position.set(w / 2 + 1, 0, -d / 2 - 1);
    g.add(grua);
    // trabajadores con casco
    const obreros = [];
    for (let k = 0; k < 3; k++) {
      const p = persona(0xff6f00, pk_([0xf1c27d, 0xc68642, 0x8d5524]), 0x3e2723, 0x1565c0);
      caja(p, 0.5, 0.18, 0.5, 0xfdd835, 0, 2.1, 0);
      p.position.set(R(-6, 6), 0, d / 2 + 1);
      g.add(p);
      obreros.push({ p, f: R(0, 6) });
    }
    const pisos = new T.Group();
    g.add(pisos);
    OBRAS.push({
      l,
      g,
      w,
      d,
      brazo,
      cable,
      carga,
      pisos,
      obreros,
      n: 0,
      meta: 5 + ((Math.random() * 6) | 0),
      t: 0,
      col: tapa(l.x, l.z, w, d, 0.5),
      color: COL_ED[(l.k + 3) % COL_ED.length],
    });
  };
  const subirPisoObra = (o) => {
    const y = o.n * 3.4;
    caja(o.pisos, o.w, 0.4, o.d, COL_OBRA, 0, y + 3.2, 0); // losa
    [-1, 1].forEach((sx) =>
      [-1, 1].forEach((sz) =>
        caja(o.pisos, 0.6, 3.2, 0.6, 0x9e9e9e, sx * (o.w / 2 - 0.4), y + 1.6, sz * (o.d / 2 - 0.4)),
      ),
    );
    o.n++;
    o.col.alto = o.n * 3.4;
  };
  for (let k = 0; k < 3; k++) nuevaObra();
  const tickObras = (dt) => {
    for (const o of OBRAS.slice()) {
      o.t += dt;
      o.brazo.rotation.y = Math.sin(o.t * 0.25) * 1.4;
      const sube = (Math.sin(o.t * 0.8) + 1) / 2;
      o.carga.position.y = -6 - sube * 20 + o.n * 1.5;
      o.cable.scale.y = Math.max(1, -o.carga.position.y);
      o.cable.position.y = o.carga.position.y / 2;
      o.obreros.forEach((q) => {
        q.f += dt;
        q.p.position.x = Math.sin(q.f * 0.4) * 7;
        q.p.rotation.y = Math.cos(q.f * 0.4) > 0 ? -Math.PI / 2 : Math.PI / 2;
        caminar(q.p, q.f * 6, 1);
      });
      // un piso nuevo cada 15 segundos
      if (o.t > (o.n + 1) * 15 && o.n < o.meta) subirPisoObra(o);
      if (o.n >= o.meta && o.t > (o.meta + 2) * 15) {
        // ¡se terminó! queda un edificio de verdad y empieza otra obra
        CS.remove(o.g);
        o.col.on = false;
        o.l.usado = true;
        edificio(o.l.x, o.l.z, o.w, o.d, o.meta, o.color);
        OBRAS.splice(OBRAS.indexOf(o), 1);
        if (Math.hypot(P.x - o.l.x, P.z - o.l.z) < 150)
          aviso("🏗 ¡Se terminó de construir un edificio nuevo en la ciudad!", 2500);
        nuevaObra();
      }
    }
  };
  const tickPais = (dt, juega) => {
    tickEstadio(dt);
    if (!juega) return;
    tickBuses(dt);
    tickObras(dt);
  };

  // ===================== MENÚ Y PERSONAJE =====================
  const abrirMenu = () => {
    if (panel.dataset.abierto) return cerrarPanel();
    mostrarPanel(`<b>🏙 CIUDAD LIBRE</b>
      <button data-a="seguir">▶ Seguir jugando</button>
      <button data-a="pj">🧍 Mi personaje</button>
      <button data-a="carretera">🛣 Ir al juego de la carretera</button>
      <p style="font-size:12px;opacity:.85">↑↓←→ mover · Shift correr · Espacio saltar · E acción · F fuego · B construir · T voltereta</p>`);
  };
  const mostrarPanel = (html) => {
    panel.innerHTML = html;
    panel.dataset.abierto = "1";
    panel.style.display = "flex";
    panel.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => accionPanel(b.dataset.a, b)));
  };
  const cerrarPanel = () => {
    panel.style.display = "none";
    delete panel.dataset.abierto;
  };
  const COLS_PJ = ["#1e88e5", "#e53935", "#43a047", "#fdd835", "#8e24aa", "#212121", "#ff7043", "#ffffff"],
    PIELES = ["#ffdbac", "#f1c27d", "#c68642", "#8d5524"],
    PELOS = ["#3e2723", "#212121", "#fdd835", "#d84315", "#9e9e9e"];
  const TRAJES = [
    ["elegante", "🤵 Elegante"],
    ["gala", "🎩 De gala"],
    ["vestido", "👗 Vestido"],
    ["chofer", "🚌 Chofer"],
    ["deportivo", "🏃 Deportivo"],
    ["casual", "👕 Casual"],
  ];
  const menuPJ = () => {
    const fila = (titulo, campo, lista) =>
      `<div>${titulo}: ${lista.map((c) => `<button data-a="c:${campo}:${c}" style="background:${c};width:30px;height:30px;border:2px solid #fff;border-radius:50%"></button>`).join("")}</div>`;
    mostrarPanel(
      `<b>🧍 MI PERSONAJE</b><div>Vestimenta: ${TRAJES.map(([k, n]) => `<button data-a="t:${k}" style="padding:6px 10px;border-radius:8px;border:2px solid ${PJ_COL.traje == k ? "#ffd54f" : "#fff3"};background:#2f80ed;color:#fff">${n}</button>`).join("")}</div>${fila(PJ_COL.traje == "elegante" || PJ_COL.traje == "gala" ? "Traje" : PJ_COL.traje == "vestido" ? "Vestido" : "Camisa", "ropa", COLS_PJ)}${fila("Pantalón", "pantalon", COLS_PJ)}${fila("Piel", "piel", PIELES)}${fila("Pelo", "pelo", PELOS)}<button data-a="seguir">✅ Listo</button>`,
    );
  };
  const menuEmpresa = () => {
    mostrarPanel(`<b>🏢 SOS EL JEFE DE ${EMP.nombre.toUpperCase()}</b>
      <div>🚌 Buses trabajando: <b>${EMP.buses}</b> · 🏢 Nivel de la empresa: <b>${EMP.nivel}</b></div>
      <div>💰 Ganás solo: <b>₡${porMinuto().toLocaleString("es-CR")} por minuto</b> (mientras estés en la ciudad)</div>
      <button data-a="comprarBus">🚌 Comprar otro bus y contratar chofer · ₡${(40000 * EMP.buses).toLocaleString("es-CR")}</button>
      <div>🏙 Si agrandás la empresa, <b>crece toda la ciudad</b> y tu plantel se vuelve una terminal que usan otras empresas.</div>
      <button data-a="subirNivel">🏢 Agrandar la empresa y la ciudad · ₡${(120000 * EMP.nivel).toLocaleString("es-CR")}</button>
      <button data-a="seguir">Salir de la oficina</button>`);
  };
  const accionPanel = (a, b) => {
    if (a == "seguir") cerrarPanel();
    else if (a.startsWith("tv:")) sacarVehiculo(+a.slice(3));
    else if (a == "tuning") abrirTuning();
    else if (a.startsWith("rb:")) iniciarRB(a.slice(3));
    else if (a == "pj") menuPJ();
    else if (a == "carretera") irCarretera();
    else if (a.startsWith("t:")) {
      PJ_COL.traje = a.slice(2);
      try {
        localStorage.setItem("ciudadPJ", JSON.stringify(PJ_COL));
      } catch (e) {}
      rehacerPJ();
      pj.visible = !P.dentro || P.dentro.t.montado;
      menuPJ();
    } else if (a.startsWith("c:")) {
      const [, campo, c] = a.split(":");
      PJ_COL[campo] = parseInt(c.slice(1), 16);
      try {
        localStorage.setItem("ciudadPJ", JSON.stringify(PJ_COL));
      } catch (e) {}
      rehacerPJ();
      pj.visible = !P.dentro;
    } else if (a == "comprarBus") {
      if (pagar(40000 * EMP.buses)) {
        EMP.buses++;
        guardarEmp();
        aviso("🚌 ¡Compraste otro bus y contrataste un chofer! Ya anda por las calles de la ciudad");
        actualizarBuses();
        menuEmpresa();
      }
    } else if (a == "subirNivel") {
      if (pagar(120000 * EMP.nivel)) {
        EMP.nivel++;
        guardarEmp();
        menuEmpresa();
        crecerCiudad(true);
        actualizarBuses();
      }
    }
  };

  // ===================== ENTRAR Y SALIR DEL MODO =====================
  const irCarretera = (tipo) => {
    salir();
    if (tipo != null) $("bs").value = String(tipo);
    $("zs").value = "0";
    start();
  };
  let crecida = false;
  const entrar = () => {
    if (!crecida) ((crecida = true), crecerCiudad(false));
    if (state == "play") state = "paused";
    for (const k in keys) keys[k] = 0;
    if (E.g1) E.g1.gain.value = E.g3.gain.value = E.g4.gain.value = 0;
    $("ov").style.display = "none";
    document.body.classList.add("ciudad");
    CI.on = true;
    // empezás en el plantel de la empresa
    P.x = L.plantel.x;
    P.z = L.plantel.z;
    P.h = Math.PI;
    P.dentro = null;
    pj.visible = true;
    aviso(
      "🏙 ¡Bienvenido a la ciudad! Empezás en el plantel de tu empresa · 🪨 Misión: ir al CONCURSO ROCK BOUNCER (marca verde)",
      5000,
    );
    if (!localStorage.getItem("ciudadPJ")) setTimeout(menuPJ, 600);
  };
  const salir = () => {
    CI.on = false;
    document.body.classList.remove("ciudad");
    cerrarPanel();
    if (CONS.fantasma) (CS.remove(CONS.fantasma), (CONS.fantasma = null), (CONS.on = false));
  };
  CI.entrar = entrar;
  Object.assign(CI, {
    EMP,
    TERM,
    CS,
    CC,
    PAIS: { TALLER, ESTADIO, BUSES, PARADAS, OBRAS, sacarVehiculo, menuTaller, terminarRB, subirPisoObra },
    crecer: crecerCiudad,
    paso: (dt) => tickCiudad(dt),
    P,
    L,
    VEH,
    EDIF,
    POLI,
    CAR,
    RB,
    CONSTR,
    apretar,
    K,
    ARENA,
  });
  CI.salir = salir;
  // el botón del menú
  const btn = document.createElement("button");
  btn.id = "ciuGo";
  btn.textContent = "🏙 CIUDAD LIBRE";
  $("go").after(btn);
  btn.onclick = () => {
    audio();
    if (typeof save == "function") save();
    entrar();
  };

  // ===================== CUADRO A CUADRO =====================
  const _v = new T.Vector3(),
    m4 = new T.Matrix4(),
    q4 = new T.Quaternion(),
    e4 = new T.Euler(),
    s4 = new T.Vector3();
  let reloj = 0,
    guardarT = 0;
  // empuja algo redondo (x, z, radio) fuera de las cajas; devuelve true si chocó
  const empujar = (o, r) => {
    let pego = false;
    for (const c of colisiones) {
      if (!c.on || (o.y || 0) > c.alto) continue;
      const nx = Math.max(c.x0, Math.min(o.x, c.x1)),
        nz = Math.max(c.z0, Math.min(o.z, c.z1)),
        dx = o.x - nx,
        dz = o.z - nz,
        d = Math.hypot(dx, dz);
      if (d < r) {
        pego = true;
        if (d > 0.001) {
          o.x = nx + (dx / d) * r;
          o.z = nz + (dz / d) * r;
        } else o.x = c.x1 + r;
      }
    }
    return pego;
  };
  const cerca = (l, d = 4) => l && Math.hypot(P.x - l.x, P.z - l.z) < d;
  const tickCiudad = (dt) => {
    reloj += dt;
    const juega = !panel.dataset.abierto;
    // ----- el personaje o el vehículo -----
    const v = P.dentro;
    if (juega && P.preso > 0) P.preso -= dt;
    if (juega && !v && !P.enCasa) {
      const corre = tecla("ShiftLeft", "ShiftRight"),
        vel = (corre ? 10 : 5.5) * (P.hambre > 0 ? 1 : 0.6);
      if (IZQ()) P.h += 2.6 * dt;
      if (DER()) P.h -= 2.6 * dt;
      let mov = ARR() ? 1 : ABA() ? -0.6 : 0;
      P.x -= Math.sin(P.h) * mov * vel * dt;
      P.z -= Math.cos(P.h) * mov * vel * dt;
      if (pulso("Space") && P.y <= 0.01) P.vy = 6;
      P.vy -= 18 * dt;
      P.y = Math.max(0, P.y + P.vy * dt);
      empujar(P, 0.5);
      P.fase += dt * vel * 1.6 * Math.abs(mov);
      caminar(pj, P.fase, Math.abs(mov));
      const suelo = altura(P.x, P.z);
      pj.position.set(P.x, Math.max(P.y, suelo) + 0.25, P.z);
      pj.rotation.y = P.h;
    } else if (P.enCasa) {
      if (IZQ()) P.h += 2.6 * dt;
      if (DER()) P.h -= 2.6 * dt;
      const mov = ARR() ? 1 : ABA() ? -0.6 : 0;
      P.x = Math.max(CASA_IN.x - 10, Math.min(CASA_IN.x + 10, P.x - Math.sin(P.h) * mov * 5 * dt));
      P.z = Math.max(CASA_IN.z - 7, Math.min(CASA_IN.z + 7.5, P.z - Math.cos(P.h) * mov * 5 * dt));
      P.fase += dt * 8 * Math.abs(mov);
      caminar(pj, P.fase, Math.abs(mov));
      pj.position.set(P.x, 0.1, P.z);
      pj.rotation.y = P.h;
    } else if (v && juega) {
      const t = v.t;
      const g = ARR() ? 1 : 0,
        b = ABA() ? 1 : 0;
      if (g) v.v += t.acc * dt;
      if (b) v.v -= (v.v > 0 ? t.acc * 1.6 : t.acc * 0.6) * dt;
      if (!g && !b) v.v *= Math.pow(0.6, dt);
      v.v = Math.max(-t.max * 0.35, Math.min(t.max * (CAR.on && CAR.cuenta > 0 ? 0 : 1), v.v));
      const giro = t.giro * Math.min(1, Math.abs(v.v) / 6) * Math.sign(v.v);
      if (v.y < 0.3 + altura(v.x, v.z)) {
        if (IZQ()) v.h += giro * dt;
        if (DER()) v.h -= giro * dt;
      }
      v.x -= Math.sin(v.h) * v.v * dt;
      v.z -= Math.cos(v.h) * v.v * dt;
      if (empujar(v, t.r * 0.8) && Math.abs(v.v) > 4) {
        aviso("💥 ¡Choque!", 800);
        v.v *= -0.3;
      }
      // altura: piedras, rampas y saltos
      const suelo = altura(v.x, v.z),
        sAdel = altura(v.x - Math.sin(v.h) * 1.5, v.z - Math.cos(v.h) * 1.5),
        sAtr = altura(v.x + Math.sin(v.h) * 1.5, v.z + Math.cos(v.h) * 1.5);
      if (v.y <= suelo + 0.05) {
        const subida = (sAdel - sAtr) / 3;
        if (v.vy <= 0 && subida > 0.25 && v.v > 8) v.vy = subida * v.v * 0.9; // sale volando de la piedra o rampa
        if (v.vy <= 0) {
          if (v.spin) {
            // aterrizó de una voltereta
            const vueltas = Math.round(v.spin / (Math.PI * 2));
            if (Math.abs(v.spin - vueltas * Math.PI * 2) < 0.9 && vueltas > 0) {
              if (RB.on) ((RB.puntos += 150 * vueltas), (RB.vueltas += vueltas));
              ESTADIO.grito = Math.max(ESTADIO.grito, 1 + vueltas);
              aviso(
                `🤸 ¡${vueltas} voltereta${vueltas > 1 ? "s" : ""}!${RB.on ? " +" + 150 * vueltas + " puntos" : ""}`,
                1500,
              );
            } else aviso("😵 ¡Caíste mal!", 1200);
            v.spin = 0;
          }
          v.y = suelo;
          v.vy = 0;
          v.rx = Math.atan2(sAdel - sAtr, 3);
        }
      }
      if (v.y > suelo + 0.05 || v.vy > 0) {
        v.vy -= 20 * dt;
        v.y += v.vy * dt;
        if (v.y < suelo) v.y = suelo;
        if (RB.on) {
          RB.aire += dt;
          RB.puntos += dt * 40;
          RB.alto = Math.max(RB.alto, v.y);
        }
        if (tecla("KeyT", "TT")) v.spin += dt * 7;
      }
      v.g.position.set(v.x, v.y + 0.25, v.z);
      v.g.rotation.set(-v.rx - v.spin, v.h, 0, "YXZ");
      P.x = v.x;
      P.z = v.z;
      // a la carretera por la salida
      if (v.x > SALIDA.x1 - 30 && Math.abs(v.z) < 10) {
        aviso("🛣 ¡Saliste a la carretera!", 1500);
        irCarretera(v.vc != null ? v.vc : t.vc);
        return;
      }
    }
    // ----- hambre -----
    if (juega) {
      P.hambre = Math.max(0, P.hambre - dt * 0.35);
      if (P.hambre == 0 && Math.floor(reloj) % 12 == 0 && reloj % 1 < dt)
        aviso("🍗 ¡Tenés hambre! Comé en tu casa o en la tienda");
    }
    // ----- E: la acción según dónde estés -----
    let txt = "";
    if (!juega) txt = "";
    else if (P.enCasa) {
      const refri = Math.hypot(P.x - (CASA_IN.x - 9), P.z - (CASA_IN.z - 6)) < 3,
        cama = Math.hypot(P.x - (CASA_IN.x + 8), P.z - (CASA_IN.z - 5)) < 3.5,
        puerta = Math.hypot(P.x - CASA_IN.x, P.z - (CASA_IN.z + 7)) < 2.5;
      txt = refri
        ? "E: comer 🍗"
        : cama
          ? "E: dormir 🛏"
          : puerta
            ? "E: salir de la casa 🚪"
            : "Tu casa · andá a la refri, la cama o la puerta";
      if (pulso("KeyE")) {
        if (refri) ((P.hambre = 100), aviso("😋 ¡Comiste rico! Hambre llena"));
        else if (cama)
          ((P.hambre = Math.min(100, P.hambre + 20)), aviso("😴 Dormiste una siesta… ¡qué rico!"));
        else if (puerta) {
          P.enCasa = false;
          P.x = L.casa.x;
          P.z = L.casa.z + 1.5;
          P.h = Math.PI;
        }
      }
    } else if (!v) {
      const veh = VEH.find((q) => Math.hypot(q.x - P.x, q.z - P.z) < q.t.r + 1.6);
      if (veh) txt = `E: subirte: ${veh.nombre || veh.t.n}`;
      else if (cerca(L.casa)) txt = L.casa.txt;
      else if (cerca(L.oficina)) txt = L.oficina.txt;
      else if (cerca(L.tienda)) txt = L.tienda.txt;
      else if (cerca(L.comidas)) txt = L.comidas.txt;
      else if (cerca(L.banco, 5)) txt = L.banco.txt;
      else if (cerca(L.taller, 5)) txt = L.taller.txt;
      else if (cerca(L.rock, 6)) txt = "Subite al crawler verde y apretá E aquí para el concurso";
      else if (cerca(L.carrera, 6)) txt = "Subite a un vehículo para la carrera";
      if (pulso("KeyE")) {
        if (veh) subirse(veh);
        else if (cerca(L.casa)) {
          P.enCasa = true;
          P.x = CASA_IN.x;
          P.z = CASA_IN.z + 6;
          P.h = 0;
          aviso("🏠 Estás en tu casa", 1500);
        } else if (cerca(L.oficina)) menuEmpresa();
        else if (cerca(L.taller, 5)) menuTaller();
        else if (cerca(L.comidas) || cerca(L.tienda)) {
          if (P.hambre >= 99) aviso("😊 No tenés hambre");
          else if (pagar(1500)) ((P.hambre = 100), aviso("🍔 Compraste comida · ¡qué rico! −₡1 500"));
        }
      }
      // mantener E: asaltar
      const lugar = cerca(L.banco, 5) ? "banco" : cerca(L.tienda) ? "tienda" : null;
      if (lugar && tecla("KeyE") && !pulsos.KeyE) {
        if (asalto.lugar != lugar) asalto.t = 0;
        asalto.lugar = lugar;
        asalto.t += dt;
        if (asalto.t >= 0)
          txt = `💰 Asaltando… ${Math.min(100, Math.round((asalto.t / (lugar == "banco" ? 5 : 2.5)) * 100))}%`;
        if (asalto.t > (lugar == "banco" ? 5 : 2.5)) {
          const botin = lugar == "banco" ? 60000 : 12000;
          ganar(botin);
          asalto.t = -999;
          buscado(
            lugar == "banco" ? 4 : 2,
            `💰 ¡Asaltaste ${lugar == "banco" ? "el BANCO" : "la tienda"}! +₡${botin.toLocaleString("es-CR")}`,
          );
        }
      } else if (!tecla("KeyE")) asalto.t = 0;
    } else {
      txt = `${v.nombre || v.t.n} · E: bajarte`;
      if (cerca(L.carrera, 8) && !CAR.on) txt = "E: empezar la CARRERA 🏁";
      if (cerca(L.rock, 8) && !RB.on)
        txt = v.t.crawler
          ? "E: ¡empezar el CONCURSO ROCK BOUNCER! 🪨"
          : "El concurso es con el crawler verde";
      if (cerca(L.oficina, 6)) txt += " · bajate para entrar a la oficina";
      if (cerca(L.taller, 8)) txt = "E: entrar al TALLER 🔧 (cambiar de vehículo o tuning)";
      if (pulso("KeyE")) {
        if (cerca(L.carrera, 8) && !CAR.on) empezarCarrera();
        else if (cerca(L.rock, 8) && !RB.on && v.t.crawler) empezarRB();
        else if (cerca(L.taller, 8)) menuTaller();
        else bajarse();
      }
    }
    // ----- F: fuego -----
    if (juega && pulso("KeyF") && !P.enCasa) {
      const e = EDIF.find(
        (q) =>
          !q.noQuemar &&
          !q.caido &&
          q.fuego < 0 &&
          Math.max(Math.abs(P.x - q.x) - q.w / 2, Math.abs(P.z - q.z) - q.d / 2) < 6,
      );
      if (e) quemar(e);
      else aviso("🔥 Acercate a un edificio para prenderle fuego", 1500);
    }
    // ----- B: construir -----
    if (juega && pulso("KeyB") && !P.enCasa) {
      CONS.on = !CONS.on;
      if (CONS.on) {
        elegirPieza(CONS.k);
        aviso("🏗 Modo construir: 1 pared · 2 casita · 3 rampa · 4 torre · R girar · E poner · B salir", 4000);
      } else if (CONS.fantasma) (CS.remove(CONS.fantasma), (CONS.fantasma = null));
    }
    if (CONS.on && CONS.fantasma) {
      ["Digit1", "Digit2", "Digit3", "Digit4"].forEach((d, k) => pulso(d) && elegirPieza(k));
      if (pulso("KeyR")) CONS.ry = (CONS.ry || 0) + Math.PI / 2;
      const p = PIEZAS[CONS.k],
        x = P.x - Math.sin(P.h) * 9,
        z = P.z - Math.cos(P.h) * 9,
        ry = P.h + (CONS.ry || 0);
      CONS.fantasma.position.set(x, 0.25, z);
      CONS.fantasma.rotation.y = ry;
      txt = `🏗 ${p.n} · ₡${p.costo.toLocaleString("es-CR")} · E poner · 1-4 cambiar · R girar · B salir`;
      if (!P.dentro && K.KeyE && !CONS.puso) {
        CONS.puso = true;
        if (pagar(p.costo)) {
          const g = hacerPieza(p);
          g.position.set(x, 0.25, z);
          g.rotation.y = ry;
          CS.add(g);
          const c = { tipo: p.tipo, x, z, ry, g };
          CONSTR.push(c);
          if (p.tipo != "rampa") {
            const girado = Math.abs(Math.sin(ry)) > 0.7;
            c.col = tapa(x, z, girado ? p.d : p.w, girado ? p.w : p.d, p.h);
          }
          aviso(`🏗 Pusiste: ${p.n}`, 1200);
        }
      }
      if (!K.KeyE) CONS.puso = false;
    }
    // ----- el portón del plantel se abre cuando te acercás -----
    const dP = Math.hypot(P.x - PORTON.x, P.z - PORTON.z);
    moverTerminal(dt);
    tickPais(dt, juega);
    PORTON.abre += ((dP < 24 ? 1 : 0) - PORTON.abre) * Math.min(1, dt * 1.5);
    PORTON.hojas.forEach((o) => (o.h.position.x = PORTON.x + o.s * (4 + PORTON.abre * 7.5)));
    PORTON.col.on = PORTON.abre < 0.8;
    // ----- en el monociclo: vas parado encima y te inclinás -----
    if (v && v.t.montado) {
      const incl = Math.max(-0.35, Math.min(0.35, v.v * 0.025));
      v.g.rotation.set(-incl, v.h, 0, "YXZ");
      pj.visible = true;
      pj.position.set(v.x - Math.sin(v.h) * incl * 1.2, v.y + 0.6, v.z - Math.cos(v.h) * incl * 1.2);
      pj.rotation.set(-incl, v.h, 0, "YXZ");
      caminar(pj, 0, 0);
    }
    // ----- empresa: ganás plata sola -----
    empT += dt;
    if (empT >= 60) {
      empT = 0;
      ganar(porMinuto());
      aviso(`🏢 Tu empresa ganó ₡${porMinuto().toLocaleString("es-CR")} este minuto`, 2000);
    }
    // ----- tráfico -----
    for (const c of TRAF) {
      if (c.hit > 0) {
        c.hit -= dt;
        c.vy -= 20 * dt;
        c.y = Math.max(0, c.y + c.vy * dt);
        c.g.rotation.z += dt * 5;
        c.g.position.set(c.x, c.y + 0.25, c.z);
        if (c.hit <= 0) ((c.g.rotation.z = 0), (c.y = 0));
        continue;
      }
      // frena si hay alguien adelante (así se arma la presa)
      let libre = 99;
      const mira = (ox, oz) => {
        const fx = (ox - c.x) * c.dx + (oz - c.z) * c.dz,
          lado = Math.abs((ox - c.x) * c.dz - (oz - c.z) * c.dx);
        if (fx > 0 && lado < 2.2) libre = Math.min(libre, fx);
      };
      for (const o of TRAF) if (o != c) mira(o.x, o.z);
      for (const o of VEH) mira(o.x, o.z);
      if (!v) mira(P.x, P.z);
      POLI.forEach((p) => mira(p.x, p.z));
      const maxV = c.presa ? (Math.sin(reloj * 0.4 + c.x * 0.1) > 0.3 ? 3 : 0) : c.max;
      const quiere = libre < 7 ? 0 : libre < 14 ? maxV * 0.4 : maxV;
      c.v += (quiere - c.v) * Math.min(1, dt * 2.5);
      c.x += c.dx * c.v * dt;
      c.z += c.dz * c.v * dt;
      if (c.presa) {
        if (c.x < SALIDA.x0 + 8) c.x = SALIDA.x1 - 10;
        if (c.x > SALIDA.x1 - 5) c.x = SALIDA.x0 + 12;
      } else {
        // en las esquinas a veces dobla
        const sobre = c.dx != 0 ? c.x : c.z;
        const esquina = CALLES.find((k) => Math.abs(sobre - k) < c.v * dt + 0.01);
        if (esquina != null && Math.random() < 0.35 && !c.giro) {
          c.giro = 1;
          const nd = Math.random() < 0.5 ? 1 : -1;
          if (c.dx != 0) {
            const calle = c.z - -c.dx * 3.5;
            c.x = esquina - nd * 3.5;
            c.dx = 0;
            c.dz = nd;
            c.z = calle;
          } else {
            const calle = c.x + c.dz * 3.5;
            c.z = esquina + nd * 3.5;
            c.dz = 0;
            c.dx = nd;
            c.x = calle;
          }
        } else if (esquina == null) c.giro = 0;
        // vuelve a entrar por el otro lado
        if (c.x > 255) c.x = -255;
        if (c.x < -255) c.x = 255;
        if (c.z > 255) c.z = -255;
        if (c.z < -255) c.z = 255;
      }
      c.g.position.set(c.x, 0.25, c.z);
      c.g.rotation.y = Math.atan2(-c.dx, -c.dz);
      // si lo chocás fuerte, sale volando
      if (v && Math.hypot(v.x - c.x, v.z - c.z) < v.t.r + 1.6 && Math.abs(v.v) > 8) {
        c.hit = 1.5;
        c.vy = Math.abs(v.v) * 0.5;
        v.v *= 0.6;
        aviso("💥 ¡Chocaste un carro!", 900);
      }
    }
    // ----- gente -----
    GENTE.forEach((p) => {
      p.a += p.v * dt * 10;
      const x = p.cx + Math.cos(p.a) * 34.5,
        z = p.cz + Math.sin(p.a) * 34.5;
      const cx = Math.max(p.cx - 34.5, Math.min(p.cx + 34.5, x)),
        cz = Math.max(p.cz - 34.5, Math.min(p.cz + 34.5, z));
      p.g.rotation.y = Math.atan2(cx - p.g.position.x, cz - p.g.position.z);
      p.g.position.set(cx, 0.25, cz);
      p.fase += dt * 8;
      caminar(p.g, p.fase, 1);
    });
    // ----- policía -----
    if (P.estrellas == 0 && POLI.length) {
      POLI.forEach((p) => CS.remove(p.g));
      POLI.length = 0;
    }
    if (P.estrellas > 0 && juega) {
      while (POLI.length < Math.min(5, P.estrellas)) ponerPoli();
      let alguna = false;
      POLI.forEach((p) => {
        const dx = P.x - p.x,
          dz = P.z - p.z,
          d = Math.hypot(dx, dz);
        if (d < 70) alguna = true;
        const ang = Math.atan2(-dx, -dz);
        let dif = ang - p.h;
        while (dif > Math.PI) dif -= Math.PI * 2;
        while (dif < -Math.PI) dif += Math.PI * 2;
        p.h += Math.max(-2, Math.min(2, dif * 3)) * dt;
        p.v = Math.min(d < 18 ? Math.max(0, (d - 3) * 1.6) : 26 + P.estrellas * 2, p.v + 14 * dt); // frena al llegar
        p.x -= Math.sin(p.h) * p.v * dt;
        p.z -= Math.cos(p.h) * p.v * dt;
        if (empujar(p, 1.8)) {
          p.v *= 0.5;
          p.trabado = (p.trabado || 0) + dt;
        } else p.trabado = 0;
        // si se trabó en un edificio, aparece en la calle más cerca de vos
        if (p.trabado > 1) {
          const cx = CALLES.reduce((a, b) => (Math.abs(b - P.x) < Math.abs(a - P.x) ? b : a)),
            cz = CALLES.reduce((a, b) => (Math.abs(b - P.z) < Math.abs(a - P.z) ? b : a));
          if (Math.abs(cx - P.x) < Math.abs(cz - P.z))
            ((p.x = cx), (p.z = P.z + (Math.random() < 0.5 ? -30 : 30)));
          else ((p.z = cz), (p.x = P.x + (Math.random() < 0.5 ? -30 : 30)));
          p.trabado = 0;
          p.v = 10;
        }
        p.g.position.set(p.x, 0.25, p.z);
        p.g.rotation.y = p.h;
        const prende = Math.floor(reloj * 6) % 2;
        p.g.userData.luces.forEach((l, k) => (l.visible = (k + prende) % 2 == 0));
        const quieto = v ? Math.abs(v.v) < 4 : true;
        if (d < (v ? 7 : 5.5) && quieto) p.cerca += dt;
        else p.cerca = Math.max(0, p.cerca - dt);
        if (p.cerca > 1.5) arrestar();
      });
      // las estrellas bajan si te escondés
      if (!alguna) {
        P.estrT += dt;
        if (P.estrT > 20) {
          P.estrT = 0;
          P.estrellas--;
          aviso(
            P.estrellas
              ? `😮‍💨 Te perdieron un poco: ${"⭐".repeat(P.estrellas)}`
              : "😎 ¡Te escapaste de la policía!",
          );
          if (POLI.length > P.estrellas) CS.remove(POLI.pop().g);
        }
      } else P.estrT = 0;
    }
    estr.textContent = P.estrellas ? "⭐".repeat(P.estrellas) : "";
    // ----- edificios quemándose y cayéndose -----
    EDIF.forEach((e) => {
      if (e.fuego < 0) return;
      if (juega) e.fuego += dt;
      const t = e.fuego,
        n = e.pisos.length;
      // el fuego sube piso por piso y los pone negros
      e.pisos.forEach((p, k) => {
        const neg = Math.max(0, Math.min(1, (t - k * 1.5) / 8));
        if (p.m.material.color && !p.cOrig) ((p.cOrig = p.m.material.color.clone()), (p.vOrig = 0x9ec6e0));
        p.m.material.color.copy(p.cOrig).lerp(_negro, neg * 0.9);
        p.v.forEach((w) =>
          w.material.color.setHex(
            neg > 0.2 ? (Math.floor(reloj * 8 + k) % 2 ? 0xff6d00 : 0xffab40) : 0x9ec6e0,
          ),
        );
      });
      // llegan los bomberos
      if (t > 8 && !BOMB.e) {
        BOMB.e = e;
        BOMB.t = 0;
        BOMB.g.visible = true;
        aviso("🚒 ¡Llegaron los bomberos!", 1800);
      }
      // se derrumba: cada piso se cae de arriba para abajo
      const DERR = 26;
      if (t > DERR) {
        const caidos = Math.min(n, Math.floor((t - DERR) / 0.9) + 1);
        for (let k = n - 1; k >= n - caidos; k--) {
          const p = e.pisos[k];
          if (!p.cae) {
            p.cae = { t: 0, rz: R(-0.4, 0.4), vy: 0 };
            escombros(e.x, k * 3.4 + 2, e.z, e.w, e.d, 14);
            if (Math.hypot(P.x - e.x, P.z - e.z) < 120) CI.temblor = 0.6;
          }
          p.cae.t += dt;
          p.cae.vy -= 20 * dt;
          p.g.position.y = Math.max(-3.4 * (k + 1), p.g.position.y + p.cae.vy * dt);
          p.g.rotation.z = p.cae.rz * Math.min(1, p.cae.t);
        }
        if (caidos >= n && !e.caido) {
          e.caido = 1;
          e.col.on = false;
          // queda un montón de escombros
          for (let k = 0; k < 6; k++)
            caja(
              CS,
              R(3, 8),
              R(1, 3),
              R(3, 8),
              0x5d5752,
              e.x + R(-e.w / 3, e.w / 3),
              0.8,
              e.z + R(-e.d / 3, e.d / 3),
            ).rotation.y = R(0, 3);
          aviso("🏚 ¡El edificio se derrumbó!", 2000);
        }
      }
      if (t > DERR + n * 0.9 + 14) {
        e.fuego = -2; // ya terminó
        LLAMAS.forEach((l) => l.e == e && ((l.e = null), (l.s.material.opacity = 0)));
        HUMOS.forEach((h) => h.e == e && ((h.e = null), (h.s.material.opacity = 0)));
        if (BOMB.e == e) ((BOMB.e = null), (BOMB.g.visible = false));
      }
    });
    LLAMAS.forEach((l) => {
      if (!l.e) return;
      const e = l.e,
        t = e.fuego,
        sube = Math.min(e.pisos.length, 1 + t / 1.5),
        k = l.piso % Math.ceil(sube),
        fuerza = Math.min(1, t / 5) * (e.caido ? 0.5 : 1);
      l.f += dt * 9;
      const y = e.caido ? 1.5 : k * 3.4 + 2;
      l.s.position.set(e.x + l.dx, y + Math.sin(l.f) * 0.3, e.z + l.dz);
      l.s.scale.set(3 * fuerza + 1, (4 + Math.sin(l.f) * 1.2) * fuerza + 1, 1);
      l.s.material.opacity = 0.95 * fuerza;
    });
    HUMOS.forEach((h) => {
      if (!h.e) return;
      const e = h.e;
      h.t = (h.t + dt * 0.25) % 1;
      h.s.position.set(e.x + h.t * 10, e.alto * (e.caido ? 0.2 : 1) + h.t * 40, e.z);
      h.s.scale.setScalar(6 + h.t * 26);
      h.s.material.opacity = 0.75 * (1 - h.t) * Math.min(1, e.fuego / 3);
    });
    if (BOMB.e) {
      const e = BOMB.e;
      BOMB.t += dt;
      const k = Math.min(1, BOMB.t / 4);
      BOMB.g.position.set(e.x + e.w / 2 + 10, 0.25, e.z + e.d / 2 + 8 + (1 - k) * 120);
    }
    let ne = 0;
    ESC.forEach((p) => {
      if (p.y < -50) return;
      if (!p.quieto) {
        p.vy -= 20 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.rx += dt * 3;
        if (p.y < p.s / 2)
          ((p.y = p.s / 2), (p.quieto = Math.abs(p.vy) < 3), (p.vy *= -0.3), (p.vx *= 0.5), (p.vz *= 0.5));
      }
      m4.compose(
        _v.set(p.x, p.y, p.z),
        q4.setFromEuler(e4.set(p.rx, p.rx * 0.7, 0)),
        s4.set(p.s, p.s * 0.6, p.s),
      );
      escMesh.setMatrixAt(ne++, m4);
    });
    escMesh.count = ne;
    escMesh.instanceMatrix.needsUpdate = true;
    // ----- carrera -----
    if (CAR.on) {
      if (CAR.cuenta > 0) {
        const antes = Math.ceil(CAR.cuenta);
        CAR.cuenta -= dt;
        if (Math.ceil(CAR.cuenta) != antes)
          aviso(CAR.cuenta > 0 ? `🏁 ${Math.ceil(CAR.cuenta)}…` : "🏁 ¡YA!", 900);
      } else {
        CAR.t += dt;
        const p = PUNTOS[CAR.i];
        p.m.rotation.y += dt * 2;
        if (Math.hypot(P.x - p.x, P.z - p.z) < 8) {
          p.m.visible = false;
          CAR.i++;
          if (CAR.i >= PUNTOS.length) {
            const lugar = 1 + CAR.rivales.filter((r) => r.fin).length,
              premio = [0, 50000, 25000, 10000, 3000][lugar];
            ganar(premio);
            aviso(
              `🏁 ¡LLEGASTE ${lugar}°! Tiempo ${CAR.t.toFixed(1)} s · +₡${premio.toLocaleString("es-CR")}`,
              4500,
            );
            CAR.on = false;
            CAR.rivales.forEach((r) => CS.remove(r.g));
            CAR.rivales = [];
          } else PUNTOS[CAR.i].m.visible = true;
        }
        CAR.rivales.forEach((r) => {
          if (r.fin) return;
          const q = PUNTOS[r.i],
            dx = q.x - r.x,
            dz = q.z - r.z,
            d = Math.hypot(dx, dz);
          r.v = Math.min(r.max, r.v + 10 * dt);
          r.x += (dx / d) * r.v * dt;
          r.z += (dz / d) * r.v * dt;
          r.g.position.set(r.x, 0.25, r.z);
          r.g.rotation.y = Math.atan2(-dx, -dz);
          if (d < 6) {
            r.i++;
            if (r.i >= PUNTOS.length) r.fin = 1;
          }
        });
      }
    }
    // ----- rock bouncer -----
    if (RB.on) {
      RB.t -= dt;
      txt = `🏟 ${RB_MODOS[RB.modo][0]} · ⏱ ${Math.max(0, Math.ceil(RB.t))} s · ⭐ ${puntosRB()} puntos · T voltereta en el aire`;
      if (v && Math.abs(v.x - ARENA.x) < 56 && Math.abs(v.z - ARENA.z) < 60)
        RB.puntos += dt * Math.max(0, v.y - 1) * 6; // subir piedras da puntos
      if (RB.t <= 0) {
        RB.on = false;
        RB.hecho = true;
        terminarRB();
      }
    }
    if (!txt && !RB.hecho && !P.enCasa)
      txt = "🪨 Misión: ir al CONCURSO ROCK BOUNCER (en la arena de piedras, marca verde)";
    ayuda.textContent = txt;
    // ----- panel de arriba -----
    const w = plata();
    info.innerHTML = `🧍 ${v ? v.nombre || v.t.n : P.enCasa ? "En tu casa" : "A pie"}<br>₡ ${w == Infinity ? "∞" : w.toLocaleString("es-CR")}<br>🍗 Hambre ${Math.round(P.hambre)}%<br>🏢 Empresa: ${EMP.buses} bus${EMP.buses > 1 ? "es" : ""} · ₡${porMinuto().toLocaleString("es-CR")}/min`;
    // ----- guardar la plata de vez en cuando -----
    guardarT += dt;
    if (guardarT > 10 && typeof save == "function") ((guardarT = 0), save());
    // ----- mensaje -----
    if (avisoT > 0 && (avisoT -= dt) <= 0) $c("msg").style.opacity = 0;
    // ----- cámara -----
    const o = v || P,
      dist = v ? 9 + v.t.r * 1.2 : 6,
      alto = v ? 4 + v.t.r * 0.5 : 3,
      h = o.h;
    _v.set(o.x + Math.sin(h) * dist, (o.y || 0) + alto, o.z + Math.cos(h) * dist);
    if (P.enCasa)
      _v.set(
        Math.max(CASA_IN.x - 10, Math.min(CASA_IN.x + 10, P.x + Math.sin(P.h) * 4)),
        3.4,
        Math.max(CASA_IN.z - 7, Math.min(CASA_IN.z + 7.5, P.z + Math.cos(P.h) * 4)),
      );
    // que la cámara no se meta dentro de un edificio: se acerca a vos si hay algo en medio
    if (!P.enCasa) {
      const ox = o.x,
        oz = o.z;
      for (let k = 1; k <= 8; k++) {
        const f = k / 8,
          px = ox + (_v.x - ox) * f,
          pz = oz + (_v.z - oz) * f;
        if (
          colisiones.some(
            (c) =>
              c.on && c.alto > 2 && px > c.x0 - 0.5 && px < c.x1 + 0.5 && pz > c.z0 - 0.5 && pz < c.z1 + 0.5,
          )
        ) {
          const g = Math.max(0.15, (k - 1) / 8);
          _v.x = ox + (_v.x - ox) * g;
          _v.z = oz + (_v.z - oz) * g;
          _v.y += (1 - g) * 3;
          break;
        }
      }
    }
    CC.position.lerp(_v, Math.min(1, dt * 6));
    if (CI.temblor > 0) {
      CI.temblor -= dt;
      CC.position.x += R(-0.3, 0.3) * CI.temblor;
      CC.position.y += R(-0.3, 0.3) * CI.temblor;
    }
    CC.lookAt(o.x, (o.y || 0) + 1.5, o.z);
    sol.position.set(CC.position.x + 120, 200, CC.position.z + 80);
  };
  const _negro = new T.Color(0x151515);

  // el bucle: si estás en la ciudad, se actualiza y se dibuja la ciudad en vez de la carretera
  let ultimo = performance.now();
  const loopAntes = loop;
  loop = function (n) {
    if (!CI.on) {
      ultimo = n;
      return loopAntes(n);
    }
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0, (n - ultimo) / 1000));
    ultimo = n;
    try {
      tickCiudad(dt);
      // la ciudad es plana: sin las curvas y lomas que la carretera dibuja en la tarjeta de video
      const bw = BEND.w,
        cw = CURVA.w,
        ex = rd.toneMappingExposure;
      BEND.w = CURVA.w = 0;
      rd.toneMappingExposure = 0.72;
      rd.render(CS, CC);
      BEND.w = bw;
      CURVA.w = cw;
      rd.toneMappingExposure = ex;
    } catch (e) {
      console.error(e);
    }
  };
})();
