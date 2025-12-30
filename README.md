# Emergency Help Button

This is a minimal accessible emergency helper web page with:

- Emergency contact (save phone number locally)
- Call and SMS demo links (use on mobile for real behavior)
- Voice alert using the Web Speech API (Text-to-Speech)
- UI and accessibility improvements (large targets, high contrast, keyboard shortcuts)

Quick local test:

1. Open `index.html` in a browser (Chrome/Edge/Firefox).
2. Or serve locally (recommended) from the project folder:

```bash
# Python 3
python -m http.server 8000

# or using npm http-server
npx http-server -c-1 .
```

Features
- Save an emergency phone number in localStorage.
- Click "Call" or "SMS" (on mobile these open the dialer/messages app).
- Click "Voice Alert" or press Shift+E to trigger an audible TTS message.

Deploying

Netlify:
- Push this repo to GitHub and connect the repo in Netlify.
- Or drag & drop the folder to Netlify Sites deploy.

Vercel:
- `vercel` can deploy static sites directly; connect GitHub or use `vercel` CLI.

Notes
- The call/SMS links depend on device and browser support.
- Speech synthesis may be blocked until user interacts with the page on some browsers.

Option 3 — Local VoIP/PBX + PSTN Gateway
----------------------------------------
If you want the app to place PSTN calls without depending on the public internet, see `docs/option3_hardware.md` for an offline-capable design using a Raspberry Pi + Asterisk + a PSTN gateway (FXO or GSM). The repo includes samples:

- `docs/asterisk/extensions.conf.sample` — example Asterisk dialplan
- `trigger_call.sh` — helper that uses the `asterisk -rx` CLI to originate a call
- `call_server.py` — a tiny Flask server that accepts POST /call and runs the trigger script

This setup lets a local browser or a physical button trigger Asterisk to dial a PSTN number via your on-prem gateway.

Pi setup additions
------------------
The repo now includes helper files to run the local trigger server on a Raspberry Pi and to attach a physical button:

- `call_server.service` — systemd service file to run `call_server.py` under `/opt/emergency-button`.
- `docs/pi_install.md` — step-by-step Pi install and service setup.
- `docs/gateway_sample.md` — generic Asterisk trunk/dialplan examples.
- `gpio_button.py` — example script to wire a physical button to trigger calls (use `GPIO_PIN`/`EMERGENCY_NUMBER` env vars).

If you want, I can add a `systemd` unit for the `gpio_button.py` script and provide a one-command installer script next.
