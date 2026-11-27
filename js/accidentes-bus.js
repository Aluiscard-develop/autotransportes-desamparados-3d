// =====================================================================
// ACCIDENTES DEL BUS. Se carga después de js/trucos.js. Solo pasan manejando un bus.
//   CAMIÓN CISTERNA · de vez en cuando aparece un camión cisterna adelante en tu carril (arriba sale a
//                     cuántos metros está). Si lo chocás, explota y el bus se incendia como en la vida real:
//                     los pasajeros se bajan solos, vos también te bajás (tecla E o 🚪), el bus se va quemando
//                     poco a poco, la policía cierra la autopista, los bomberos apagan el fuego, la grúa se
//                     lleva el bus, abren la autopista, otro bus de la empresa recoge a los pasajeros y la
//                     ambulancia te lleva al plantel de la empresa (INCENDIO, abajo).
//   SIN FRENOS      · de vez en cuando el bus se queda sin frenos y se va acelerando. Si te salís de la
//                     carretera te vas AL GUINDO. Si aguantás en la carretera, los frenos vuelven.
//   GRÚA            · en los dos casos llega una grúa, levanta el bus destruido y se lo lleva;
//                     después te traen un bus nuevo y seguís.
// También se pueden probar con los códigos CISTERNA y SINFRENOS en la computadora de mi casa.
// Los números están en AJUSTES.accidentes (js/ajustes.js).
// =====================================================================
(function () {
  const A = AJUSTES.accidentes,
    { caja, cilindro, cartel, humoTex, llamaTex } = MUNDO;
  const sel = document.getElementById("bs");
  const enBus = () => sel && esBus(+sel.value);
  const S = {
    fase: "",
    t: 0,
    cisternaT: R(A.cisternaCada[0], A.cisternaCada[1]),
    frenosT: R(A.sinFrenosCada[0], A.sinFrenosCada[1]),
  };
  window.ACCIDENTES = S; // para probar desde la consola: ACCIDENTES.cisterna() o ACCIDENTES.sinFrenos()

  // ===================== CAMIÓN CISTERNA =====================
  const cisterna = new T.Group();
  caja(cisterna, 2.5, 2.4, 2.6, 0xc62828, 0, 1.6, -4.2); // cabina
  caja(cisterna, 2.2, 0.9, 0.1, 0x9ec6e0, 0, 2.2, -5.52);
  caja(cisterna, 2.6, 0.5, 11, 0x37474f, 0, 0.75, 1.2); // chasis
  const tanque = cilindro(cisterna, 1.35, 8.6, 0xd0d6dc, 0, 2.4, 1.6, { metalness: 0.7, roughness: 0.3 });
  tanque.rotation.x = Math.PI / 2;
  cartel(cisterna, "🔥 INFLAMABLE", 4, 0.8, "#c62828", "#ffffff", 1.37, 2.4, 1.6, Math.PI / 2);
  cartel(cisterna, "🔥 INFLAMABLE", 4, 0.8, "#c62828", "#ffffff", -1.37, 2.4, 1.6, -Math.PI / 2);
  [-4.2, 3.2, 5.6].forEach((z) =>
    [-1.25, 1.25].forEach((x) => {
      const l = cilindro(cisterna, 0.55, 0.45, 0x1d1d1d, x, 0.55, z);
      l.rotation.z = Math.PI / 2;
    }),
  );
  cisterna.visible = false;
  sc.add(cisterna);
  const CIS = { on: false, x: 0, z: 0 };
  const avisoCis = document.createElement("div");
  avisoCis.id = "avisoCis";
  document.body.appendChild(avisoCis);
  const pito = () => {
    try {
      if (!AC) return;
      const t0 = AC.currentTime,
        o = AC.createOscillator(),
        v = AC.createGain();
      o.type = "square";
      o.frequency.value = 1180;
      v.gain.setValueAtTime(0.05, t0);
      v.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
      o.connect(v).connect(AC.destination);
      o.start(t0);
      o.stop(t0 + 0.13);
    } catch (e) {}
  };
  S.cis = CIS;
  S.cisterna = () => {
    Object.assign(CIS, { on: true, x: B.x > 0 ? 3.5 : -3.5, z: B.z - 220 });
    cisterna.visible = true;
    msg("⚠🚛 ¡Camión cisterna adelante en tu carril! No lo chocés", 3000);
  };

  // ===================== FUEGO, HUMO Y PASAJEROS =====================
  const llamas = [],
    humos = [];
  for (let i = 0; i < 10; i++) {
    const l = new T.Sprite(
      new T.SpriteMaterial({
        map: llamaTex,
        color: 0xff9040,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: 0,
      }),
    );
    sc.add(l);
    llamas.push(l);
    const h = new T.Sprite(
      new T.SpriteMaterial({
        map: humoTex,
        color: 0x333333,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    );
    sc.add(h);
    humos.push({ sp: h, t: R(0, 1) });
  }
  const gente = [];
  const COLORES = [0x1565c0, 0xc62828, 0x2e7d32, 0xf9a825, 0x6a1b9a, 0xef6c00];
  for (let i = 0; i < 12; i++) {
    const g = new T.Group();
    caja(g, 0.5, 0.8, 0.3, COLORES[i % COLORES.length], 0, 1.0, 0);
    caja(g, 0.35, 0.35, 0.35, 0xf1c27d, 0, 1.6, 0);
    caja(g, 0.18, 0.6, 0.18, 0x263238, -0.12, 0.3, 0);
    caja(g, 0.18, 0.6, 0.18, 0x263238, 0.12, 0.3, 0);
    g.visible = false;
    sc.add(g);
    gente.push({ g, t: -1, vx: 0, vz: 0 });
  }
  const sacarUno = () => {
    const p = gente.find((q) => q.t < 0) || gente[0];
    p.t = 3;
    p.g.position.set(B.x + 1.6, 0, B.z + R(-2, 2));
    p.vx = R(4, 6);
    p.vz = R(-2, 2);
    p.g.visible = true;
  };
  // botón para sacar pasajeros (y tecla E)
  const boton = document.createElement("button");
  boton.id = "btnRescate";
  boton.textContent = "🚪 Bajarte del bus (E)";
  document.body.appendChild(boton);
  const sacar = () => {
    if (S.fase != "incendio" || state != "play" || INC.bajado) return;
    bajarme(false);
  };
  boton.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    sacar();
  });
  addEventListener("keydown", (e) => e.code == "KeyE" && !e.repeat && sacar());

  // ===================== GRÚA =====================
  const grua = new T.Group();
  caja(grua, 2.6, 2.6, 3, 0xffb300, 0, 1.8, -5.5); // cabina
  caja(grua, 2.3, 0.9, 0.1, 0x9ec6e0, 0, 2.4, -7.05);
  caja(grua, 2.7, 0.6, 9, 0x37474f, 0, 0.9, -1.5);
  caja(grua, 2.8, 0.25, 0.4, 0xff6f00, 0, 3.25, -5.5, { emissive: 0xff6f00 }); // luces
  const brazo = new T.Group();
  caja(brazo, 0.6, 0.6, 9, 0xffb300, 0, 0, -4.5);
  brazo.position.set(0, 2.2, 2.5);
  grua.add(brazo);
  [-4.5, 0, 2].forEach((z) =>
    [-1.3, 1.3].forEach((x) => {
      const l = cilindro(grua, 0.6, 0.5, 0x1d1d1d, x, 0.6, z);
      l.rotation.z = Math.PI / 2;
    }),
  );
  grua.visible = false;
  sc.add(grua);

  // ===================== AMBULANCIA, BOMBEROS Y POLICÍA =====================
  // llegan con las luces prendidas y se parquean alrededor del bus; se van cuando te traen el bus nuevo
  const luz = (g, c, x, y, z) => caja(g, 0.5, 0.25, 0.4, c, x, y, z, { emissive: c, emissiveIntensity: 1.5 });
  const hacerAmbulancia = () => {
    const g = new T.Group();
    caja(g, 2.3, 2.6, 5, 0xffffff, 0, 1.7, 0.6);
    caja(g, 2.2, 1.8, 1.8, 0xffffff, 0, 1.3, -2.6);
    caja(g, 2.32, 0.35, 5, 0xd32f2f, 0, 1.6, 0.6); // franja roja
    caja(g, 0.25, 0.9, 0.06, 0xd32f2f, 1.17, 2.3, 0.6); // cruz
    caja(g, 0.06, 0.25, 0.9, 0xd32f2f, 1.17, 2.3, 0.6);
    return g;
  };
  const hacerBomberos = () => {
    const g = new T.Group();
    caja(g, 2.6, 2.4, 9, 0xc62828, 0, 1.6, 0.5);
    caja(g, 2.4, 0.9, 0.1, 0x9ec6e0, 0, 2.3, -4.02);
    caja(g, 2.62, 0.25, 9, 0xffffff, 0, 1.2, 0.5);
    caja(g, 0.5, 0.3, 7, 0xb0bec5, 0, 3.1, 1); // escalera
    caja(g, 1.6, 0.6, 1.6, 0x37474f, 0, 3.1, 3.2);
    return g;
  };
  const hacerPolicia = () => {
    const g = new T.Group();
    caja(g, 2, 0.8, 4.4, 0x1a237e, 0, 0.8, 0);
    caja(g, 1.8, 0.7, 2.2, 0xffffff, 0, 1.5, 0.2);
    caja(g, 2.02, 0.2, 4.42, 0xffffff, 0, 0.9, 0);
    return g;
  };
  const AYUDA = [
    { g: hacerAmbulancia(), dx: -4.5, dz: 9, luces: [0xff1744, 0xffffff], alto: 3.1 },
    { g: hacerBomberos(), dx: -4.8, dz: -10, luces: [0xff1744, 0xff1744], alto: 2.9, bomberos: true },
    { g: hacerPolicia(), dx: 3.2, dz: 13, luces: [0xff1744, 0x2979ff], alto: 1.95 },
  ];
  AYUDA.forEach((a) => {
    a.l = a.luces.map((c, i) => luz(a.g, c, i ? 0.55 : -0.55, a.alto, a.bomberos ? -3.6 : 0));
    [-1, 1].forEach((x) =>
      [-1.4, 1.4].forEach((z) => {
        const r = cilindro(a.g, 0.45, 0.35, 0x1d1d1d, x * 1.05, 0.45, z * (a.bomberos ? 2 : 1));
        r.rotation.z = Math.PI / 2;
      }),
    );
    a.g.visible = false;
    sc.add(a.g);
  });
  const ayuda = { t: -1, guindo: false };
  const llamarAyuda = (guindo) => {
    ayuda.t = 0;
    ayuda.guindo = guindo;
    AYUDA.forEach((a) => (a.g.visible = !(guindo && a.bomberos)));
    sirena();
    msg(
      guindo
        ? "🚑🚓 ¡Ya vienen la ambulancia y la policía!"
        : "🚑🚒🚓 ¡Ya vienen la ambulancia, los bomberos y la policía!",
      2500,
    );
  };
  const sirena = () => {
    try {
      if (!AC) return;
      const t0 = AC.currentTime,
        o = AC.createOscillator(),
        v = AC.createGain();
      o.type = "square";
      for (let i = 0; i < 6; i++) o.frequency.setValueAtTime(i % 2 ? 640 : 900, t0 + i * 0.4);
      v.gain.setValueAtTime(0.06, t0);
      v.gain.linearRampToValueAtTime(0.001, t0 + 2.4);
      o.connect(v).connect(AC.destination);
      o.start(t0);
      o.stop(t0 + 2.5);
    } catch (e) {}
  };
  const moverAyuda = (dt) => {
    if (ayuda.t < 0) return;
    ayuda.t += dt;
    const k = Math.min(1, ayuda.t / 4), // 4 segundos para llegar
      suave = 1 - (1 - k) * (1 - k);
    AYUDA.forEach((a, i) => {
      if (!a.g.visible) return;
      // vienen desde atrás (la policía y la ambulancia) y desde adelante (los bomberos)
      const desde = a.dz < 0 ? -160 : 160;
      a.g.position.set(fijo.x + a.dx, 0, fijo.z + a.dz + desde * (1 - suave) + (a.salida || 0));
      const prende = Math.floor(ayuda.t * 6 + i) % 2;
      a.l.forEach((l, j) => (l.visible = (j + prende) % 2 == 0));
    });
    moverEquipo(dt);
  };
  // ----- la gente que se baja: bomberos (rojo, casco amarillo) con manguera, paramédicos (blanco) con
  // camilla y policías (azul) que hacen señas. Caminan desde su vehículo hasta su lugar al lado del bus.
  const persona = (ropa, casco) => {
    const g = new T.Group();
    caja(g, 0.55, 0.8, 0.32, ropa, 0, 1.05, 0);
    caja(g, 0.36, 0.36, 0.36, 0xf1c27d, 0, 1.65, 0);
    caja(g, 0.42, 0.16, 0.42, casco, 0, 1.9, 0);
    caja(g, 0.18, 0.65, 0.18, 0x263238, -0.13, 0.33, 0);
    caja(g, 0.18, 0.65, 0.18, 0x263238, 0.13, 0.33, 0);
    const brazo = caja(g, 0.16, 0.6, 0.16, ropa, 0.38, 1.15, 0);
    g.userData.brazo = brazo;
    g.visible = false;
    sc.add(g);
    return g;
  };
  // [qué vehículo (0 ambulancia, 1 bomberos, 2 policía), dónde se para respecto al bus (x, z), qué hace]
  const EQUIPO = [
    [1, -2.6, -4, "manguera"],
    [1, -2.6, 2, "manguera"],
    [0, -3, 6, "camilla"],
    [0, -1.8, 6.5, "camilla"],
    [2, 2.6, 9, "senas"],
    [2, 5.5, 6, "senas"],
  ].map(([v, x, z, hace]) => ({
    v,
    x,
    z,
    hace,
    g: persona([0xffffff, 0xc62828, 0x1a237e][v], [0xd32f2f, 0xffd600, 0x111111][v]),
  }));
  const camilla = caja(new T.Group(), 0.7, 0.2, 2, 0xeeeeee, 0, 0, 0);
  sc.add(camilla);
  camilla.visible = false;
  const agua = [];
  for (let i = 0; i < 16; i++) {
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
    agua.push({ sp, t: i / 16 });
  }
  const moverEquipo = (dt) => {
    const bajan = ayuda.t > 4; // ya llegaron: se bajan
    EQUIPO.forEach((p, i) => {
      const a = AYUDA[p.v];
      p.g.visible = bajan && a.g.visible;
      if (!p.g.visible) return;
      const k = Math.min(1, (ayuda.t - 4 - i * 0.25) / 2), // 2 segundos caminando
        desdeX = a.g.position.x + 1.4,
        desdeZ = a.g.position.z,
        hastaX = fijo.x + p.x,
        hastaZ = fijo.z + p.z;
      const kk = Math.max(0, k);
      p.g.position.set(desdeX + (hastaX - desdeX) * kk, 0, desdeZ + (hastaZ - desdeZ) * kk);
      p.g.rotation.y =
        kk < 1 ? Math.atan2(hastaX - desdeX, hastaZ - desdeZ) : Math.atan2(fijo.x - hastaX, fijo.z - hastaZ);
      const brazo = p.g.userData.brazo;
      if (p.hace == "senas")
        brazo.rotation.x = kk >= 1 ? -1.6 + Math.sin(ayuda.t * 6 + i) * 0.6 : 0; // hace señas al tráfico
      else if (p.hace == "manguera") brazo.rotation.x = kk >= 1 ? -1.5 : 0;
      else brazo.rotation.x = kk >= 1 ? -0.7 : 0;
    });
    // la camilla entre los dos paramédicos
    const [p1, p2] = EQUIPO.filter((p) => p.hace == "camilla");
    camilla.visible = p1.g.visible;
    if (camilla.visible)
      camilla.position.set(
        (p1.g.position.x + p2.g.position.x) / 2,
        0.85,
        (p1.g.position.z + p2.g.position.z) / 2 - 0.9,
      );
    // los bomberos echan agua al bus mientras se quema
    const echando = S.fase == "incendio" && bajan && ayuda.t > 6.5 && INC.apagado < 1;
    agua.forEach((w, i) => {
      if (!echando) return (w.sp.material.opacity = 0);
      const b = EQUIPO[i % 2];
      w.t = (w.t + dt * 1.6) % 1;
      w.sp.position.set(
        b.g.position.x + (fijo.x - b.g.position.x) * w.t,
        1.4 + Math.sin(w.t * Math.PI) * 1.2,
        b.g.position.z + (fijo.z + R(-2, 2) - b.g.position.z) * w.t,
      );
      w.sp.scale.setScalar(0.6 + w.t * 1.8);
      w.sp.material.opacity = 0.75 * (1 - w.t * 0.6);
    });
    if (echando && !ayuda.dijo) {
      ayuda.dijo = true;
      msg("🚒💦 ¡Los bomberos están apagando el fuego!", 2200);
    }
  };
  const irseAyuda = () => {
    ayuda.t = -1;
    ayuda.dijo = false;
    AYUDA.forEach((a) => ((a.g.visible = false), (a.salida = 0)));
    EQUIPO.forEach((p) => (p.g.visible = false));
    camilla.visible = false;
    agua.forEach((w) => (w.sp.material.opacity = 0));
  };

  // ===================== EMPEZAR Y TERMINAR =====================
  const fijo = { x: 0, z: 0, h: 0 },
    OFF = { x: 0, y: 0, z: 0, rz: 0 }; // cuánto se corre el bus entero (cae al guindo, la grúa lo levanta)
  const fijar = () => Object.assign(fijo, { x: B.x, z: B.z, h: B.h });
  const empezarFuego = () => {
    S.fase = "incendio";
    S.t = 0;
    fijar();
    CIS.on = false;
    cisterna.visible = false;
    shake = 1;
    empezarIncendio();
    llamarAyuda(false);
    msg(
      "💥🔥 ¡Chocaste con el camión cisterna y el BUS SE INCENDIÓ! Los pasajeros se están bajando · ¡bajate vos también! (E)",
      5000,
    );
  };
  S.sinFrenos = () => {
    if (S.fase) return;
    S.fase = "frenos";
    S.t = A.sinFrenosSeg;
    msg("⚠🛑 ¡TE QUEDASTE SIN FRENOS! No te salgás de la carretera o te vas al guindo", 4000);
  };
  const alGuindo = () => {
    S.fase = "guindo";
    S.t = 0;
    S.lado = Math.sign(B.x) || 1;
    fijar();
    shake = 1;
    msg("😱🚌 ¡TE FUISTE AL GUINDO! El bus se fue barranco abajo · ya viene la grúa", 4000);
    llamarAyuda(true);
  };
  const empezarGrua = () => {
    S.fase = "grua";
    S.t = 0;
    grua.visible = true;
  };
  const busNuevo = () => {
    irseAyuda();
    S.fase = "";
    grua.visible = false;
    llamas.forEach((l) => (l.material.opacity = 0));
    humos.forEach((h) => (h.sp.material.opacity = 0));
    dmg = 0;
    B.x = 3.5;
    B.v = 0;
    B.y = 0;
    B.h = 0;
    Object.assign(OFF, { x: 0, y: 0, z: 0, rz: 0 });
    bus.rotation.z = 0;
    msg("🚌✨ ¡Te trajeron un bus nuevo! Seguí manejando", 3000);
  };

  // ===================== INCENDIO =====================
  // Cuánto dura cada parte (segundos desde el choque):
  const TI = {
    apagar: 12, // los bomberos empiezan a ganarle al fuego
    apagado: 28, // ya no hay fuego (queda humo blanco)
    grua: 30, // llega la grúa (8.5 s: llega, levanta y se lo lleva)
    abren: 38.5, // abren la autopista
    otroBus: 39, // llega otro bus de la empresa por los pasajeros
    ambulancia: 47, // te subís a la ambulancia
    plantel: 53, // llegás al plantel de la empresa
  };
  const INC = { quema: 0, apagado: 0, bajado: false, mats: [], otro: null, abierta: false, gente: [] };
  // el chofer (vos)
  const chofer = persona(0x1565c0, 0x263238);
  // conos y barreras para cerrar la autopista (a los dos lados del bus)
  const conos = new T.Group();
  [-32, 36].forEach((dz) => {
    for (let x = -7; x <= 7; x += 1.75) {
      const c = new T.Mesh(
        new T.ConeGeometry(0.35, 0.9, 10),
        new T.MeshStandardMaterial({ color: 0xff6d00 }),
      );
      c.position.set(x, 0.45, dz);
      conos.add(c);
    }
    const barrera = caja(conos, 6, 0.4, 0.2, 0xffffff, dz < 0 ? 2 : -2, 1, dz + (dz < 0 ? -1.5 : 1.5));
    barrera.userData.franjas = true;
    caja(conos, 6, 0.15, 0.22, 0xd32f2f, dz < 0 ? 2 : -2, 1, dz + (dz < 0 ? -1.5 : 1.5));
  });
  conos.visible = false;
  sc.add(conos);
  // pantalla negra para el viaje en ambulancia
  const negro = document.createElement("div");
  negro.style.cssText =
    "position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:9;transition:opacity .2s";
  document.body.appendChild(negro);

  const empezarIncendio = () => {
    Object.assign(INC, { quema: 0, apagado: 0, bajado: false, abierta: false, dijo: {} });
    // otro bus igualito (de la misma empresa) para después, antes de que este se queme
    if (INC.otro) sc.remove(INC.otro);
    INC.otro = bus.clone(true);
    INC.otro.visible = false;
    sc.add(INC.otro);
    // el bus se va poniendo negro: cada pieza con su propio material (después se devuelve el original)
    INC.mats = [];
    bus.traverse((o) => {
      if (o.isMesh && o.material && !Array.isArray(o.material) && o.material.color) {
        INC.mats.push([o, o.material]);
        o.material = o.material.clone();
        o.userData.colorOrig = o.material.color.clone();
      }
    });
    // los pasajeros que van en el bus (por lo menos unos cuantos)
    const n = Math.min(gente.length, Math.max(A.pasajerosMinimos, Math.ceil(pas / 3)));
    INC.pasajeros = Math.max(A.pasajerosMinimos, pas);
    INC.gente = gente.slice(0, n).map((p, i) => ({
      p,
      sale: 0.6 + i * 0.7, // a qué segundo se baja
      x: fijo.x + 7 + (i % 4) * 1.1, // dónde espera
      z: fijo.z + 2 + Math.floor(i / 4) * 1.3,
      estado: "dentro",
    }));
    boton.style.display = "block";
    conos.visible = false;
  };
  const bajarme = (solo) => {
    INC.bajado = true;
    boton.style.display = "none";
    chofer.visible = true;
    chofer.position.set(fijo.x - 1.4, 0, fijo.z - 3);
    msg(
      solo ? "🚒 Un bombero te ayudó a bajarte del bus" : "🚪 ¡Te bajaste del bus! Alejate del fuego",
      2200,
    );
  };
  const devolverMateriales = () => {
    INC.mats.forEach(([o, m]) => (o.material = m));
    INC.mats = [];
  };
  const terminarIncendio = () => {
    devolverMateriales();
    INC.gente.forEach((g) => (g.p.g.visible = false));
    INC.gente = [];
    if (INC.otro) INC.otro.visible = false;
    chofer.visible = false;
    conos.visible = false;
    grua.visible = false;
    boton.style.display = "none";
    llamas.forEach((l) => (l.material.opacity = 0));
    humos.forEach((h) => (h.sp.material.opacity = 0));
    Object.assign(OFF, { x: 0, y: 0, z: 0, rz: 0 });
    bus.rotation.z = 0;
    irseAyuda();
    S.fase = "";
  };
  const tickIncendio = (dt) => {
    S.t += dt;
    const t = S.t,
      d = INC.dijo,
      dice = (k, texto, ms = 3000) => !d[k] && ((d[k] = true), msg(texto, ms));
    // ----- el fuego crece y después los bomberos lo apagan -----
    INC.quema = Math.min(1, t / 18);
    INC.apagado = Math.max(0, Math.min(1, (t - TI.apagar) / (TI.apagado - TI.apagar)));
    const fuego = INC.quema * (1 - INC.apagado);
    // el bus se consume poco a poco: se pone negro
    const negroK = Math.min(0.92, t / 22);
    INC.mats.forEach(([o]) => o.material.color.copy(o.userData.colorOrig).lerp(_negro, negroK));
    llamas.forEach((l, i) => {
      l.material.opacity = fuego * 0.95;
      l.position.set(
        fijo.x + Math.sin(i * 2.1) * 1.1,
        bus.position.y + 1.2 + (i % 3) * (0.8 + fuego * 1.2),
        fijo.z + (i - 5) * 1.15,
      );
      l.scale.set(1.2 + fuego * 2, 1.5 + fuego * 3.5 + Math.random() * 1.5, 1);
    });
    const humoK = t < TI.apagado + 6 ? 1 : Math.max(0, 1 - (t - TI.apagado - 6) / 3);
    humos.forEach((h) => {
      h.t = (h.t + dt * 0.45) % 1;
      h.sp.material.color.setHex(INC.apagado >= 1 ? 0xdddddd : 0x2a2a2a); // humo negro; al apagarse, blanco
      h.sp.position.set(fijo.x + h.t * 5, bus.position.y + 3 + h.t * (10 + fuego * 14), fijo.z);
      h.sp.scale.setScalar(4 + h.t * (8 + fuego * 10));
      h.sp.material.opacity = 0.75 * (1 - h.t) * humoK;
    });
    if (fuego > 0.5) dice("grande", "🔥🔥 ¡El fuego está consumiendo el bus!", 2500);
    if (INC.apagado >= 1) dice("apagado", "🚒✅ ¡Los bomberos apagaron el fuego! Ya viene la grúa", 3000);
    // ----- los pasajeros se bajan solos y esperan a la orilla -----
    INC.gente.forEach((g, i) => {
      const p = g.p;
      if (g.estado == "dentro" && t > g.sale) {
        g.estado = "baja";
        p.g.visible = true;
        p.g.position.set(fijo.x + 1.4, 0, fijo.z - 2.5);
      }
      if (g.estado == "baja") {
        const dx = g.x - p.g.position.x,
          dz = g.z - p.g.position.z,
          dist = Math.hypot(dx, dz);
        if (dist < 0.2) g.estado = "espera";
        else {
          const paso = Math.min(dist, 3.2 * dt);
          p.g.position.x += (dx / dist) * paso;
          p.g.position.z += (dz / dist) * paso;
          p.g.rotation.y = Math.atan2(dx, dz);
        }
      }
      if (g.estado == "espera") p.g.rotation.y = Math.PI * 0.75; // miran el bus
    });
    if (INC.gente.length && INC.gente.every((g) => g.estado != "dentro" && g.estado != "baja"))
      dice("bajaron", "🧍🧍 Todos los pasajeros se bajaron y están a salvo", 2500);
    if (!INC.bajado && t > 10) bajarme(true);
    // ----- la policía cierra la autopista -----
    const cerrada = t > 5 && t < TI.abren;
    conos.visible = cerrada;
    if (cerrada) {
      conos.position.set(fijo.x - 3.5, 0, fijo.z);
      dice("cerrada", "🚓🚧 La policía cerró la autopista", 2500);
      for (const c of cars) {
        if (c.vy || Math.abs(c.z - fijo.z) > 60) continue;
        if (c.z > fijo.z - 30 && c.z < fijo.z) c.z = fijo.z - 30 - R(0, 1);
        else if (c.z >= fijo.z && c.z < fijo.z + 40) c.z = fijo.z + 40 + R(0, 1);
      }
    }
    if (t > TI.abren) dice("abren", "🚧✅ ¡Abrieron la autopista otra vez!", 2500);
    // ----- la grúa se lleva el bus quemado -----
    if (t > TI.grua && t < TI.abren + 1) {
      grua.visible = true;
      const tg = t - TI.grua,
        zLlega = fijo.z - 14,
        zg = tg < 3 ? zLlega - (1 - tg / 3) * 120 : tg < 5 ? zLlega : zLlega - (tg - 5) * 14;
      grua.position.set(fijo.x + 0.5, 0, zg);
      brazo.rotation.x = tg > 3 ? Math.min(0.5, (tg - 3) * 0.3) : 0;
      if (tg > 3) {
        OFF.y = Math.min(1, (tg - 3) / 2) * 1.5;
        OFF.z = tg > 5 ? -(tg - 5) * 14 : 0;
      }
      dice("grua", "🏗 La grúa se está llevando el bus quemado", 2500);
    }
    if (t > TI.abren + 1) {
      grua.visible = false;
      bus.visible = false; // ya se lo llevaron
    }
    // ----- otro bus de la empresa recoge a los pasajeros -----
    if (t > TI.otroBus && INC.otro) {
      const to = t - TI.otroBus,
        o = INC.otro;
      o.visible = true;
      // llega desde atrás frenando (5 s), espera que se suban (4 s) y se va
      const parada = fijo.z - 1;
      const z =
        to < 5 ? parada + 150 * Math.pow(1 - to / 5, 2) : to < 9 ? parada : parada - Math.pow(to - 9, 2) * 4;
      o.position.set(fijo.x + 2.5, 0, z);
      o.rotation.set(0, fijo.h, 0);
      if (to > 1) dice("otro", "🚌 Llegó otro bus de Autotransportes Desamparados por los pasajeros", 3000);
      if (to > 5 && to < 9)
        INC.gente.forEach((g, i) => {
          if (g.estado != "espera" && g.estado != "sube") return;
          const empieza = 5 + i * 0.3;
          if (to < empieza) return;
          g.estado = "sube";
          const p = g.p,
            dx = o.position.x + 1.4 - p.g.position.x,
            dz = parada - 2.5 - p.g.position.z,
            dist = Math.hypot(dx, dz);
          if (dist < 0.3) p.g.visible = false;
          else {
            const paso = Math.min(dist, 4 * dt);
            p.g.position.x += (dx / dist) * paso;
            p.g.position.z += (dz / dist) * paso;
            p.g.rotation.y = Math.atan2(dx, dz);
          }
        });
      if (to > 9) INC.gente.forEach((g) => (g.p.g.visible = false));
      if (to > 9.5 && !d.plata) {
        d.plata = true;
        const plata = INC.pasajeros * A.plataPasajero;
        cash += plata;
        pas = 0;
        msg(
          `🚌 Se llevaron a los ${INC.pasajeros} pasajeros sanos y salvos · +₡${plata.toLocaleString("es-CR")}`,
          3000,
        );
      }
    }
    // ----- la ambulancia te lleva al plantel de la empresa -----
    const amb = AYUDA[0];
    if (t > TI.ambulancia - 2 && t < TI.ambulancia) {
      // caminás a la ambulancia
      const dx = amb.g.position.x + 1.4 - chofer.position.x,
        dz = amb.g.position.z - chofer.position.z,
        dist = Math.hypot(dx, dz);
      if (dist > 0.3) {
        chofer.position.x += (dx / dist) * Math.min(dist, 4 * dt);
        chofer.position.z += (dz / dist) * Math.min(dist, 4 * dt);
        chofer.rotation.y = Math.atan2(dx, dz);
      }
      dice("amb", "🚑 Los paramédicos te revisan y te llevan al plantel de la empresa", 3000);
    }
    if (t > TI.ambulancia) {
      chofer.visible = false;
      amb.salida = (amb.salida || 0) - Math.pow(t - TI.ambulancia, 2) * 1.2 * dt * 10;
    }
    negro.style.opacity = t > TI.plantel - 1.5 ? Math.min(1, (t - (TI.plantel - 1.5)) / 1.2).toFixed(2) : "0";
    if (t > TI.plantel) alPlantel();
  };
  // llegás al plantel de la empresa (la Terminal de buses) con un bus nuevo
  const alPlantel = () => {
    terminarIncendio();
    bus.visible = true;
    dmg = 0;
    B.v = 0;
    B.x = 3.5;
    B.h = 0;
    B.z = CZ - A.zonaPlantel * 1000 - 60;
    zAnt = B.z;
    setTimeout(() => (negro.style.opacity = "0"), 600);
    msg("🏢🚌 Llegaste al plantel de la empresa · ¡te dieron otro bus! Seguí trabajando", 4500);
  };
  const _negro = new T.Color(0x151515);

  // los códigos de prueba en la computadora de mi casa
  if (window.GENERADOR) {
    const i = GENERADOR.CODIGOS.findIndex((c) => c[0] == "CALMA");
    GENERADOR.CODIGOS.splice(i, 0, [
      "CISTERNA",
      "🚛",
      "Camión cisterna",
      "Un camión cisterna en tu carril (solo con bus)",
      () => enBus() && S.cisterna(),
    ]);
    GENERADOR.CODIGOS.splice(i + 1, 0, [
      "SINFRENOS",
      "🛑",
      "Sin frenos",
      "El bus se queda sin frenos (solo con bus)",
      () => enBus() && S.sinFrenos(),
    ]);
  }

  // ===================== CUADRO A CUADRO =====================
  let zAnt = null;
  const tickAntes = window.mundoTick;
  window.mundoTick = function (dt) {
    tickAntes(dt);
    if ((zAnt != null && Math.abs(B.z - zAnt) > 30 && state == "play" && S.fase != "grua") || MONT.on) {
      if (S.fase == "incendio") {
        terminarIncendio();
        bus.visible = true;
        negro.style.opacity = "0";
      }
      S.fase = "";
      CIS.on = cisterna.visible = grua.visible = false;
      boton.style.display = "none";
      irseAyuda();
    }
    zAnt = B.z;
    if (state != "play") return;
    const manejaBus = enBus();
    // ----- cuándo pasan -----
    if (manejaBus && !S.fase && !B.fl && !(window.MODO_TRANQUILO && MODO_TRANQUILO())) {
      S.cisternaT -= dt;
      if (S.cisternaT <= 0 && !CIS.on) {
        S.cisternaT = R(A.cisternaCada[0], A.cisternaCada[1]);
        S.cisterna();
      }
      S.frenosT -= dt;
      if (S.frenosT <= 0) {
        S.frenosT = R(A.sinFrenosCada[0], A.sinFrenosCada[1]);
        S.sinFrenos();
      }
    }
    // ----- el camión cisterna (con aviso de qué tan cerca está) -----
    const dCis = CIS.on && !S.fase ? B.z - CIS.z : -1;
    avisoCis.style.display = dCis > 0 && dCis < 260 && state == "play" ? "block" : "none";
    if (dCis > 0) {
      const mismoCarril = Math.abs(B.x - CIS.x) < PV.hw + 1.5;
      avisoCis.textContent = `🚛⚠ Camión cisterna a ${Math.round(dCis)} m${mismoCarril ? " · ¡EN TU CARRIL!" : ""}`;
      avisoCis.className = dCis < 70 && mismoCarril ? "peligro" : "";
      // pitido cada vez más seguido cuando estás cerca y en el mismo carril
      if (mismoCarril && dCis < 120) {
        CIS.pitoT = (CIS.pitoT || 0) - dt;
        if (CIS.pitoT <= 0) {
          CIS.pitoT = 0.15 + dCis / 160;
          pito();
        }
      }
    }
    if (CIS.on) {
      CIS.z -= A.velocidadCisterna * dt;
      cisterna.position.set(CIS.x, 0, CIS.z);
      if (!S.fase && Math.abs(B.x - CIS.x) < PV.hw + 1.3 && Math.abs(B.z - CIS.z) < PV.hl + 5.5) {
        for (const c of cars)
          if (!c.vy && Math.hypot(c.x - CIS.x, c.z - CIS.z) < 14) ((c.vy = R(10, 16)), (c.hit = 1));
        empezarFuego();
      }
      if (CIS.z - B.z > 80 || B.z - CIS.z > 600) CIS.on = cisterna.visible = false;
    }
    // ----- sin frenos -----
    if (S.fase == "frenos") {
      S.t -= dt;
      if (keys.ArrowDown || keys.KeyS || keys.TB) B.v += 3 * dt; // el freno no sirve
      B.v += A.acelerarSinFrenos * dt;
      if (Math.abs(B.x) > A.orilla) alGuindo();
      else if (S.t <= 0) {
        S.fase = "";
        cash += A.plataFrenos;
        msg(
          `🛑✅ ¡Volvieron los frenos! Aguantaste sin salirte · +₡${A.plataFrenos.toLocaleString("es-CR")}`,
          3000,
        );
      }
    }
    // ----- fuego: el bus quieto, ardiendo -----
    const quemado = S.fase == "incendio" || S.fase == "grua" || S.fase == "guindo";
    if (quemado) {
      B.v = 0;
      B.x = fijo.x;
      B.z = fijo.z;
      B.h = fijo.h;
      dmg = Math.min(dmg, 90);
    }
    // mientras pasa el accidente, la avalancha gigante espera lejos
    if (quemado && window.AVALANCHA) AVALANCHA.z = Math.max(AVALANCHA.z, B.z + AVALANCHA.dist);
    if (S.fase == "incendio") tickIncendio(dt);
    else
      llamas.forEach((l, i) => {
        l.material.opacity = S.fase == "fuego" ? 0.9 : Math.max(0, l.material.opacity - dt);
        l.position.set(
          B.x + Math.sin(i * 2.1) * 1.1,
          bus.position.y + 1.5 + (i % 3) * 1.1,
          B.z + (i - 5) * 1.1,
        );
        l.scale.set(2.2, 3 + Math.random() * 1.5, 1);
      });
    if (S.fase != "incendio")
      humos.forEach((h) => {
        if (!quemado) return (h.sp.material.opacity = Math.max(0, h.sp.material.opacity - dt));
        h.t = (h.t + dt * 0.5) % 1;
        h.sp.position.set(B.x + h.t * 4, bus.position.y + 3 + h.t * 14, B.z);
        h.sp.scale.setScalar(4 + h.t * 10);
        h.sp.material.opacity = 0.7 * (1 - h.t);
      });
    // ----- pasajeros corriendo -----
    if (S.fase != "incendio")
      gente.forEach((p) => {
        if (p.t < 0) return;
        p.t -= dt;
        p.g.position.x += p.vx * dt;
        p.g.position.z += p.vz * dt;
        p.g.rotation.y = Math.atan2(p.vx, p.vz);
        if (p.t < 0) p.g.visible = false;
      });
    // ----- al guindo: el bus se va de lado y cae -----
    if (S.fase == "guindo") {
      S.t += dt;
      const c = Math.min(1, S.t / 2.2);
      Object.assign(OFF, { rz: -S.lado * c * 1.9, x: S.lado * c * 9, y: -c * c * 14, z: 0 });
      if (S.t > 3.2) {
        S.t = 0;
        S.dentro = undefined;
        empezarGrua();
        S.guindo = true;
      }
    }
    // ----- la grúa llega, levanta el bus y se lo lleva -----
    if (S.fase == "grua") {
      S.t += dt;
      const t = S.t,
        lado = S.guindo ? S.lado : 1;
      // 0-3 s: llega desde adelante · 3-5 s: engancha y levanta · 5-8 s: se lo lleva
      const zLlega = B.z - 14,
        zg = t < 3 ? zLlega - (1 - t / 3) * 120 : t < 5 ? zLlega : zLlega - (t - 5) * 14;
      grua.position.set(B.x + lado * 0.5, 0, zg);
      brazo.rotation.x = t > 3 ? Math.min(0.5, (t - 3) * 0.3) : 0;
      if (t > 3) {
        const k = Math.min(1, (t - 3) / 2),
          yBus = S.guindo ? -14 * (1 - k) + k * 1.5 : k * 1.5;
        if (S.guindo) {
          OFF.x = lado * 9 * (1 - k);
          OFF.rz = -lado * 1.9 * (1 - k);
        }
        OFF.y = yBus;
        OFF.z = t > 5 ? -(t - 5) * 14 : 0; // la grúa se lo lleva
      }
      if (t > 8.5) {
        S.guindo = false;
        busNuevo();
      }
    }
    moverAyuda(dt);
    if (S.fase == "guindo" || S.fase == "grua" || S.fase == "incendio") {
      bus.position.x += OFF.x;
      bus.position.y += OFF.y;
      bus.position.z += OFF.z;
      bus.rotation.z = OFF.rz;
    }
  };
})();
