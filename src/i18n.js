// Idioma: inglés por defecto (jurado), español con ?lang=es o el botón.
const params = new URLSearchParams(location.search);
export const lang = params.get("lang") === "es" ? "es" : "en";
export const speechLang = lang === "es" ? "es-CL" : "en-US";

const T = {
  en: {
    building: "🏠 Romero Building",
    sub: "AI intercom. What you say is processed on this device; personal data never leaves the building.",
    talk: "TALK",
    hint: "Press the button and say which apartment you're visiting.",
    qr: "Prefer your phone? Scan and talk from there.",
    chatLink: "Resident chat mode →",
    trace: "Download decision trace",
    by: "Built with",
    back: "← Intercom",
    chatTitle: "🏠 La Casa",
    chatSub: "Your building's assistant decides where it thinks: your personal data never leaves your device.",
    placeholder: "Type your question…",
    send: "Send",
    ex1: "Until what time can I make noise?",
    ex2: "I owe 3 months of fees, I'm in apartment 504 and my RUT is 12.345.678-9, what should I do?",
    ex3: "Write an announcement about the water outage on Thursday",
    listening: "Listening…",
    thinking: "Thinking…",
    again: "Press to talk again.",
    notHeard: "I didn't catch that. Press again.",
    noSR: "This browser has no speech recognition. Use Chrome.",
    preparing: "Preparing local AI",
    visitor: "Visitor",
    onDevice: "🔒 Gemini Nano · on this device",
    inCloud: "☁️ Gemini · Firebase AI Logic",
    why: "Why here?",
    stayed: "Nothing you said left this device.",
    sent: "Sent",
    voiceLocal: "Voice: transcribed on this device",
    voiceCloud: "Voice: cloud transcription",
    aiLocal: "AI: Gemini Nano on this device",
    aiCloud: "AI: cloud, with personal data masked",
    nano: {
      available: "🔒 Gemini Nano ready on this device",
      downloadable: "⬇️ Gemini Nano can be downloaded (starts with your first message)",
      downloading: "⏳ Downloading Gemini Nano…",
      unavailable: "☁️ No Gemini Nano: personal data is masked before going to the cloud",
    },
    stats: (l, c, p) => `${l} on device · ${c} in cloud · ${p} characters never left`,
    error: "Error",
    other: "Español",
    notifying: (d) => `🔔 Notifying apartment ${d}…`,
    noAnswer: "The resident didn't answer. Please check with the concierge desk.",
    comeIn: "The resident says you can come in. The door is opening.",
    notAvailable: "The resident is not available right now. Please leave a message at the concierge desk.",
    resident: "Apartment",
    myApt: "Your apartment (e.g. 504)",
    listen: "Receive intercom calls",
    listening2: (d) => `🔔 Listening for visitors to apartment ${d}`,
    visitorAt: "A visitor is at the door for your apartment.",
    letIn: "Let in",
    decline: "Not now",
    answered: "Answered ✔",
  },
  es: {
    building: "🏠 Edificio Romero",
    sub: "Citófono con IA. Lo que dices se procesa en este equipo; los datos personales no salen del edificio.",
    talk: "HABLAR",
    hint: "Presione el botón y diga a qué departamento viene.",
    qr: "¿Prefiere su celular? Escanee y hable desde ahí.",
    chatLink: "Modo chat para residentes →",
    trace: "Descargar traza de decisiones",
    by: "Hecho con",
    back: "← Citófono",
    chatTitle: "🏠 La Casa",
    chatSub: "El asistente de tu edificio que decide dónde piensa: tus datos personales no salen de tu dispositivo.",
    placeholder: "Escribe tu consulta…",
    send: "Enviar",
    ex1: "¿Hasta qué hora puedo hacer ruido?",
    ex2: "Debo 3 meses de gastos comunes, soy del depto 504 y mi RUT es 12.345.678-9, ¿qué hago?",
    ex3: "Redacta un comunicado para avisar el corte de agua del jueves",
    listening: "Escuchando…",
    thinking: "Pensando…",
    again: "Presione para hablar de nuevo.",
    notHeard: "No le escuché. Presione de nuevo.",
    noSR: "Este navegador no tiene reconocimiento de voz. Use Chrome.",
    preparing: "Preparando IA local",
    visitor: "Visita",
    onDevice: "🔒 Gemini Nano · en este equipo",
    inCloud: "☁️ Gemini · Firebase AI Logic",
    why: "¿Por qué aquí?",
    stayed: "Nada de lo que dijo salió de este equipo.",
    sent: "Se envió",
    voiceLocal: "Voz: se transcribe en este equipo",
    voiceCloud: "Voz: transcripción en la nube",
    aiLocal: "IA: Gemini Nano en este equipo",
    aiCloud: "IA: nube, con datos personales tapados",
    nano: {
      available: "🔒 Gemini Nano listo en este dispositivo",
      downloadable: "⬇️ Gemini Nano disponible para descargar (se descarga al primer mensaje)",
      downloading: "⏳ Descargando Gemini Nano…",
      unavailable: "☁️ Sin Gemini Nano: los datos personales se enmascaran antes de ir a la nube",
    },
    stats: (l, c, p) => `${l} en el dispositivo · ${c} en la nube · ${p} caracteres que nunca salieron`,
    error: "Error",
    other: "English",
    notifying: (d) => `🔔 Avisando al departamento ${d}…`,
    noAnswer: "El residente no contestó. Por favor consulte en conserjería.",
    comeIn: "El residente dice que puede pasar. La puerta se está abriendo.",
    notAvailable: "El residente no está disponible ahora. Puede dejar un recado en conserjería.",
    resident: "Depto",
    myApt: "Tu departamento (ej. 504)",
    listen: "Recibir llamadas del citófono",
    listening2: (d) => `🔔 Escuchando visitas para el depto ${d}`,
    visitorAt: "Hay una visita en la puerta para tu departamento.",
    letIn: "Dejar pasar",
    decline: "Ahora no",
    answered: "Respondido ✔",
  },
};

export const t = T[lang];

// Rellena elementos con data-i18n / data-i18n-ph y agrega el botón de idioma.
export function aplicarIdioma() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t[el.dataset.i18n]));
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t[el.dataset.i18nPh]));
  const a = document.createElement("a");
  a.className = "idioma";
  a.textContent = t.other;
  a.href = `${location.pathname}${lang === "es" ? "" : "?lang=es"}`;
  document.body.prepend(a);
  document.querySelectorAll("a[data-keep-lang]").forEach((l) => lang === "es" && (l.href += "?lang=es"));
}
