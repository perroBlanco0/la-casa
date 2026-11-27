// Router de privacidad: decide DÓNDE corre la IA antes de que el texto salga del navegador.
// Todo esto se ejecuta localmente, sin red. Reconoce español e inglés.
import { lang } from "./i18n.js";

const SENSIBLES = [
  { tipo: "RUT", en: "national ID", re: /\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b/g },
  { tipo: "teléfono", en: "phone", re: /(\+?56\s?)?9\s?\d{4}\s?\d{4}\b/g },
  { tipo: "correo", en: "email", re: /\b[\w.+-]+@[\w-]+\.[\w.]+\b/g },
  { tipo: "patente", en: "license plate", re: /\b[A-Z]{2}[\s-]?[A-Z]{2}[\s-]?\d{2}\b|\b[A-Z]{2}[\s-]?\d{2}[\s-]?\d{2}\b/g },
  { tipo: "depto", en: "apartment", re: /\b(depto|dpto|departamento|casa|apartment|apt|unit|flat)\.?\s*#?\d+[a-z]?\b/gi },
  { tipo: "código de acceso", en: "access code", re: /\b(clave|c[oó]digo|pin|contraseña|code|password|passcode)\b[^.\n]{0,20}\d{3,}/gi },
];

const TEMAS_SENSIBLES = [
  { tipo: "deuda", en: "debt", re: /\b(deuda|moroso|morosidad|no he pagado|debo|owe|debt|overdue|unpaid)\b/i },
  { tipo: "salud", en: "health", re: /\b(enfermo|enfermedad|médico|medico|hospital|licencia médica|embarazo|diagnóstico|sick|illness|doctor|pregnan\w*|diagnos\w*)\b/i },
  { tipo: "conflicto vecinal", en: "neighbor conflict", re: /\b(denuncia|reclamo contra|vecino del|acoso|violencia|pelea|complaint against|harass\w*|violence|fight)\b/i },
];

const COMPLEJO = /\b(redacta|carta|comunicado|reglamento|ley|analiza|compara|acta|write|draft|letter|announcement|notice|bylaws|analy[sz]e|compare|minutes)\b/i;

const M = {
  es: { contiene: "contiene", complejo: "tarea larga o de redacción", simple: "consulta simple, sin datos personales" },
  en: { contiene: "contains", complejo: "long or writing task", simple: "simple question, no personal data" },
}[lang];

export function clasificar(texto) {
  const hallazgos = [];
  for (const s of [...SENSIBLES, ...TEMAS_SENSIBLES]) {
    s.re.lastIndex = 0;
    if (s.re.test(texto)) hallazgos.push(lang === "es" ? s.tipo : s.en);
  }
  const complejo = COMPLEJO.test(texto) || texto.length > 400;
  if (hallazgos.length) return { ruta: "local", motivo: `${M.contiene} ${hallazgos.join(", ")}`, hallazgos };
  if (complejo) return { ruta: "nube", motivo: M.complejo, hallazgos };
  return { ruta: "auto", motivo: M.simple, hallazgos };
}

// Enmascara datos personales para poder usar la nube cuando el dispositivo no tiene Gemini Nano.
export function enmascarar(texto) {
  let out = texto;
  for (const { en, re } of SENSIBLES) out = out.replace(re, `[${en.toUpperCase()}]`);
  return out;
}
