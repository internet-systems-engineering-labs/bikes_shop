#!/bin/sh
set -eu

python seed_db.py
gunicorn --bind 0.0.0.0:5000 run:app
