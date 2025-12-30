#!/bin/bash
# trigger_call.sh
# Simple helper script to originate a call via Asterisk CLI.
# Usage: ./trigger_call.sh <number>

NUMBER="$1"
if [ -z "$NUMBER" ]; then
  echo "Usage: $0 <number>"
  exit 1
fi

# Change the channel string below to match your gateway/trunk name.
CHANNEL="SIP/gateway/${NUMBER}"

echo "Originating call to ${NUMBER} via ${CHANNEL}"
asterisk -rx "channel originate ${CHANNEL} application Playback hello-world" > /dev/null 2>&1
if [ $? -eq 0 ]; then
  echo "Call originated"
else
  echo "Failed to originate call — check Asterisk and gateway configuration"
fi
