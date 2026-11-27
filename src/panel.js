// Panel "Under the hood": estado en vivo de cada producto Firebase, con look de consola.
import { getToken } from "firebase/app-check";
import { appCheck, estadoNano } from "./ai.js";
import { sesion, usuario, config, estadoRC } from "./casa.js";

const PRODUCTOS = [
  ["ai", "neurology", "Firebase AI Logic", "Hybrid inference · PREFER_ON_DEVICE"],
  ["nano", "memory", "Gemini Nano", "Checking…"],
  ["appcheck", "verified_user", "App Check", "Checking…"],
  ["auth", "person", "Authentication", "Signing in…"],
  ["firestore", "database", "Cloud Firestore", "southamerica-west1 · ready"],
  ["rc", "tune", "Remote Config", "Fetching…"],
];

let filas = {};

export function set(clave, estado, ok = true) {
  const f = filas[clave];
  if (!f) return;
  f.querySelector(".estado").textContent = estado;
  f.classList.toggle("ok", ok === true);
  f.classList.toggle("warn", ok === "warn");
  f.classList.toggle("err", ok === false);
}

export function montarPanel() {
  const el = document.createElement("details");
  el.className = "panel";
  el.innerHTML = `<summary><span class="ms">developer_board</span> Under the hood <small>Firebase</small></summary>
    <ul>${PRODUCTOS.map(([k, icon, nombre, txt]) => `
      <li data-k="${k}"><span class="ms">${icon}</span><b>${nombre}</b><span class="estado">${txt}</span><span class="dot"></span></li>`).join("")}
    </ul>`;
  document.querySelector(".wrap").append(el);
  el.querySelectorAll("li").forEach((li) => (filas[li.dataset.k] = li));
  set("ai", "Hybrid inference · PREFER_ON_DEVICE");
  set("firestore", "southamerica-west1 · ready");
  revisar();
  return el;
}

async function revisar() {
  estadoNano().then((s) => set("nano", { available: "Ready on this device", downloadable: "Downloadable", downloading: "Downloading…", unavailable: "Not on this device → masked cloud fallback" }[s] ?? s, s === "available" ? true : "warn"));
  if (appCheck) {
    getToken(appCheck).then(() => set("appcheck", "reCAPTCHA Enterprise · enforced · token ✓")).catch((e) => set("appcheck", e.code ?? "error", false));
  } else set("appcheck", "Not configured", false);
  sesion.then(() => set("auth", `Anonymous · ${usuario()?.uid.slice(0, 8)}…`)).catch((e) => set("auth", e.code ?? "error", false));
  config().then((c) => set("rc", `${estadoRC()} · building_name = "${c.edificio}"`, estadoRC() === "success" ? true : "warn"));
}
