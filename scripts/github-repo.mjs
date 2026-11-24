#!/usr/bin/env node
// Buat repo GitHub untuk folder proyek ini, lalu pasang remote `origin`.
//
// Pemakaian (dari dalam folder proyek):
//   node scripts/github-repo.mjs                 # nama repo = nama folder
//   node scripts/github-repo.mjs --name wifi-radar
//   node scripts/github-repo.mjs --private
//   node scripts/github-repo.mjs --check         # cek login GitHub saja
//
// Login diambil dari kredensial git yang sudah tersimpan (Git Credential Manager).
// Token tidak pernah ditampilkan atau ditulis ke disk.

import { execFileSync } from "node:child_process";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

function git(cwd, ...a) {
  return execFileSync("git", ["-c", `safe.directory=${cwd.replace(/\\/g, "/")}`, "-C", cwd, ...a], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function tryGit(cwd, ...a) {
  try {
    return { ok: true, out: git(cwd, ...a).trim() };
  } catch (err) {
    return { ok: false, out: `${err.stdout || ""}${err.stderr || ""}`.trim() };
  }
}

const rootResult = tryGit(process.cwd(), "rev-parse", "--show-toplevel");
const root = rootResult.ok ? rootResult.out : process.cwd();
const name = value("--name", path.basename(root));

// --- Kredensial -----------------------------------------------------------
function readCredential() {
  const raw = execFileSync("git", ["credential", "fill"], {
    input: "protocol=https\nhost=github.com\n\n",
    encoding: "utf8",
    timeout: 60000,
  });
  const fields = {};
  for (const line of raw.split(/\r?\n/)) {
    const i = line.indexOf("=");
    if (i > 0) fields[line.slice(0, i)] = line.slice(i + 1);
  }
  return fields;
}

let cred;
try {
  cred = readCredential();
} catch {
  console.error("\n  Tidak ada kredensial GitHub tersimpan. Jalankan sekali:\n    git push  (di repo mana pun, login lewat browser)\n");
  process.exit(1);
}
if (!cred.password) {
  console.error("\n  Kredensial GitHub tidak lengkap (tidak ada token).\n");
  process.exit(1);
}

const headers = {
  Authorization: `Bearer ${cred.password}`,
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "dev-team-sync",
};

async function api(method, route, body) {
  const res = await fetch(`https://api.github.com${route}`, {
    method,
    headers: { ...headers, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

const me = await api("GET", "/user");
if (me.status !== 200) {
  console.error(`\n  Token GitHub ditolak (HTTP ${me.status}). Login ulang: hapus kredensial github.com di Windows Credential Manager, lalu git push lagi.\n`);
  process.exit(1);
}
const login = me.data.login;
console.log(`\n  Login GitHub : ${login}`);
console.log(`  Repo target  : ${login}/${name}`);

if (flag("--check")) {
  console.log("  Status       : kredensial valid.\n");
  process.exit(0);
}

const visibility = flag("--private") ? "private" : "public";
const existing = await api("GET", `/repos/${login}/${name}`);

let created = false;
if (existing.status === 200) {
  console.log(`  Status       : repo sudah ada (${existing.data.private ? "private" : "public"}), dipakai ulang.`);
} else if (existing.status === 404) {
  const res = await api("POST", "/user/repos", {
    name,
    private: visibility === "private",
    description: `Dev.Team project: ${name}`,
    has_issues: true,
    has_wiki: false,
    auto_init: false,
  });
  if (res.status !== 201) {
    console.error(`\n  Gagal membuat repo (HTTP ${res.status}): ${JSON.stringify(res.data).slice(0, 300)}\n`);
    process.exit(1);
  }
  created = true;
  console.log(`  Status       : repo dibuat (${visibility}).`);
} else {
  console.error(`\n  Cek repo gagal (HTTP ${existing.status}).\n`);
  process.exit(1);
}

const url = `https://github.com/${login}/${name}.git`;
const remotes = tryGit(root, "remote").out.split(/\r?\n/).filter(Boolean);
if (remotes.includes("origin")) {
  const current = tryGit(root, "remote", "get-url", "origin").out;
  console.log(`  Remote       : origin sudah ada → ${current}`);
} else {
  git(root, "remote", "add", "origin", url);
  console.log(`  Remote       : origin → ${url}`);
}

console.log(`  ${created ? "Baru dibuat" : "Siap"}    : https://github.com/${login}/${name}\n`);
