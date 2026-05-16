# Frappe Theme

> Real-time, point-and-click UI theming for Frappe Desk — no CSS overrides, no restarts.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Frappe Compatible](https://img.shields.io/badge/Frappe-v16-blue)](https://frappeframework.com)
[![Python](https://img.shields.io/badge/Python-3.10%2B-blue)](https://www.python.org)
[![pre-commit](https://img.shields.io/badge/pre--commit-enabled-brightgreen?logo=pre-commit)](https://pre-commit.com)

---

## Overview

**Frappe Theme** is an open-source Frappe app that gives System Managers a single, GUI-driven
settings page to fully brand the Frappe Desk interface. Pick colors with a color-picker, toggle
layout options with checkboxes, and watch every open browser tab update **instantly** — no page
reload, no `bench build`, no CSS file to maintain.

Built on top of Frappe's real-time WebSocket infrastructure, changes propagate to all connected
sessions the moment you hit Save.

---

## Features

| Category | What you can control |
|---|---|
| **Sidebar** | Background, icon-area background, text & sub-text colors |
| **Active item** | Gradient start / end colors, box-shadow |
| **Brand palette** | Primary & secondary colors + hover states (exported as CSS variables) |
| **Text** | Primary, inverse, muted colors |
| **Surfaces & borders** | Canvas, surface, muted backgrounds; default border color |
| **Typography** | Font size preset: Small (16 px) / Medium (20 px) / Large (24 px) |
| **Layout** | Hide left sidebar, right sidebar, form footer independently |
| **Form toolbar** | Inject Print / Assign To / Attachments / Share buttons when the right sidebar is hidden |
| **Real-time sync** | All open sessions update the instant settings are saved |

---

## Sidebar & Layout Control

You can independently hide the **left sidebar**, **right sidebar**, and **form footer** from the
**Sidebar → Layout** section of Theme Settings.

### Moving action buttons to the top navbar

When the right sidebar is hidden, the standard action buttons (Assign, Attachments, Share, etc.)
become inaccessible. Frappe Theme solves this by letting you **move any combination of those
buttons into the form's top navbar** — so users never lose access to them.

Enable **Hide Right Sidebar**, then tick which buttons should appear in the navbar:

| Button | What it does |
|---|---|
| **Print** | Opens the print dialog for the current document |
| **Assign To** | Opens the Assign To dialog |
| **Attachments** | Opens the Attachments dialog |
| **Share** | Opens the Share dialog |

The buttons appear automatically on every form the moment you save — no page reload needed.

---

## Screenshots

**Theme Settings — Sidebar color configuration**
![Theme Settings Sidebar](docs/screenshots/theme-settings-sidebar.png)

**Theme Settings — Layout toggles & Navbar button shortcuts**
> Hide the right sidebar and choose which buttons move to the top navbar.
![Theme Settings Layout](docs/screenshots/theme-settings-layout.png)

**Themed Frappe Desk in action**
![Themed Desk](docs/screenshots/themed-desk.png)

---

## Architecture

```
frappe_theme/
├── hooks.py                          # App entry-point; registers JS assets
├── frappe_theme/
│   └── doctype/
│       └── theme_settings/
│           ├── theme_settings.json   # Single DocType — one row, no list view
│           └── theme_settings.py    # on_update → publish_realtime event
└── public/
    └── js/
        ├── theme_desk.js             # Core: CSS injection, layout toggles, real-time reload
        └── form_sidebar_buttons.js   # Form toolbar shortcuts when sidebar is hidden
```

**Data flow:**

```
System Manager saves Theme Settings
        │
        ▼
ThemeSettings.on_update()
        │  frappe.publish_realtime("theme_settings_changed", …)
        ▼
All browser tabs receive "doc_update" WebSocket event
        │
        ▼
theme_desk.js reloads settings → re-injects CSS
form_sidebar_buttons.js re-injects toolbar buttons
```

CSS is injected as `<style>` tags directly into `document.head` using IDs so they are idempotent
(re-injecting replaces the previous content). Default brand colors are applied immediately on page
load (before the server round-trip) to prevent a flash of unstyled content.

---

## Requirements

- **Frappe / ERPNext** v16
- **Python** ≥ 3.10
- **Node.js** ≥ 18 (for `bench build`)

---

## Installation

### Via bench (recommended)

```bash
cd /path/to/your/bench
bench get-app https://github.com/devlpr-nitish/frappe-theme --branch version-16
bench --site <your-site-name> install-app frappe_theme
bench build --app frappe_theme
```

### Verify

Open Frappe Desk → search for **"Theme Settings"** → the settings form should appear.

---

## Configuration

All configuration lives in **Frappe Desk → Theme Settings** (search bar or
`/app/theme-settings`). Only users with the **System Manager** role can modify settings; all
other users automatically inherit the active theme.

### Sidebar tab

| Field | Description |
|---|---|
| Left Sidebar BG | Main background of the left navigation panel |
| Left Sidebar Main Icon BG | Background behind the app icon at the top of the sidebar |
| Left Sidebar Text Color | Primary link / label color |
| Left Sidebar Subtext Color | Secondary / hint text |
| Left Sidebar Sub Icons Color | SVG icon fill color |
| Gradient Start / End | Active sidebar item gradient (left → right) |
| Hide Left Sidebar | Collapse the left panel globally |
| Hide Right Sidebar | Collapse the form sidebar globally |
| Hide Form Footer | Remove the save/discard bar at the bottom of forms |
| Show in Navbar | When the right sidebar is hidden, inject these actions into the form top-bar |

### Brand & Surfaces tab

| Field | Description |
|---|---|
| Primary / Secondary | Brand accent colors (also exported as `--ft-primary` / `--ft-secondary` CSS vars) |
| Primary Hover / Secondary Hover | Hover-state variants |
| Primary Text / Inverse Text / Muted Text | Global text palette |
| Section Header Accent | Color of section-header rule lines inside forms |
| Canvas / Surface / Muted Background | Page and card background layers |
| Default Border | Border color used across the UI |
| Font Size | Global base font size: Small / **Medium** (default) / Large |

---

## Development Setup

```bash
# 1. Clone into your bench apps directory
cd /path/to/bench
git clone https://github.com/devlpr-nitish/frappe-theme apps/frappe_theme

# 2. Install the app on your dev site
bench --site <dev-site> install-app frappe_theme
bench build --app frappe_theme

# 3. Enable pre-commit hooks
cd apps/frappe_theme
pip install pre-commit
pre-commit install

# 4. Start the dev server
cd /path/to/bench
bench start
```

---

## Production Deployment

```bash
# Frappe v16 only
bench get-app https://github.com/devlpr-nitish/frappe-theme --branch version-16
bench --site <prod-site> install-app frappe_theme
bench build --app frappe_theme --production
bench restart
```

> **Multi-tenant note:** Theme Settings is a **Single** DocType — it is stored per-site, so each
> site in a multi-tenant bench has its own independent theme.

---

## Upgrading

```bash
cd /path/to/bench
bench update --pull
bench --site <site-name> migrate
bench build --app frappe_theme
bench restart
```
---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull
request.

Quick start:

```bash
git clone https://github.com/devlpr-nitish/frappe-theme
cd frappe-theme
pre-commit install
```

---

## Security

Found a vulnerability? Please **do not** open a public issue. See [SECURITY.md](SECURITY.md) for
the responsible disclosure process.

---

## License

[MIT](license.txt) © 2026 Nitish Kumar
