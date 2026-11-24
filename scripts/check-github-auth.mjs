// Cek apakah kredensial GitHub sudah tersimpan. Token tidak pernah ditampilkan.
import { execFileSync } from "node:child_process";

try {
  const raw = execFileSync("git", ["credential", "fill"], {
    input: "protocol=https\nhost=github.com\n\n",
    encoding: "utf8",
    timeout: 15000,
    stdio: ["pipe", "pipe", "pipe"],
    env: { ...process.env, GCM_INTERACTIVE: "never" },
  });
  const fields = {};
  for (const line of raw.split(/\r?\n/)) {
    const i = line.indexOf("=");
    if (i > 0) fields[line.slice(0, i)] = line.slice(i + 1);
  }
  if (!fields.password) {
    console.log("BELUM_LOGIN");
    process.exit(0);
  }
  const res = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${fields.password}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "dev-team-sync",
    },
  });
  const me = await res.json();
  console.log(res.status === 200 ? `LOGIN_OK ${me.login}` : `TOKEN_DITOLAK ${res.status}`);
} catch (err) {
  console.log(`BELUM_LOGIN (${String(err.message).split("\n")[0]})`);
}
