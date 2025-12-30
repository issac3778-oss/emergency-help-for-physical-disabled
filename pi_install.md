Raspberry Pi installation and systemd service
===========================================

Overview
--------
This guide installs Asterisk (or assumes an existing Asterisk install), deploys the local call trigger server, and configures a systemd service so the Pi can accept local HTTP triggers to place calls.

Steps
-----
1. Prepare the Pi (Raspbian / Raspberry Pi OS):

```bash
sudo apt update
sudo apt upgrade -y
sudo apt install -y git build-essential python3-venv python3-pip asterisk
```

2. Clone the project into `/opt/emergency-button`:

```bash
sudo mkdir -p /opt/emergency-button
sudo chown $USER /opt/emergency-button
git clone <your-repo-url> /opt/emergency-button
cd /opt/emergency-button
```

3. Install Python dependencies and make the trigger script executable:

```bash
python3 -m venv venv
source venv/bin/activate
pip install flask
chmod +x trigger_call.sh
```

4. Create the systemd service to run the Flask server (example service file included in repo as `call_server.service`).

Enable and start the service:

```bash
sudo cp call_server.service /etc/systemd/system/call_server.service
sudo systemctl daemon-reload
sudo systemctl enable --now call_server.service
sudo systemctl status call_server.service
```

5. Configure Asterisk
- Place dialplan snippets in `/etc/asterisk/extensions.conf` (see `docs/asterisk/extensions.conf.sample`).
- Configure your gateway/trunk per vendor instructions.

6. Test via local curl:

```bash
curl -X POST http://localhost:8080/call -H 'Content-Type: application/json' -d '{"number":"1800123456"}'
```

Security notes
--------------
- Run the service behind a local firewall or restrict it to `127.0.0.1` if only local access is required.
- Consider adding an API token and checking it on the Flask server before originating calls.
