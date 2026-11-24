# Dev.Team

**Development Work HQ** — a place where agents, skills, and projects live together for OpenCode.

> Dev.Team — development work headquarters: agent, skills, projects, templates, docs, scripts. For OpenCode.

## What's Inside

| Path | Purpose |
| --- | --- |
| `.opencode/agents/` | Agent definitions (`dev-team.md`) |
| `.opencode/skills/` | Installed skills (`archify`, `unslop`) |
| `projects/` | Active projects + status index |
| `templates/` | New project template (`new-project`) |
| `docs/` | Cross-project notes: design, decisions, diagrams |
| `scripts/` | Helpers: `new-project.sh`, `index-projects.sh` |
| `AGENTS.md` | Main rules — auto-read by agents |
| `README.md` | This guide |

## How to Use

1. Open the **Dev.Team** folder in OpenCode (not subfolders).
2. Pick the **Dev.Team** agent (or call it from the main agent).
3. For specific tasks, load the skill via the `skill` tool with its ID:
   - `archify` — one-page diagrams & explainer
   - `unslop` — clean up AI-looking UI
4. Create a new project:
   ```bash
   ./scripts/new-project.sh <project-name>
   ./scripts/index-projects.sh
   ```

## Sinkron ke GitHub

**Satu proyek = satu repo GitHub sendiri** (`ridayz/<nama-proyek>`). Dev.Team HQ hanya menyimpan aturan, skill, template, dan indeks proyek — bukan kode aplikasi.

Di dalam folder proyek mana pun:

```bash
node scripts/sync.mjs -m "feat: tambah halaman login"   # commit + push
node scripts/sync.mjs --dry-run                          # lihat dulu, tanpa commit
node scripts/sync.mjs                                    # pesan commit otomatis
node scripts/watch-sync.mjs                              # auto commit + push setelah 120 detik
```

`sync.mjs` akan: stage semua perubahan → tolak `.env`/`*.pem`/file > 20 MB → commit → `pull --rebase` → `push`.

Proyek yang belum punya repo GitHub: jalankan dari folder proyek

```bash
node scripts/github-repo.mjs            # buat repo public + remote origin
node scripts/github-repo.mjs --private  # kalau isinya data kerja
node scripts/github-repo.mjs --check    # cek login GitHub saja
```

Alternatif ngoding langsung di browser: buka repo di GitHub, tekan `.` (github.dev) atau **Code → Codespaces**. Commit dari sana langsung masuk ke `main` tanpa `git push` lokal.

## Skills

| ID | Purpose |
| --- | --- |
| `archify` | Architecture / workflow / sequence / data-flow / lifecycle / ERD / tree / timeline / waterfall + explainer. |
| `unslop` | Clean up UI that looks AI-generated. |

Skills are loaded via the `skill` tool. `AGENTS.md` does not load skills — it only holds context.

## Status

- **HQ** di GitHub: `ridayz/Dev.Team` (branch `main`)
- **Proyek** punya repo masing-masing:

| Proyek | Repo |
| --- | --- |
| dark-fiber-core-manager | https://github.com/ridayz/dark-fiber-core-manager |
| field-ops-dashboard | https://github.com/ridayz/field-ops-dashboard |
| wifi-detector | https://github.com/ridayz/wifi-detector |
| wifi-radar | https://github.com/ridayz/wifi-radar |
| helpdesk-lokal | https://github.com/ridayz/helpdesk-lokal |
| free-model-radar | https://github.com/ridayz/free-model-radar |

- Login GitHub CLI (portable, tidak di `C:`): `D:\Tools\gh\bin\gh.exe`, config di `D:\Tools\gh\config`
- Added: 2026-11-04
