#!/usr/bin/env python3
"""
call_server.py

Simple local HTTP server to trigger outbound calls on an Asterisk server installed on the same machine.

POST /call with JSON {"number":"1800123456"}

Requires: Python 3, Flask

Run: python call_server.py
"""
from flask import Flask, request, jsonify
import subprocess
import shlex

app = Flask(__name__)

TRIGGER_SCRIPT = './trigger_call.sh'  # path to script in this repo

@app.route('/call', methods=['POST'])
def call():
    data = request.get_json(silent=True) or {}
    number = data.get('number') or data.get('tel')
    if not number:
        return jsonify({'error':'missing number'}), 400
    # sanitize simple input
    safe_number = ''.join(ch for ch in number if ch.isdigit() or ch == '+')
    if not safe_number:
        return jsonify({'error':'invalid number'}), 400

    # call trigger script
    try:
        cmd = [TRIGGER_SCRIPT, safe_number]
        p = subprocess.Popen(cmd)
        return jsonify({'status':'ok','number':safe_number}), 202
    except Exception as e:
        return jsonify({'error':str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8080)
