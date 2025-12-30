Option 3 — Local VoIP/PBX + PSTN Gateway (offline-capable)
=========================================================

Goal
----
Provide a solution that lets the local device (Raspberry Pi) place PSTN calls to emergency/toll-free numbers without relying on a public web service. This designs a small on-prem VoIP/PBX and PSTN gateway approach that can work without internet if you have a PSTN line or a local GSM gateway.

Components (choose one PSTN connectivity option)
------------------------------------------------
- Raspberry Pi 4 (or other single-board computer)
- Micro SD card (16GB+), power, enclosure
- Asterisk (open-source PBX) installed on the Pi

PSTN connectivity options (pick based on what's available):

1) FXO analog PSTN line (best if you have a landline)
   - Hardware: FXO adapter or gateway (eg. Grandstream HT801, OpenVox analog gateway)
   - Connect the landline to the FXO port. The gateway bridges SIP <-> PSTN without the internet.

2) GSM gateway (works where cellular signal is available)
   - Hardware: GoIP or similar multi-channel GSM gateway, or a USB GSM modem (SIM800L/Quectel)
   - Insert a SIM (prepaid or dedicated). The gateway dials out via mobile networks.
   - Note: this uses mobile networks (cellular); if you strictly cannot use mobile, choose (1).

3) SIP trunk / PSTN provider
   - Requires internet and a SIP trunk provider that connects to PSTN.
   - Not suitable if you require zero internet dependency.

High-level architecture
-----------------------
- Asterisk runs on the Pi and exposes a local HTTP/API or listens for AMI commands.
- The web UI (browser) runs on a local device and sends a local request to the Pi (HTTP POST) to initiate a call.
- Asterisk uses the configured gateway (FXO/GSM/SIP) to place the outbound call and optionally play an audio message or connect a two-way call.

Security & safety notes
----------------------
- Automatically dialing emergency services must follow local laws and rules — check before deploying.
- Ensure the device is physically secured and access to the Pi's call API is limited to local network or protected with a token.

Simple software pieces you will need
-----------------------------------
- Asterisk (pjsip or chan_sip) config for the gateway.
- A small local HTTP server (example included) to accept a call trigger from the browser and run an originate command.
- A dialplan that sends the call to the appropriate channel and plays the chosen message or connects both parties.

How it works (example flow)
---------------------------
1. User presses the `HELP` button on a browser or physical button tied to the Pi GPIO.
2. Browser sends an HTTPS/HTTP POST to Pi: `POST http://pi.local:8080/call` with JSON or no body.
3. Server on the Pi calls Asterisk CLI or AMI to `originate` a channel to the gateway with the emergency number.
4. Asterisk places the call via the gateway; once answered, Asterisk can play a recorded message or bridge audio.

Example call behavior
---------------------
- Dial emergency/toll-free number
- When call is answered, play a recorded TTS or pre-recorded message: "This is an emergency. Please send help to [address]."
- Optionally record call or open two-way communication.

Next steps (recommended)
------------------------
1. Decide which PSTN connectivity you'll use (FXO or GSM recommended for offline use).
2. Install Asterisk on a Raspberry Pi (link: https://www.asterisk.org/get-started/).
3. Configure the gateway (FXO/GSM box) to register with Asterisk (if SIP-based) or route PSTN to Asterisk.
4. Add the provided sample dialplan and local call trigger script to your Pi and test with a safe test number.

Included samples in this repo:
- `docs/asterisk/extensions.conf.sample` — sample dialplan
- `trigger_call.sh` — sample shell script that executes an Asterisk originate command
- `call_server.py` — example local HTTP trigger server (Flask)

If you'd like, I can prepare a step-by-step Raspberry Pi image layout and systemd service files next.
