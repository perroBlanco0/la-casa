import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode } from "firebase/ai";
import { clasificar, enmascarar } from "./router.js";
import { lang } from "./i18n.js";

// Config en .env (no se sube al repo). Ver .env.example.
const env = import.meta.env;
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const app = initializeApp(firebaseConfig);

// App Check con reCAPTCHA Enterprise (clave de sitio pública; localhost está en la lista de dominios).
const recaptchaKey = env.VITE_RECAPTCHA_KEY;
// En Codespaces (dominio no registrado en reCAPTCHA) se usa un token de depuración registrado en la consola.
if (recaptchaKey && env.DEV && env.VITE_APPCHECK_DEBUG_TOKEN) self.FIREBASE_APPCHECK_DEBUG_TOKEN = env.VITE_APPCHECK_DEBUG_TOKEN;
export const appCheck = recaptchaKey
  ? initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(recaptchaKey), isTokenAutoRefreshEnabled: true })
  : null;

const ai = getAI(app, { backend: new GoogleAIBackend() });

const modelos = {
  local: getGenerativeModel(ai, { mode: InferenceMode.ONLY_ON_DEVICE }),
  auto: getGenerativeModel(ai, { mode: InferenceMode.PREFER_ON_DEVICE }),
  nube: getGenerativeModel(ai, { mode: InferenceMode.ONLY_IN_CLOUD }),
};

// Prompts en inglés (mejor para Gemini Nano). Nombre y reglas del edificio vienen de Remote Config.
export const contextoChat = ({ edificio, reglas }) =>
  `You are "La Casa", the assistant of the ${edificio}, a residential building in Santiago, Chile.
Be brief and practical. When asked to write something (announcement, letter, notice), write it, using placeholders like [time] for unknown details. For questions about the building, only use the facts below; if something is not covered, say to ask the concierge desk. Never invent hours, phone numbers or names.
Building rules:
${reglas}`;

export const contextoCitofono = ({ edificio, reglas }) =>
  `You are the smart intercom at the entrance of the ${edificio} (Santiago, Chile).
You talk to visitors, couriers and residents at the door. Your reply is read aloud:
at most 2 short sentences, no lists, no emojis, friendly.
- If the visitor says which apartment they are visiting: say you are notifying the resident right now and ask them to wait.
- If it is a courier: ask for the apartment number and tell them to leave the package at the concierge desk.
- NEVER confirm residents' names, whether someone lives here, or whether they are home.
- Emergencies: tell them to call 131 (ambulance), 132 (fire) or 133 (police).
Building rules:
${reglas}`;

export async function estadoNano() {
  try {
    return globalThis.LanguageModel ? await LanguageModel.availability() : "unavailable";
  } catch {
    return "unavailable";
  }
}

// Debe llamarse tras un clic del usuario (requisito de Chrome).
export function prepararNano(onProgreso) {
  modelos.local.initializeDeviceModel?.(onProgreso);
  modelos.auto.initializeDeviceModel?.(onProgreso);
}

export async function preguntar(texto, nanoDisponible, contexto) {
  const decision = clasificar(texto);
  let ruta = decision.ruta;
  let enviado = texto;

  // Dato sensible sin Nano: nunca mandamos el original; mandamos la versión enmascarada.
  if (ruta === "local" && !nanoDisponible) {
    ruta = "nube";
    enviado = enmascarar(texto);
    decision.motivo += lang === "es" ? " → sin Gemini Nano, se envía enmascarado" : " → no Gemini Nano, sent masked";
  }

  const t0 = performance.now();
  const result = await modelos[ruta].generateContent(
    `${contexto}\nAnswer in ${lang === "es" ? "Chilean Spanish" : "English"}.\n\nThe person says: ${enviado}`
  );
  const ms = Math.round(performance.now() - t0);
  // El SDK devuelve "on_device" / "in_cloud"
  const fuente = String(result.response.inferenceSource ?? (ruta === "local" ? "on_device" : "in_cloud")).toUpperCase();

  await registrar({ ruta, fuente, motivo: decision.motivo, hallazgos: decision.hallazgos, original: texto, enviado, ms });
  return { texto: result.response.text(), fuente, ruta, motivo: decision.motivo, enviado, original: texto, ms };
}

// Traza auditable: qué se decidió y por qué, sin guardar el texto (solo su huella SHA-256).
export const traza = [];
const sha256 = async (s) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))]
    .map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 16);

async function registrar({ ruta, fuente, motivo, hallazgos, original, enviado, ms }) {
  traza.push({
    hora: new Date().toISOString(),
    ruta,
    ejecutado: fuente,
    motivo,
    datos_detectados: hallazgos,
    huella_texto: await sha256(original),
    salio_del_equipo: fuente !== "ON_DEVICE",
    enmascarado: enviado !== original,
    ms,
  });
}

export function descargarTraza() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(traza, null, 2)], { type: "application/json" }));
  Object.assign(document.createElement("a"), { href: url, download: `traza-la-casa-${Date.now()}.json` }).click();
  URL.revokeObjectURL(url);
}
