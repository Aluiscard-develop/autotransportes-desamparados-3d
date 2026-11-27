// =====================================================================
// AEROPUERTO (zona 59) y AVIÓN DE PASAJEROS (vehículo 41). Se carga después de js/pistas.js.
//   AEROPUERTO · pista de aterrizaje a la derecha, terminal, torre de control, hangares y aviones parqueados
//   AVIÓN      · despega como el trike (acelerá con ↑ en la carretera) pero va mucho más rápido y alto
//   VIAJES     · en modo normal: llevás pasajeros a otro país. Arriba dice a dónde vas y cuánto falta;
//                cuando llegás, bajá (↓) y aterrizá para dejar a los pasajeros y cobrar el viaje
//   BOMBAS     · en modo apocalipsis (o Fin del mundo, o con una tormenta de la computadora prendida):
//                volando, la tecla F (o 💥) suelta bombas
// Los números están en AJUSTES.aeropuerto (js/ajustes.js).
// =====================================================================
(function () {
  if (NZ <= 59) return;
  const A = AJUSTES.aeropuerto,
    { caja, cilindro, cartel, compartir, mat, fusionar, llamaTex, VIDRIO, DER, IZQ } = MUNDO;
  const ZONA = 59,
    Z0 = -ZONA * 1000,
    FIN = Z0 - 1000 + 120; // es la última zona: el escenario llega hasta FIN

  // ===================== EL AVIÓN (mira hacia -z) =====================
  const hacerAvion = (g, colorFranja = 0x1565c0) => {
    const cuerpo = cilindro(g, 1.25, 15, 0xf5f5f5, 0, 2.3, 0, { metalness: 0.3, roughness: 0.35 });
    cuerpo.rotation.x = Math.PI / 2;
    const nariz = new T.Mesh(compartir(new T.SphereGeometry(1.25, 16, 10)), mat(0xf5f5f5));
    nariz.scale.set(1, 1, 1.6);
    nariz.position.set(0, 2.3, -7.5);
    g.add(nariz);
    caja(g, 2.55, 0.35, 15, colorFranja, 0, 2.1, 0); // franja
    caja(g, 1.6, 0.45, 0.5, 0x263238, 0, 2.8, -8.4, VIDRIO); // cabina del piloto
    for (let i = 0; i < 9; i++)
      [-1, 1].forEach((s) => caja(g, 0.05, 0.3, 0.35, 0x263238, s * 1.24, 2.65, -5 + i * 1.2)); // ventanillas
    const ala = caja(g, 17, 0.25, 3.2, 0xe0e0e0, 0, 1.9, 0.5);
    ala.rotation.y = 0;
    [-4.5, 4.5].forEach((x) => {
      const motor = cilindro(g, 0.6, 2.2, 0x9e9e9e, x, 1.3, -0.4, { metalness: 0.6 });
      motor.rotation.x = Math.PI / 2;
    });
    caja(g, 6, 0.2, 1.8, 0xe0e0e0, 0, 2.6, 7); // alas de atrás
    caja(g, 0.25, 3, 2.4, colorFranja, 0, 4, 7); // cola
    // tren de aterrizaje
    [-1.6, 1.6].forEach((x) => cilindro(g, 0.1, 1.2, 0x555555, x, 0.8, 0.5));
    cilindro(g, 0.1, 1.2, 0x555555, 0, 0.8, -6);
    return g;
  };
  mkV(41, (g, w) => {
    hacerAvion(g);
    [-1.6, 1.6].forEach((x) => wh(g, 0.4, 0.3, x, 0.4, 0.5, 0x1d1d1d, 0x9e9e9e, w));
    wh(g, 0.35, 0.25, 0, 0.35, -6, 0x1d1d1d, 0x9e9e9e, w);
  });
  PVS.push(
    Object.assign({}, PVS[6], {
      acc: 11,
      max: 40,
      fs: 75, // velocidad volando (m/s): unos 270 km/h
      sube: 18,
      alaFuerte: 1,
      avion: 1,
      hl: 7,
      hw: 3,
      cd: 24, // la cámara va más lejos y alta (el avión es grande)
      ch: 8,
    }),
  );
  VN.push("Avión de pasajeros");
  VI.push("✈");
  TUN.push({});

  // ===================== AEROPUERTO =====================
  ZN.push("✈ Aeropuerto internacional");
  CLIMA[ZONA] = { suelo: 0x6f9a5b };
  EXR.push([Z0, Z0 - 1000]);
  EXRL.push([Z0, Z0 - 1000]);
  const G = new T.Group();
  W(G);
  const plano = (w, d, c, x, z, y) => {
    const m = new T.Mesh(
      compartir(new T.PlaneGeometry(w, d)),
      mat(c, { roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    G.add(m);
  };
  // pórtico de la entrada
  {
    const g = new T.Group();
    [-9.5, 9.5].forEach((x) => caja(g, 0.7, 7.6, 0.7, 0x8a8f94, x, 3.8, 0));
    caja(g, 19.6, 0.8, 0.8, 0x8a8f94, 0, 7.6, 0);
    cartel(g, "✈ AEROPUERTO INTERNACIONAL", 18.2, 2.3, "#0d47a1", "#ffffff", 0, 9.2, 0.45);
    cartel(g, "✈ AEROPUERTO INTERNACIONAL", 18.2, 2.3, "#0d47a1", "#ffffff", 0, 9.2, -0.45, Math.PI);
    g.position.set(0, 0, Z0 - 25);
    G.add(g);
  }
  // la pista a la derecha
  const largo = Z0 - 40 - FIN;
  plano(60, largo, 0x3a3d42, 70, (Z0 - 40 + FIN) / 2, 0.04);
  for (let z = Z0 - 60; z > FIN + 20; z -= 40) plano(1.2, 18, 0xffffff, 70, z, 0.06); // línea del centro
  [-28, 28].forEach((dx) => plano(0.8, largo, 0xffffff, 70 + dx, (Z0 - 40 + FIN) / 2, 0.06));
  for (let i = 0; i < 8; i++) plano(2, 30, 0xffffff, 48 + i * 6.3, Z0 - 70, 0.06); // cebra del principio
  // terminal de vidrio a la izquierda
  caja(G, 30, 14, 160, 0x90caf9, -50, 7, Z0 - 400, VIDRIO);
  caja(G, 34, 1.2, 164, 0xeceff1, -50, 14.6, Z0 - 400);
  cartel(G, "TERMINAL ✈ SALIDAS INTERNACIONALES", 40, 3.6, "#0d47a1", "#ffffff", -34.8, 11, Z0 - 400, DER);
  for (let i = 0; i < 6; i++) caja(G, 3, 4, 16, 0xcfd8dc, -33, 6, Z0 - 340 - i * 25); // mangas
  // torre de control
  cilindro(G, 2.2, 34, 0xeceff1, 30, 17, Z0 - 260);
  cilindro(G, 5, 4, 0x4fc3f7, 30, 36, Z0 - 260, VIDRIO);
  cilindro(G, 5.6, 0.8, 0x37474f, 30, 38.4, Z0 - 260);
  // hangares
  [Z0 - 620, Z0 - 720].forEach((z) => {
    caja(G, 40, 14, 36, 0x78909c, 125, 7, z);
    caja(G, 30, 11, 0.3, 0x455a64, 125, 5.5, z + 18);
  });
  // aviones parqueados en la terminal (de varios colores)
  [0xc62828, 0x2e7d32, 0xf9a825, 0x6a1b9a].forEach((c, i) => {
    const a = new T.Group();
    hacerAvion(a, c);
    a.position.set(-20, 0, Z0 - 345 - i * 50);
    a.rotation.y = Math.PI / 2;
    G.add(a);
  });
  // carteles de países
  ["PANAMÁ", "MÉXICO", "ESPAÑA", "JAPÓN"].forEach((p, i) =>
    cartel(G, "✈ " + p, 8, 1.6, "#1565c0", "#ffffff", -12, 5, Z0 - 150 - i * 180, DER),
  );
  G.add(fusionar(new T.Group().add(...G.children)));
  congelar(G, new Set());
  chunks.forEach(scatter);
  // un avión que despega de vez en cuando por la pista
  const despegando = new T.Group();
  hacerAvion(despegando, 0xef6c00);
  despegando.visible = false;
  sc.add(despegando);
  let despT = -1;

  // ===================== VIAJES A OTROS PAÍSES =====================
  // [país, bandera, kilómetros del viaje en el juego, pasajeros, plata]
  const PAISES = [
    ["Nicaragua", "🇳🇮", 2, 80, 25000],
    ["Panamá", "🇵🇦", 2.5, 110, 30000],
    ["Guatemala", "🇬🇹", 3, 120, 35000],
    ["México", "🇲🇽", 4, 150, 45000],
    ["Colombia", "🇨🇴", 4, 140, 45000],
    ["Estados Unidos", "🇺🇸", 5, 180, 60000],
    ["Brasil", "🇧🇷", 6, 170, 70000],
    ["España", "🇪🇸", 8, 200, 90000],
    ["Japón", "🇯🇵", 10, 220, 120000],
  ];
  const V = { destino: null, desde: 0, llego: false, vueloAnt: false };
  window.VIAJES = V; // para probar desde la consola
  const hud = document.createElement("div");
  hud.id = "viaje";
  document.body.appendChild(hud);
  const nuevoViaje = () => {
    V.destino = pk_(PAISES);
    V.desde = B.z;
    V.llego = false;
    const [p, b, km, n] = V.destino;
    msg(`✈ Nuevo viaje: llevá ${n} pasajeros a ${b} ${p} (${km} km) · acelerá para despegar`, 4000);
  };

  // ===================== BOMBAS (modo apocalipsis) =====================
  const selApo = document.getElementById("apo");
  const apocalipsis = () =>
    (selApo && selApo.value != "0") ||
    (window.APOCALIPSIS && (APOCALIPSIS.forzada || APOCALIPSIS.tormentas().length > 0));
  const bombas = [];
  for (let i = 0; i < 8; i++) {
    const g = new T.Group();
    const c = cilindro(g, 0.4, 1.6, 0x37474f, 0, 0, 0);
    c.rotation.x = Math.PI / 2;
    caja(g, 1.2, 0.08, 0.5, 0x263238, 0, 0, 0.8);
    g.visible = false;
    sc.add(g);
    bombas.push({ g, x: 0, y: 0, z: 0, vy: 0, vz: 0, on: false });
  }
  const fuegos = [];
  for (let i = 0; i < 5; i++) {
    const sp = new T.Sprite(
      new T.SpriteMaterial({
        map: llamaTex,
        color: 0xffa040,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    );
    sc.add(sp);
    fuegos.push({ sp, t: 0 });
  }
  const explotar = (x, z) => {
    const f = fuegos.find((q) => q.t <= 0) || fuegos[0];
    f.t = 1;
    f.sp.position.set(x, 4, z);
    for (const c of cars)
      if (!c.vy && Math.hypot(c.x - x, c.z - z) < A.radioBomba) {
        c.vy = R(14, 24);
        c.vx = Math.sign(c.x - x || 1) * R(6, 12);
        c.hit = 1;
      }
    if (Math.abs(B.z - z) < 150) shake = Math.max(shake, 0.5);
  };
  const boton = document.getElementById("canon");
  let espera = 0,
    avisoBombas = false;

  // ===================== CUADRO A CUADRO =====================
  let reloj = 0;
  const tickAntes = window.mundoTick;
  window.mundoTick = function (dt) {
    tickAntes(dt);
    reloj += dt;
    const juega = state == "play" && !MONT.on;
    const avion = !!PV.avion;
    // ----- viajes -----
    const apo = apocalipsis();
    if (juega && avion && !apo) {
      if (!V.destino) nuevoViaje();
      const [p, b, km, n, plata] = V.destino,
        falta = km * 1000 - (V.desde - B.z);
      if (falta <= 0 && !V.llego) {
        V.llego = true;
        msg(`🛬 ¡Llegaste a ${b} ${p}! Bajá (↓) y aterrizá para dejar a los pasajeros`, 3500);
      }
      hud.style.display = "block";
      hud.textContent = V.llego
        ? `🛬 ${b} ${p} · ¡aterrizá!`
        : `✈ ${b} ${p} · faltan ${(Math.max(0, falta) / 1000).toFixed(1)} km · ${n} pasajeros`;
      // aterrizó después de llegar
      if (V.llego && V.vueloAnt && !B.fl) {
        cash += plata;
        msg(`🎉 Dejaste ${n} pasajeros en ${b} ${p} · +₡${plata.toLocaleString("es-CR")}`, 4000);
        V.destino = null;
      }
      V.vueloAnt = B.fl;
    } else {
      hud.style.display = avion && apo && juega ? "block" : "none";
      if (avion && apo)
        hud.textContent = B.fl
          ? "💣 Modo apocalipsis: F (o 💥) suelta bombas"
          : "💣 Despegá para soltar bombas";
      V.vueloAnt = B.fl;
    }
    // ----- bombas -----
    if (boton && avion) boton.style.display = juega && apo && B.fl ? "" : "none";
    espera -= dt;
    if (juega && avion && apo && B.fl && (keys.KeyF || keys.TF) && espera <= 0) {
      espera = A.bombaCada;
      const b = bombas.find((q) => !q.on);
      if (b) {
        Object.assign(b, {
          on: true,
          x: B.x,
          y: B.y + 1.5,
          z: B.z,
          vy: 0,
          vz: -B.v * Math.cos(B.h) * 0.9,
          vx: -B.v * Math.sin(B.h) * 0.9,
        });
        b.g.visible = true;
        if (!avisoBombas) {
          avisoBombas = true;
          msg("💣 ¡Bombas fuera!", 1200);
        }
      }
    }
    bombas.forEach((b) => {
      if (!b.on) return;
      if (state == "play") {
        b.vy -= 25 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
      }
      b.g.position.set(b.x, b.y, b.z);
      b.g.rotation.x = Math.max(-1.4, b.vy * 0.04);
      if (b.y <= 0.5) {
        b.on = false;
        b.g.visible = false;
        explotar(b.x, b.z);
      }
    });
    fuegos.forEach((f) => {
      if (f.t <= 0) return;
      f.t -= dt * 1.3;
      f.sp.scale.setScalar(8 + (1 - f.t) * 20);
      f.sp.material.opacity = Math.max(0, f.t);
    });
    // ----- un avión despega por la pista cuando pasás por el aeropuerto -----
    const u = B.z - CZ;
    if (u < Z0 && u > Z0 - 1000 && despT < 0 && Math.random() < dt * 0.15) despT = 0;
    if (despT >= 0) {
      despT += dt;
      const zz = B.z + 120 - despT * despT * 6,
        yy = despT > 6 ? (despT - 6) * (despT - 6) * 2.5 : 0;
      despegando.visible = true;
      despegando.position.set(70, yy, zz);
      despegando.rotation.x = despT > 6 ? Math.min(0.25, (despT - 6) * 0.08) : 0;
      if (despT > 16) {
        despT = -1;
        despegando.visible = false;
      }
    }
  };
})();
