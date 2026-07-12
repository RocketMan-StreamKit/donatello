# Donatello

Donatello donation integration for StreamKit+.

- **Addon id:** `donatello`
- **Type:** `platform.donation`
- **Minimum StreamKit+:** `1.0.33`

## Setup

1. Open **Settings** in StreamKit+ and install this folder.
2. Approve the requested permissions.
3. Click **"Get API key"** to open the Donatello API docs page.
4. Generate an API key on Donatello and paste it into the **API Key** field.
5. The addon will automatically connect and start tracking donations.

## How it works

1. The addon parses your Donatello recent-donates page to extract a socket userId.
2. It connects to Donatello's Socket.IO server to receive real-time donation signals.
3. On each signal (and every 15 seconds as a fallback), it polls the Donatello API for recent donations.
4. New donations are pushed to the StreamKit+ dashboard as donation events.
5. The last processed donation ID is saved to avoid duplicate events.

## Build

```bash
npm install
npm run build
```

Install the `dist/` folder in StreamKit+ (contains `manifest.json`, worker, and assets).

## Release

Push to the `main` branch or run the **Release addon** GitHub Action manually.
Each push reads `version` from `manifest.json` and creates a GitHub Release when `v{version}` does not exist yet.

Docs: [StreamKit+ addon developer docs](https://rocketman-streamkit.github.io/types/)
