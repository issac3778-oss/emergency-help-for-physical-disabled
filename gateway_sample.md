Sample gateway/trunk notes (generic FXO/GSM gateway)
---------------------------------------------------

This document provides a generic example of how to configure Asterisk to use a local PSTN or GSM gateway. Replace `gateway` and credentials with values from your hardware.

1) PJSIP trunk example (edit `/etc/asterisk/pjsip.conf`):

[transport-udp]
type=transport
protocol=udp
bind=0.0.0.0

[gateway]
type=endpoint
context=from-gateway
disallow=all
allow=ulaw
outbound_auth=gateway_auth
aors=gateway

[gateway_auth]
type=auth
auth_type=userpass
username=YOUR_GATEWAY_USER
password=YOUR_GATEWAY_PASS

[gateway]
type=aor
contact=sip:GW_IP_ADDRESS

2) Dialplan example (add to `/etc/asterisk/extensions.conf`):

[from-local]
exten => _X.,1,NoOp(Originate to PSTN via gateway)
 same => n,Dial(PJSIP/${EXTEN}@gateway,30)
 same => n,Hangup()

Notes
- If using an FXO gateway that exposes SIP, point the contact/AOR to its IP.
- For GSM gateways (GoIP, OpenVox) follow vendor docs and set the contact to the gateway IP and credentials.
- For analog FXO adapters (non-SIP), use the vendor's SIP gateway device or an FXS/FXO adapter.
