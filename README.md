# RelayBrief

**Better handoffs, less friction.** RelayBrief turns rough volunteer shift notes into a concise handoff: what changed, next actions, open questions, and watch-outs.

## Why hybrid AI?

A handoff can contain context that should stay on the device when possible. RelayBrief uses **Firebase AI Logic hybrid inference** and prefers Chrome's on-device model. A separate, off-by-default control lets the user permit cloud fallback through Google-hosted Gemini when the local model is unavailable. The UI reports which inference source answered.

- No account, server-side history, or automatic sharing.
- Notes and results are held in the current page only and cleared on demand.
- Cloud fallback is opt-in. When it is disabled, the app requests on-device inference only.
- The model is asked to summarize only supplied facts; users review the result before sharing.
- Do not enter personal, confidential, medical, or other sensitive information.

## Run locally

Requirements: Node.js 20.19+ or 22.12+, npm, a Firebase project with Firebase AI Logic enabled, and a reCAPTCHA v3 site key registered for the local development origin.

1. Copy `.env.example` to `.env.local` and add the Firebase web app values from Firebase Console.
2. In Firebase Console, enable Firebase AI Logic and enforce App Check for it.
3. For local development only, set `VITE_FIREBASE_APPCHECK_DEBUG=true`. Start the app, copy the debug token printed in the browser console, and register it in Firebase App Check. Never commit or publish the token.
4. Install and start:

   ```sh
   npm install
   npm run dev
   ```

On-device inference requires desktop Chrome 139+ with Chrome's Prompt API and Gemini Nano available. The first model download may take several minutes. If it is not available, cloud fallback works only when the user explicitly enables it and the Firebase project is configured.

## Firebase setup and production

RelayBrief uses the modular Firebase JavaScript SDK (`firebase/ai`) with `InferenceMode.PREFER_ON_DEVICE` for hybrid use, `InferenceMode.ONLY_ON_DEVICE` when cloud fallback is off, and `initializeDeviceModel()` from the user's button action. It reads `response.inferenceSource` to show whether the result came from the device or the cloud.

Required Vite variables:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_APPCHECK_SITE_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN` (optional)

The GitHub Pages workflow reads these public configuration values from repository variables with matching names. Add the values in the repository's Actions variables before deployment. Add the GitHub Pages domain to the reCAPTCHA v3 key's allowed domains and register the web app with a production App Check provider before enabling public use. The debug provider is development-only; never publish debug tokens or debug builds.

Firebase's web configuration identifies a project but is not an authorization boundary. App Check enforcement protects Firebase AI Logic; do not put Gemini API keys, debug tokens, or service-account credentials in this repository.

## Test and build

```sh
npm test
npm run build
```

## Hackathon submission assets

- [Project description draft](./DEVPOST_DRAFT.md)
- Hosted UI: https://neymarkirupa.github.io/relaybrief-hybrid-ai/ (AI requests require the Firebase configuration below)
- [Source repository](https://github.com/neymarkirupa/relaybrief-hybrid-ai)

The hosted page needs Firebase project configuration before AI requests can run. A public, under-three-minute YouTube demo video must also be recorded before submission. Do not claim successful hybrid inference until the result's reported inference source has been verified in the target Chrome/Firebase setup.
