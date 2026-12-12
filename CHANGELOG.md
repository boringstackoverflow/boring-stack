# Changelog

All notable changes to the Boring Stack skill + templates land here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project tries to follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html) — though the "API" here is a Markdown file and a handful of config templates, so the rules bend.

## [Unreleased]

### Added
- Try the Go starter from the [quickstart](https://boringstack.org/#quickstart) with a project name of your choice, or download its source ZIP without installing the CLI. Run `make starter` to refresh the download when the scaffold changes.
- Search the [newsletter archive](https://boringstack.org/issues/), share a filtered list, and browse adjacent issues. Readers can subscribe directly from the archive or an article.
- `boringstack` standard-library Go CLI with `new`, `init`, `dev`, `doctor`, `deploy`, `version`, and dry-run support.
- Canonical runnable project scaffold with embedded templates/assets, graceful shutdown, `/healthz`, generated smoke tests, stack decision record, agent guidance, and production deploy files.
- Safety and integration coverage for path validation, overwrite refusal, generated-project test/vet/build, and a live HTTP smoke test.

### Changed
- The homepage opens with a working install command and a stack diagram. The mobile navigation links directly to the quickstart, project showcase and newsletter.
- Signup and project submissions show confirmation instructions only when the server accepts a request. Failed submissions keep the entered details for another attempt.
- The one-line installer now builds the CLI into `~/.local/bin` when Go 1.22+ is present while preserving skill-only installation when it is not.
- The skill now invokes the canonical CLI scaffold before adding a prompt-specific product slice instead of carrying a duplicate `main.go` recipe.
- Corrected stack intake copy from four questions to five.

## [0.1.1] — 2026-05-02

### Changed
- Updated README and landing-page copy for the OSS launch now that Borela is live.
- Repositioned the signup from a product waitlist/monthly note to Boring Stack Weekly: practical updates on building with the stack.
- Added movement-oriented copy that frames the repo, manifesto, templates, and newsletter as the public practice around boring-stack apps.
- Updated `SKILL.md` linked artifacts so agents point users to Borela and the weekly newsletter instead of pre-launch placeholders.

## [0.1.0] — 2026-04-21

Initial public release.

### Added
- `SKILL.md` — opinionated skill definition for Claude Code, plus per-tool variants emitted by `add.sh` for Cursor, Copilot, Codex CLI, Aider, Cline, Continue, Gemini Code Assist, Windsurf, and Zed.
- `MANIFESTO.md` — seven principles for shipping software that stays out of your way.
- `templates/` — production-tested reference configs (`deploy.sh`, `Caddyfile`, `app.service`, `litestream.service`, `litestream.yml`).
- 5-question stack-picker intake that emits `STACK.md` + a `CLAUDE.md` anchor so the chosen stack survives across sessions and resists drift.
- Self-check trigger table that operationalizes the seven manifesto principles as before-output rules (Dockerfile triggers principle 4; deploy script > 30 lines triggers principle 5; new daemon triggers principle 6; etc.).
- Project init recipe (`/boring-stack init` flow) — scaffolds `go.mod`, `main.go` with `/healthz`, `internal/`, `data/`, `deploy/`, `STACK.md`, `CLAUDE.md` anchor, `.gitignore`.
- 8-step post-deploy verification checklist — covers healthz, systemd state, Caddy issued a real Let's Encrypt cert, Litestream wrote a snapshot, replica is reachable, restore drill (`PRAGMA integrity_check ok`), journald is collecting, healthz responds under load.
- `docs/install.sh` — one-line user-level installer (Claude Code symlink, Codex CLI append).
- `docs/add.sh` — one-line project-level installer that auto-detects the project's AI tool configs and drops the right file in each. Supports `--tool <name>` to force, `--tool all` to install everywhere.
- GitHub Pages landing site at `docs/` (`index.html`, `manifesto.html`, `style.css`, `og-image.png`, `favicon.svg`).
- Google Sheets signup endpoint — no backend, no monthly bill.
