# RelayBrief — Devpost draft

## Tagline

Better handoffs, less friction.

## Inspiration

Volunteer and community teams often hand off work through scattered notes. The next person needs the current state, a few concrete actions, and the unknowns—not a long recap. RelayBrief makes that handoff easier while keeping the person writing it in control of where their notes are processed.

## What it does

RelayBrief creates a concise shift brief with four sections: what changed, next actions, open questions, and watch-outs. The user can review and copy the result. Notes are not stored in an account or sent to teammates.

## How we built it

The web app uses Firebase AI Logic's hybrid inference SDK. It prefers on-device inference in desktop Chrome and displays the actual inference source reported by the SDK. Cloud fallback is a user-controlled option; with it disabled, the app requests on-device inference only. Firebase App Check is initialized before AI requests. The note is sent as one text prompt, which is supported by on-device inference.

## What changed during the hackathon

This is a new, standalone project created for #BuildHybridAI 2026. It is separate from RallyPoint.

## Privacy and limitations

Cloud fallback can send the note to Google's hosted Gemini service through Firebase AI Logic; users must opt in. Do not enter sensitive or identifying information. Model output may omit context or be wrong, so users should review the brief before sharing. The app does not contact anyone, assign work, or make safety or eligibility decisions.

## Links

- Hosted UI: https://neymarkirupa.github.io/relaybrief-hybrid-ai/ (AI requests require Firebase project/App Check configuration)
- Source: https://github.com/neymarkirupa/relaybrief-hybrid-ai
- Demo video: not recorded yet

## Submission status

The Devpost draft has the project name and tagline, but it has not been
submitted. The hosted demo still needs production Firebase/App Check
configuration, successful inference verification, and the required public or
unlisted under-three-minute demo video. Required eligibility details and
attestations have not been completed.
