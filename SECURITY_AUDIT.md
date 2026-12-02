# Open-Source Security, Privacy & Copyright Audit

Before publishing this repository, an automated and manual audit was completed to protect both the author and third-party rights holders:

| Audit Category | Status | Safeguard Applied |
| :--- | :--- | :--- |
| **API Keys & GCP Credentials** | PASS (0 leaks) | `secrets/gcp-sa.json` excluded & `.gitignore`-blocked; real GCP project IDs removed from `.env.local.example`. |
| **Local Paths & OS Username** | PASS (0 leaks) | All Python/Blender scripts refactored to repo-relative `Path(__file__).resolve().parent.parent`; zero personal Windows usernames or external directories (`C:\Users\...`, `C:\KuGou\...`). |
| **Private Data & Unrelated Files** | PASS (0 leaks) | Private chat screenshots, unrelated workspace files, `debug.log`, `audio-tools/.venv/`, and personal Blender scenes completely excluded. |
| **Copyrighted Music & Official Refs** | PASS (Excluded) | `public/assets/song.mp3` and official character/cover reference photos excluded via `.gitignore`; users supply their own legally obtained audio locally. |
| **GitHub File Size Compliance** | PASS (< 5 MB) | All rendered `.mp4` outputs (`out/`) and heavy binaries excluded; compressed showcase thumbnails stored under `docs/previews/`. |
