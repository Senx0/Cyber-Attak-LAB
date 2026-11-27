# CyberAttack Lab — مختبر الهجمات السيبرانية

Bilingual (Arabic RTL / English LTR) defensive cybersecurity learning platform: attack library, attack details, branching simulations, scoring and review. Vanilla HTML/CSS/JS + JSON, no backend, GitHub Pages ready.

## Features
Dashboard · searchable/filterable library · attack details (lifecycle, IOCs, detection, MITRE ATT&CK, references) · branching simulations with per-choice feedback · results with decision review · localStorage progress with reset · AR/EN switch · keyboard accessible, responsive.

## Structure
```
index.html   css/style.css   js/app.js   data/ui.json (UI strings)
attacks/manifest.json   attacks/*.json   attacks/_template.json
```

## Run locally
Data is loaded with `fetch`, so use a server: `python3 -m http.server 8000` → http://localhost:8000

## Deploy to GitHub Pages
Push to a repo → Settings → Pages → Deploy from branch → `main` / root.

## Add a new attack
1. Copy `attacks/_template.json` to `attacks/my-attack.json`, fill every field in both `ar` and `en`.
2. Add `"my-attack.json"` to `attacks/manifest.json`.
3. Reload. No code changes needed.

Schema notes: `scenario.steps[].choices[].next` is a step `id` or `"end"`; `points` feed the score; `correct` marks the best choice. Keep all artifacts fictional (use `.test` domains and documentation IPs like 198.51.100.x).

## Screenshots
_Add screenshots here after first run._

## Safety disclaimer
Educational and defensive only. All scenarios are fictional, local and non-destructive. The app never runs real attacks, scans targets, collects credentials or contacts networks.

## Contributing
Fork → add attack JSON → verify it renders in both languages → open a pull request.

## Status
MVP ships with Phishing and SQL Injection. Ransomware, Brute Force, Man-in-the-Middle and DoS/DDoS are to be added using the template.
