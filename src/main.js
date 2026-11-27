import "./style.css";
import { estadoNano, prepararNano, preguntar, descargarTraza } from "./ai.js";
import { t, aplicarIdioma } from "./i18n.js";

aplicarIdioma();
const $ = (s) => document.querySelector(s);
const chat = $("#chat");
const form = $("#form");
const input = $("#input");
const estado = $("#estado");
const stats = { local: 0, nube: 0, caracteresProtegidos: 0 };
let nano = false;
let preparado = false;

async function refrescarEstado() {
  const s = await estadoNano();
  nano = s === "available";
  estado.textContent = t.nano[s] ?? s;
}

function burbuja(clase, html) {
  const el = document.createElement("div");
  el.className = `msg ${clase}`;
  el.innerHTML = html;
  chat.append(el);
  chat.scrollTop = chat.scrollHeight;
  return el;
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function pintarStats() {
  $("#stats").textContent = t.stats(stats.local, stats.nube, stats.caracteresProtegidos);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const texto = input.value.trim();
  if (!texto) return;
  input.value = "";
  if (!preparado) {
    prepararNano((p) => (estado.textContent = `${t.preparing}: ${Math.round(p * 100)}%`));
    preparado = true;
  }
  burbuja("yo", esc(texto));
  const espera = burbuja("ia pensando", "…");
  try {
    const r = await preguntar(texto, nano);
    const local = r.fuente === "ON_DEVICE";
    stats[local ? "local" : "nube"]++;
    if (local) stats.caracteresProtegidos += r.original.length;
    else if (r.enviado !== r.original) stats.caracteresProtegidos += r.original.length - r.enviado.length;
    espera.classList.remove("pensando");
    espera.innerHTML = `
      <div class="badge ${local ? "local" : "nube"}">${local ? t.onDevice : t.inCloud} · ${r.ms} ms</div>
      <div>${esc(r.texto).replace(/\n/g, "<br>")}</div>
      <details><summary>${t.why}</summary>
        <p>${esc(r.motivo)}</p>
        ${local ? `<p>${t.stayed}</p>` : `<p>${t.sent}: <code>${esc(r.enviado)}</code></p>`}
      </details>`;
    pintarStats();
  } catch (err) {
    espera.classList.remove("pensando");
    espera.innerHTML = `<div class="badge error">${t.error}</div>${esc(String(err.message ?? err))}`;
  }
  refrescarEstado();
});

document.querySelectorAll(".ejemplo").forEach((b) =>
  b.addEventListener("click", () => { input.value = b.textContent; input.focus(); })
);
$("#traza").addEventListener("click", (e) => { e.preventDefault(); descargarTraza(); });

refrescarEstado();
pintarStats();
