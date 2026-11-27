// Productos Firebase de apoyo: Auth anónima, Remote Config (reglas del edificio) y Firestore (avisos al residente).
import { getAuth, signInAnonymously } from "firebase/auth";
import { getRemoteConfig, fetchAndActivate, getValue } from "firebase/remote-config";
import {
  getFirestore, collection, addDoc, doc, onSnapshot, updateDoc, query, where, serverTimestamp,
} from "firebase/firestore";
import { app } from "./ai.js";

const db = getFirestore(app);
// Reutiliza la sesión anónima si ya existe (otra pestaña del mismo navegador la comparte).
const auth = getAuth(app);
export const sesion = auth.authStateReady().then(() => auth.currentUser || signInAnonymously(auth));
export const usuario = () => auth.currentUser;
export const estadoRC = () => rc.lastFetchStatus;

const rc = getRemoteConfig(app);
rc.settings.minimumFetchIntervalMillis = 60_000;
rc.defaultConfig = {
  building_name: "Romero Building",
  building_rules: "",
  resident_wait_seconds: 45,
};
const listo = fetchAndActivate(rc).catch(() => false);

export async function config() {
  await listo;
  return {
    edificio: getValue(rc, "building_name").asString(),
    reglas: getValue(rc, "building_rules").asString(),
    espera: getValue(rc, "resident_wait_seconds").asNumber() || 45,
  };
}

// Número de depto en lo que dijo la visita ("depto 504", "apartment 504", "al 504").
export function detectarDepto(texto) {
  const m = texto.match(/\b(?:depto|dpto|departamento|apartment|apt|unit|flat|al|the)\.?\s*#?(\d{1,4}[a-z]?)\b/i);
  return m ? m[1].toUpperCase() : null;
}

// Citófono → residente. Solo viaja el número de depto; la voz y la transcripción no salen del equipo.
export async function avisarResidente(depto, segundos, onRespuesta) {
  await sesion;
  const ref = await addDoc(collection(db, "avisos"), { depto, hora: serverTimestamp(), estado: "pendiente" });
  return new Promise((resolve) => {
    const fin = setTimeout(() => { off(); resolve(null); }, segundos * 1000);
    const off = onSnapshot(ref, (s) => {
      const d = s.data();
      if (d?.estado && d.estado !== "pendiente") { clearTimeout(fin); off(); resolve(d); onRespuesta?.(d); }
    });
  });
}

// Residente: escucha los avisos de su depto.
export async function escucharAvisos(depto, onAviso) {
  await sesion;
  const q = query(collection(db, "avisos"), where("depto", "==", depto.toUpperCase()), where("estado", "==", "pendiente"));
  // Ignora avisos viejos que nadie contestó (la visita ya se fue).
  const reciente = (d) => d.hora && Date.now() - d.hora.toMillis() < 120_000;
  return onSnapshot(q, (snap) =>
    snap.docChanges().forEach((c) => c.type === "added" && reciente(c.doc.data()) && onAviso(c.doc.id))
  );
}

export async function responderAviso(id, aceptado) {
  await sesion;
  await updateDoc(doc(db, "avisos", id), {
    estado: aceptado ? "aceptado" : "rechazado",
    respuesta: aceptado ? "come_in" : "not_available",
  });
}
