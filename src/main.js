import "./style.css";
import { estadoNano, prepararNano, preguntar, descargarTraza, contextoChat } from "./ai.js";
import { config, escucharAvisos, responderAviso } from "./casa.js";
import { t, aplicarIdioma } from "./i18n.js";
import { montarPanel, set as panel } from "./panel.js";

aplicarIdioma();
montarPanel();
const cfg = config();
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
    const r = await preguntar(texto, nano, contextoChat(await cfg));
    const local = r.fuente === "ON_DEVICE";
    panel("ai", `Last answer: ${local ? "on device" : "in cloud"} · ${r.ms} ms`);
    stats[local ? "local" : "nube"]++;
    if (local) stats.caracteresProtegidos += r.original.length;
    else if (r.enviado !== r.original) stats.caracteresProtegidos += r.original.length - r.enviado.length;
    espera.classList.remove("pensando");
    espera.innerHTML = `
      <div class="badge ${local ? "local" : "nube"}">${local ? t.onDevice : t.inCloud} · ${r.ms} ms</div>
      <div>${esc(r.texto).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>")}</div>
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

// Panel del residente: recibe los avisos del citófono (Firestore) y responde.
let dejarDeEscuchar = null;
$("#residente").addEventListener("submit", async (e) => {
  e.preventDefault();
  const depto = $("#depto").value.trim().toUpperCase();
  if (!depto) return;
  dejarDeEscuchar?.();
  $("#avisos").innerHTML = `<p class="sub">${t.listening2(esc(depto))}</p>`;
  panel("firestore", `southamerica-west1 · listening apt ${depto}`);
  dejarDeEscuchar = await escucharAvisos(depto, (id) => {
    const card = document.createElement("div");
    card.className = "aviso-card";
    card.innerHTML = `<b><span class="ms">doorbell</span> ${t.visitorAt}</b>
      <div><button data-ok="1">${t.letIn}</button> <button data-ok="0">${t.decline}</button></div>`;
    card.querySelectorAll("button").forEach((b) => b.addEventListener("click", async () => {
      await responderAviso(id, b.dataset.ok === "1");
      card.innerHTML = t.answered;
      setTimeout(() => card.remove(), 3000);
    }));
    $("#avisos").append(card);
    navigator.vibrate?.(300);
  });
});

refrescarEstado();
pintarStats();
