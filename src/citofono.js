import "./style.css";
import QRCode from "qrcode";
import { estadoNano, prepararNano, preguntar, contextoCitofono, descargarTraza } from "./ai.js";
import { config, detectarDepto, avisarResidente } from "./casa.js";
import { t, speechLang, aplicarIdioma } from "./i18n.js";
import { montarPanel, set as panel } from "./panel.js";

aplicarIdioma();
montarPanel();
const cfg = config();
cfg.then((c) => (document.querySelector("h1").textContent = c.edificio));
const $ = (s) => document.querySelector(s);
const btn = $("#hablar");
const escucha = $("#escucha");
const dialogo = $("#dialogo");
const privacidad = $("#privacidad");

const SR = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
let nano = false;
let vozLocal = false; // reconocimiento de voz en el equipo (Chrome 139+)
let preparado = false;

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

async function revisar() {
  nano = (await estadoNano()) === "available";
  try {
    vozLocal = SR?.available ? (await SR.available({ langs: [speechLang], processLocally: true })) === "available" : false;
  } catch { vozLocal = false; }
  privacidad.innerHTML = [
    `<span class="${vozLocal ? "ok" : "warn"}">${vozLocal ? "🔒" : "☁️"} ${vozLocal ? t.voiceLocal : t.voiceCloud}</span>`,
    `<span class="${nano ? "ok" : "warn"}">${nano ? "🔒" : "☁️"} ${nano ? t.aiLocal : t.aiCloud}</span>`,
  ].join("");
}

// Prepara modelos locales (requiere gesto del usuario).
async function prepararLocal() {
  if (preparado) return;
  preparado = true;
  prepararNano((p) => (escucha.textContent = `${t.preparing}: ${Math.round(p * 100)}%`));
  if (SR?.install && !vozLocal) {
    try { await SR.install({ langs: [speechLang], processLocally: true }); } catch {}
  }
}

function escuchar() {
  return new Promise((resolve, reject) => {
    const r = new SR();
    r.lang = speechLang;
    r.interimResults = true;
    if (vozLocal) r.processLocally = true;
    let final = "";
    r.onresult = (e) => {
      const txt = [...e.results].map((x) => x[0].transcript).join("");
      escucha.textContent = `“${txt}”`;
      if (e.results[e.results.length - 1].isFinal) final = txt;
    };
    r.onerror = (e) => reject(new Error(e.error));
    r.onend = () => resolve(final.trim());
    r.start();
  });
}

function hablar(texto) {
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = speechLang;
    const base = speechLang.slice(0, 2);
    const voces = speechSynthesis.getVoices().filter((v) => v.lang.startsWith(base));
    u.voice = voces.find((v) => v.localService && v.lang === speechLang) || voces.find((v) => v.localService) || voces[0] || null;
    u.onend = resolve;
    u.onerror = resolve;
    speechSynthesis.speak(u);
  });
}

function linea(quien, html) {
  const el = document.createElement("div");
  el.className = `linea ${quien}`;
  el.innerHTML = html;
  dialogo.prepend(el);
  return el;
}

btn.addEventListener("click", async () => {
  if (!SR) { escucha.textContent = t.noSR; return; }
  await prepararLocal();
  btn.disabled = true;
  btn.classList.add("activo");
  escucha.textContent = t.listening;
  try {
    const texto = await escuchar();
    if (!texto) { escucha.textContent = t.notHeard; return; }
    linea("visita", `<b>${t.visitor}:</b> ${esc(texto)}`);
    escucha.textContent = t.thinking;
    const c = await cfg;
    const r = await preguntar(texto, nano, contextoCitofono(c));
    const local = r.fuente === "ON_DEVICE";
    panel("ai", `Last answer: ${local ? "on device" : "in cloud"} · ${r.ms} ms`);
    linea("ia", `
      <span class="badge ${local ? "local" : "nube"}">${local ? t.onDevice : t.inCloud} · ${r.ms} ms</span>
      <div>${esc(r.texto)}</div>
      <details><summary>${t.why}</summary><p>${esc(r.motivo)}</p>
      ${local ? `<p>${t.stayed}</p>` : `<p>${t.sent}: <code>${esc(r.enviado)}</code></p>`}</details>`);
    escucha.textContent = "";
    const depto = detectarDepto(texto);
    // El aviso sale en paralelo mientras el citófono habla. Solo viaja el número de depto.
    const aviso = depto ? avisarResidente(depto, c.espera) : null;
    if (depto) panel("firestore", `southamerica-west1 · notice sent to apt ${depto}`);
    await hablar(r.texto);
    if (aviso) {
      escucha.textContent = t.notifying(depto);
      const res = await aviso;
      const msg = !res ? t.noAnswer : res.estado === "aceptado" ? t.comeIn : t.notAvailable;
      linea("ia", `<span class="badge aviso"><span class="ms">notifications</span> ${t.resident} ${esc(depto)}</span><div>${msg}</div>`);
      await hablar(msg);
    }
    escucha.textContent = t.again;
  } catch (err) {
    escucha.textContent = `${t.error}: ${err.message}`;
  } finally {
    btn.disabled = false;
    btn.classList.remove("activo");
    revisar();
  }
});

$("#traza").addEventListener("click", (e) => { e.preventDefault(); descargarTraza(); });
QRCode.toCanvas($("#qr"), location.href, { width: 140, margin: 1 });

speechSynthesis.getVoices();
revisar();
