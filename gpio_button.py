#!/usr/bin/env python3
"""
gpio_button.py

Listens to a GPIO input button on Raspberry Pi and POSTs to the local call server.
Requires: gpiozero, requests (or uses urllib as fallback)

Usage: run as root or via systemd service on the Pi; wire a momentary button to a GPIO pin and ground.
"""
import time
import os

PIN = int(os.environ.get('GPIO_PIN', '17'))
CALL_SERVER = os.environ.get('CALL_SERVER', 'http://127.0.0.1:8080/call')

try:
    from gpiozero import Button
    have_gpio = True
except Exception:
    have_gpio = False

try:
    import requests
    def trigger_call(number):
        resp = requests.post(CALL_SERVER, json={'number': number}, timeout=5)
        return resp.status_code
except Exception:
    import urllib.request, json
    def trigger_call(number):
        data = json.dumps({'number': number}).encode('utf-8')
        req = urllib.request.Request(CALL_SERVER, data=data, headers={'Content-Type':'application/json'})
        with urllib.request.urlopen(req, timeout=5) as r:
            return r.getcode()

def main():
    if not have_gpio:
        print('gpiozero not available — this script should run on a Raspberry Pi with gpiozero installed')
        return
    btn = Button(PIN, pull_up=True)
    print('Listening on GPIO', PIN)

    def on_press():
        print('Button pressed — triggering call')
        # default emergency/test number; replace via config or use local storage
        number = os.environ.get('EMERGENCY_NUMBER', '1800123456')
        try:
            code = trigger_call(number)
            print('Triggered call, server responded:', code)
        except Exception as e:
            print('Failed to trigger call:', e)

    btn.when_pressed = on_press

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print('Exiting')

if __name__ == '__main__':
    main()
