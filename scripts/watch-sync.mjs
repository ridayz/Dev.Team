#!/usr/bin/env node
// Auto-sync: pantau folder Dev.Team, lalu commit + push otomatis
// setelah tidak ada perubahan selama beberapa detik.
//
// Pemakaian:
//   node scripts/watch-sync.mjs              # jeda 120 detik
//   node scripts/watch-sync.mjs --delay 60   # jeda 60 detik
//
// Berhenti dengan Ctrl+C. Tidak jalan di background kecuali kamu biarkan terminal terbuka.

import { spawn } from "node:child_process";
import { watch } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const delayIndex = process.argv.indexOf("--delay");
const DELAY = Math.max(
  15,
  Number(delayIndex >= 0 ? process.argv[delayIndex + 1] : 120) || 120,
) * 1000;

const IGNORE = [
  /[\\/]\.git[\\/]/,
  /[\\/]node_modules[\\/]/,
  /[\\/](dist|build|out|\.next|\.cache)[\\/]/,
  /[\\/]\.DS_Store$/,
  /[\\/]Thumbs\.db$/,
  /\.log$/,
  /[\\/]tools[\\/]winbox[\\/].*\.exe$/i,
  /[\\/]\.env($|\.)/,
];

let timer = null;
let syncing = false;
let pending = false;

function log(text) {
  console.log(`[${new Date().toLocaleTimeString("id-ID")}] ${text}`);
}

function runSync() {
  timer = null;
  if (syncing) {
    pending = true;
    return;
  }
  syncing = true;
  log("menyimpan ke GitHub...");
  const child = spawn(process.execPath, [path.join(ROOT, "scripts", "sync.mjs")], {
    cwd: ROOT,
    stdio: "inherit",
  });
  child.on("exit", (code) => {
    syncing = false;
    log(code === 0 ? "selesai." : `sync berhenti dengan kode ${code}.`);
    if (pending) {
      pending = false;
      schedule();
    }
  });
}

function schedule() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(runSync, DELAY);
}

watch(ROOT, { recursive: true }, (_event, file) => {
  if (!file) return;
  const relative = file.toString();
  if (IGNORE.some((re) => re.test(relative))) return;
  log(`perubahan: ${relative}`);
  schedule();
});

log(`memantau ${ROOT}`);
log(`commit + push otomatis setelah ${DELAY / 1000} detik tanpa perubahan. Ctrl+C untuk berhenti.`);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    log("berhenti memantau.");
    process.exit(0);
  });
}
