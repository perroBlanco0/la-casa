# La Casa — a building intercom whose AI decides where it thinks

**Live demo:** https://fir-ai-logic-29faf.web.app · Built for **#BuildHybridAI** with **Firebase AI Logic** · by [Symbolic Engine](https://symbolicengine.tech)

A visitor walks up to the building door and talks to a screen. A resident asks about their overdue fees. Both conversations are full of personal data: apartment numbers, national IDs (RUT), license plates, debts, health. **La Casa routes every request before it leaves the browser:**

```
 voice / text ──► privacy router (local, no network)
                     │
     personal data?  ├── yes ──► Gemini Nano ON DEVICE   🔒 nothing leaves the device
                     │            (no Nano? → mask the data, then cloud)
     long / writing? ├── yes ──► Gemini in the CLOUD      ☁️
                     └── simple ─► PREFER_ON_DEVICE        (device first, cloud fallback)
                                        │
                     auditable trace ◄──┘ (rule, where it ran, SHA-256 of text — never the text)
```

The hybrid decision **is** the product: every answer shows a badge (🔒 on this device / ☁️ cloud), a "why here?" explanation, and the exact text that was sent if it went to the cloud.

## Features
- **Intercom mode** (`/`): push-to-talk. Speech recognition runs on-device when Chrome supports it (`processLocally`), the answer is spoken with a local voice. Never confirms who lives in the building.
- **Real resident notice**: when the visitor names an apartment, only the apartment number goes to Firestore; the resident gets a live card in `/chat.html` ("Let in" / "Not now") and the intercom speaks the answer. Voice and transcript never leave the intercom.
- **QR code**: visitors can scan and use the intercom from their own phone.
- **Resident chat** (`/chat.html`): building rules, fees, bookings; counter of characters that never left the device.
- **Masking fallback**: without Gemini Nano, RUT, phone, email, plate and apartment are replaced by `[RUT]`, `[DEPTO]`… before going to the cloud.
- **Auditable trace**: download a JSON log of every routing decision — rule fired, where it ran, whether it left the device — with only a hash of the text.

## Firebase AI Logic usage
| Piece | Where |
|---|---|
| `getAI` + `GoogleAIBackend` (Gemini Developer API) | `src/ai.js` |
| `InferenceMode.ONLY_ON_DEVICE` / `PREFER_ON_DEVICE` / `ONLY_IN_CLOUD` | `src/ai.js` (`modelos`) |
| `initializeDeviceModel()` after a user gesture | `src/ai.js` → `prepararNano` |
| `response.inferenceSource` to show where it ran | `src/ai.js` → `preguntar` |
| **App Check** with reCAPTCHA Enterprise (enforced) | `src/ai.js` |
| **Firebase Auth** (anonymous sessions) | `src/casa.js` |
| **Firestore** (`southamerica-west1`): intercom → resident notice, resident answers "let in / not now" in real time | `src/casa.js`, `firestore.rules` |
| **Remote Config**: building name, rules and wait time editable without redeploying | `src/casa.js`, `remoteconfig.template.json` |
| Firebase Hosting | `firebase.json` |

## Run it
```bash
npm install
cp .env.example .env   # fill with your Firebase web app config + reCAPTCHA Enterprise key
npm run dev        # http://localhost:5173
npm run deploy     # build + firebase deploy --only hosting
```
**Cloud development (GitHub Codespaces):** open the repo in a Codespace; the dev container installs Node, Firebase CLI and dependencies. Set the `VITE_*` values from `.env.example` as Codespaces secrets (plus `VITE_APPCHECK_DEBUG_TOKEN`, an App Check debug token registered in the Firebase console), run `npm run dev`, and deploy with `firebase login --no-localhost && npm run deploy`.

For on-device inference use Chrome desktop 139+ and enable `chrome://flags/#prompt-api-for-gemini-nano` and `chrome://flags/#optimization-guide-on-device-model`.

## Files
- `src/router.js` — privacy router (detection + masking), runs locally
- `src/ai.js` — Firebase AI Logic hybrid models, App Check, audit trace
- `src/citofono.js` — voice intercom
- `src/main.js` — resident chat

## Testing instructions
1. Open https://fir-ai-logic-29faf.web.app in Chrome desktop (no login needed). The UI is in English; `?lang=es` switches to Spanish.
2. **Intercom:** press TALK and say *"I'm visiting apartment 504"* → badge shows where it ran and "Why here?".
3. **Chat** (`/chat.html`): click the three example buttons. With Gemini Nano enabled the personal-data one runs 🔒 on device; without Nano it goes ☁️ with `[APARTMENT]` / `[NATIONAL ID]` masked.
4. Click **Download decision trace** to see the audit log.

## Built during the contest & disclosure
Everything in this repository was created from scratch during the submission period (Nov 2026). Third-party code is limited to open-source libraries (`firebase`, `vite`, `qrcode`). Development was assisted by an AI coding assistant (Claude Code).

## License
MIT — see [LICENSE](LICENSE).
