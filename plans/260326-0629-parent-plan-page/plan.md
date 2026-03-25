# Parent-Friendly Plan Page - Implementation Plan

## Tech Stack
- Vite + React 19 + TypeScript
- Tailwind CSS v4
- Lucide React (icons)
- @google/genai (Gemini AI)
- GitHub Actions → GitHub Pages

## Phases

| # | Phase | Status |
|---|-------|--------|
| 1 | [Project Setup](./phase-01-project-setup.md) | Pending |
| 2 | [Core Components](./phase-02-core-components.md) | Pending |
| 3 | [AI Integration](./phase-03-ai-integration.md) | Pending |
| 4 | [GitHub Repo & Deployment](./phase-04-deployment.md) | Pending |

## Key Decisions
- API key via `VITE_GEMINI_API_KEY` env var, injected at build time via GitHub Actions secret
- Sample lesson plan data hardcoded for demo
- Single-page app, no routing needed
- EditableBlock + Button as local components (no UI library)

## Dependencies
- GitHub account: diepvic07
- Gemini API key (user provides as GitHub secret)
