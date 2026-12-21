#!/usr/bin/env bash
# Rebuild host/marcus.js after changing the Marcus rig (needs `npm ci` in video/).
cd "$(dirname "$0")" && NODE_PATH=../../video/node_modules ../../video/node_modules/.bin/esbuild marcus.entry.tsx --bundle --minify \
  --jsx=transform --alias:remotion=./shim.ts --define:process.env.NODE_ENV='"production"' --outfile=marcus.js
