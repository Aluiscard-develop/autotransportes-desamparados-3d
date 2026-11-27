// =====================================================================
// VEHÍCULOS NUEVOS. Se carga después de js/trike-azul.js (vehículo 32).
//   TANQUE RÁPIDO DESTRUCTOR (33) · rápido, pesado (aplasta los carros y casi no se daña) y con cañón:
//                                    tecla F (o el botón 💥 en el celular) dispara hacia adelante
//   TRIKE AMARILLO (34)           · la maestría del trike: más velocidad, ala indestructible (no se
//                                    daña al pegarle a un carro) y hélice mejorada de 3 palas (sube más rápido)
// Los números de manejo están abajo en MANEJO (PVS).
// =====================================================================
(function () {
  // ===================== TANQUE RÁPIDO DESTRUCTOR =====================
  // mira hacia -z (adelante); g.userData.torreta para que el cañón retroceda al disparar
  mkV(33, (g, w) => {
    const NEGRO = 0x23272b,
      GRIS = 0x3b4248,
      ROJO = 0xd32f2f;
    g.add(
      mm(2.9, 0.7, 5, GRIS, 0, 0.95, 0), // casco
      mm(2.6, 0.35, 1.6, GRIS, 0, 1.0, -2.6), // trompa
      mm(0.04, 0.16, 4.6, ROJO, 1.47, 1.1, 0, { emissive: 0x500000 }), // franja roja
      mm(0.04, 0.16, 4.6, ROJO, -1.47, 1.1, 0, { emissive: 0x500000 }),
      mm(0.9, 0.25, 0.4, 0xfff3c0, 0.9, 1.05, -3.35, { emissive: 0xffe08a }), // focos
      mm(0.9, 0.25, 0.4, 0xfff3c0, -0.9, 1.05, -3.35, { emissive: 0xffe08a }),
    );
    const torreta = new T.Group();
    torreta.add(
      mm(2, 0.75, 2.4, NEGRO, 0, 0, 0),
      mm(1.4, 0.3, 1.2, GRIS, 0, 0.5, 0.3),
      mm(0.32, 0.32, 3.6, NEGRO, 0, 0.05, -2.9, { metalness: 0.6 }), // cañón largo
      mm(0.5, 0.5, 0.6, ROJO, 0, 0.05, -4.6), // boca roja
      mm(0.06, 1.3, 0.06, 0x111111, 0.7, 0.9, 0.9), // antena
    );
    torreta.position.set(0, 1.75, 0.2);
    g.add(torreta);
    g.userData.torreta = torreta;
    [-1, 1].forEach((q) => {
      g.add(mm(0.85, 0.95, 5.2, 0x1b1e21, q * 1.6, 0.5, 0, { roughness: 1 })); // orugas
      g.add(mm(0.9, 0.12, 5.3, 0x2b3036, q * 1.6, 1.02, 0)); // guardafangos
      for (let i = 0; i < 5; i++) wh(g, 0.48, 0.8, q * 1.6, 0.5, -2 + i * 1, 0x2b2b2b, 0x9aa3ad, w);
    });
  });

  // ===================== TRIKE AMARILLO =====================
  mkV(34, (g, w) =>
    window.ARMAR_TRIKE(g, w, {
      cuerpo: 0xffc61a,
      oscuro: 0xd18f00,
      acento: 0x111111,
      centro: 0xffffff,
      palas: 3,
    }),
  );

  // ===================== MANEJO =====================
  // vehículo n → PVS[n - 3]. El tanque copia al Tanque MCR (5) y el trike amarillo al trike (9).
  PVS.push(
    Object.assign({}, PVS[2], {
      acc: 9, // acelera mucho más que el tanque MCR
      max: 30, // velocidad máxima (m/s): unos 108 km/h
      off: 28,
      turn: 1.15,
      crush: 1, // pesado: aplasta los carros
      dm: 0.35, // casi no se daña
      canon: 1, // tiene cañón (tecla F)
    }),
  );
  PVS.push(
    Object.assign({}, PVS[6], {
      acc: PVS[6].acc * 1.4,
      max: PVS[6].max * 1.4,
      fs: 34, // velocidad volando (el trike normal: 22)
      sube: 12, // sube más rápido (el normal: 7)
      helice: 1.8, // la hélice gira más rápido
      alaFuerte: 1, // ala indestructible
    }),
  );
  VN.push("Tanque rápido destructor", "Trike amarillo");
  VI.push("💥", "🟡");
  TUN.push({}, {});

  // ===================== CAÑÓN DEL TANQUE =====================
  const N_BALAS = 6,
    balas = [];
  for (let i = 0; i < N_BALAS; i++) {
    const m = new T.Mesh(
      new T.SphereGeometry(0.35, 10, 8),
      new T.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xff8f00, emissiveIntensity: 1.5 }),
    );
    m.visible = false;
    sc.add(m);
    balas.push({ m, t: 0, x: 0, z: 0, vx: 0, vz: 0 });
  }
  const fuegos = [];
  for (let i = 0; i < 4; i++) {
    const sp = new T.Sprite(
      new T.SpriteMaterial({
        map: MUNDO.llamaTex,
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
    f.sp.position.set(x, 2.5, z);
    for (const c of cars)
      if (!c.vy && Math.hypot(c.x - x, c.z - z) < 7) {
        c.vy = R(12, 20);
        c.vx = Math.sign(c.x - x || 1) * R(5, 10);
        c.hit = 1;
      }
    if (Math.abs(B.z - z) < 80) shake = Math.max(shake, 0.4);
  };
  const boton = document.getElementById("canon");
  let espera = 0,
    retroceso = 0;
  const tickAntes = window.mundoTick;
  window.mundoTick = function (dt) {
    tickAntes(dt);
    const juega = state == "play" && !MONT.on;
    if (boton) boton.style.display = juega && PV.canon ? "" : "none";
    espera -= dt;
    if (juega && PV.canon && (keys.KeyF || keys.TF) && espera <= 0) {
      espera = 0.7;
      retroceso = 1;
      const b = balas.find((q) => q.t <= 0);
      if (b) {
        const dx = -Math.sin(B.h),
          dz = -Math.cos(B.h);
        Object.assign(b, {
          t: 1.4,
          x: B.x + dx * 6,
          z: B.z + dz * 6,
          vx: dx * 110,
          vz: dz * 110 + Math.min(0, B.v * dz),
        });
        b.m.visible = true;
      }
    }
    // el cañón retrocede un poquito al disparar
    retroceso = Math.max(0, retroceso - dt * 4);
    if (cur && cur.userData.torreta) cur.userData.torreta.position.z = 0.2 + retroceso * 0.5;
    for (const b of balas) {
      if (b.t <= 0) continue;
      if (state == "play") {
        b.t -= dt;
        b.x += b.vx * dt;
        b.z += b.vz * dt;
      }
      b.m.position.set(b.x, 2 + B.y, b.z);
      const blanco = cars.find((c) => !c.vy && Math.abs(c.x - b.x) < 2 && Math.abs(c.z - b.z) < 3.5);
      if (blanco || b.t <= 0) {
        explotar(b.x, b.z);
        b.t = 0;
        b.m.visible = false;
        if (blanco && juega) msg("💥 ¡Le diste con el cañón!", 1200);
      }
    }
    fuegos.forEach((f) => {
      if (f.t <= 0) return;
      f.t -= dt * 1.5;
      f.sp.scale.setScalar(5 + (1 - f.t) * 14);
      f.sp.material.opacity = Math.max(0, f.t);
    });
  };
})();
