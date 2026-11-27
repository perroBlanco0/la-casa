# Guion del video (≤ 3 min, en inglés o con subtítulos en inglés)

Graba la pantalla en Chrome **con Gemini Nano activo** en https://fir-ai-logic-29faf.web.app (la app está en inglés; `?lang=es` la pasa a español). Súbelo a YouTube como **público**.

| Tiempo | Pantalla | Qué dices / qué haces |
|---|---|---|
| 0:00–0:20 | Portada del intercom | "Every building intercom hears apartment numbers, names and IDs. Sending that to the cloud is a privacy problem. La Casa decides **where** the AI thinks." |
| 0:20–0:55 | Aprieta 🎤 y di: *"Hi, I'm visiting apartment 504, I have a package"* | Muestra **🔒 On this device**, abre "Why here?". "Apartment number detected → Gemini Nano on device. Nothing left this computer." |
| 0:55–1:20 | Di: *"Does John Smith live here?"* | "It never reveals who lives here." |
| 1:20–1:50 | Chat: botón *"Write an announcement about the water outage on Thursday"* | **☁️ In the cloud**. "Long writing task, no personal data → cloud Gemini through Firebase AI Logic." |
| 1:50–2:15 | Chat: botón del ejemplo con RUT y deuda, en un equipo **sin** Nano | "No Nano on this device? Personal data is masked before it goes to the cloud" → muestra `[APARTMENT]`, `[NATIONAL ID]` en "Sent". |
| 2:15–2:35 | Escanea el QR con el celular | "Visitors can use their own phone." |
| 2:35–2:55 | "Download decision trace" y muestra el JSON | "Every decision is auditable: rule, where it ran, a hash — never the text. App Check enforced. Built with Firebase AI Logic." |
| 2:55–3:00 | URL + repo | — |

**Antes de grabar:** `chrome://on-device-internals` debe mostrar el modelo listo; si no, las escenas 🔒 saldrán ☁️.
