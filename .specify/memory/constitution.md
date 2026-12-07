<!--
Sync Impact Report
- Version change: 1.0.0 → 1.1.0
- Modified principles: none
- Added sections: Design Tooling (OpenDesign as default; Claude Design opt-in only)
- Removed sections: none
- Templates requiring updates: none (plan/spec/tasks templates remain compatible)
- Follow-up TODOs: none
-->

# specProject Constitution

## Core Principles

### I. Static-First
The app MUST be deliverable as static files (HTML, CSS, JavaScript, and assets) servable
from any static host or CDN. No server-side runtime, database, or backend API owned by
this project is permitted.

### II. Simplicity
Prefer plain HTML, CSS, and vanilla JavaScript. Frameworks, build tools, or third-party
dependencies MUST be justified by a concrete need in the feature spec. Start simple (YAGNI).

### III. Accessibility
Pages MUST use semantic HTML, provide alt text for meaningful images, be fully keyboard
navigable, and meet WCAG 2.1 AA color contrast.

### IV. Performance
Pages MUST be responsive (mobile and desktop) and load quickly: optimize images, avoid
render-blocking resources where practical, and keep total page weight small.

### V. Manual Verification
Every change MUST be checked in at least one current Chromium-based browser and Firefox,
at mobile and desktop widths, before it is considered done. HTML MUST be valid with no
console errors.

## Technical Constraints

- Output: static files only; site must work when opened from a static web server.
- Browser support: latest two versions of major evergreen browsers.
- No secrets, API keys, or credentials in source; all code is public to the client.
- External resources (fonts, scripts) loaded over HTTPS only.

## Design Tooling

- OpenDesign is the default tool for all UI/UX design work (mockups, layouts, components,
  design assets).
- Claude Design MUST NOT be used by default; it may be used only when explicitly requested
  for a specific task.

## Development Workflow

- Each feature starts with a spec, then a plan, then tasks.
- Keep commits small and descriptive.
- A change is complete only when it satisfies the principles above.

## Governance

This constitution supersedes other project practices. Amendments require updating this
file, bumping the version (MAJOR for removed/redefined principles, MINOR for additions,
PATCH for clarifications), and noting the change in the Sync Impact Report. All specs and
plans MUST be checked against these principles; any added complexity MUST be justified.

**Version**: 1.1.0 | **Ratified**: 2026-10-21 | **Last Amended**: 2026-10-21
