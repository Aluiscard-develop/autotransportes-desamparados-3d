// =====================================================================
// DINERO INFINITO. Se carga al final. En el menú: 💰 Dinero → ∞ Infinito.
// El panel dice "₡ ∞", las multas, peajes y choques no te quitan plata, y en el garaje (🔧 Tuning)
// se puede comprar todo. La opción se guarda en este navegador. Tu plata de verdad queda guardada
// aparte: si lo apagás, volvés a tener la que tenías (más lo que ganaste).
// =====================================================================
(function () {
  const sel = document.getElementById("din");
  if (!sel) return;
  const MUCHO = 999999999;
  try {
    if (localStorage.getItem("dineroInfinito") == "1") sel.value = "1";
  } catch (e) {}
  const on = () => sel.value == "1";
  let real = wallet; // la plata de verdad del garaje
  const aplicar = () => {
    try {
      localStorage.setItem("dineroInfinito", sel.value);
    } catch (e) {}
    if (on()) {
      if (wallet < MUCHO) real = wallet;
      wallet = MUCHO;
    } else if (wallet >= MUCHO / 2) wallet = real;
  };
  sel.addEventListener("change", aplicar);
  aplicar();
  window.DINERO_INFINITO = on;
  // lo que se guarda en el navegador es la plata de verdad, nunca la infinita
  const saveAntes = save;
  save = function () {
    if (!on()) return saveAntes();
    const w = wallet;
    real += Math.max(0, w - MUCHO); // lo que ganaste mientras estaba prendido
    wallet = real;
    saveAntes();
    wallet = MUCHO;
  };
  // el garaje muestra ∞ en vez del número gigante
  new MutationObserver(() => {
    if (!on()) return;
    document.querySelectorAll(".gh span").forEach((s) => {
      if (s.textContent != "🪙 ₡ ∞") s.textContent = "🪙 ₡ ∞";
    });
  }).observe(document.body, { childList: true, subtree: true });
  let cashAnt = 0;
  const tickAntes = window.mundoTick;
  window.mundoTick = function (dt) {
    tickAntes(dt);
    if (!on()) {
      cashAnt = cash;
      return;
    }
    if (wallet < MUCHO / 2) wallet = MUCHO;
    if (cash < cashAnt && state == "play") cash = cashAnt; // nada te quita plata
    cashAnt = cash;
    const tl = document.getElementById("tl");
    if (tl) {
      const t = tl.innerHTML.replace(/₡ [\d\s., ]+(?=<br>)/, "₡ ∞");
      if (t != tl.innerHTML) tl.innerHTML = t;
    }
  };
})();
