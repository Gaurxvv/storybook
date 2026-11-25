# Vitraga Storybook

A minimal, light-theme **Storybook** and component library for **Vitraga**, built for fast isolated UI development, automatic documentation, and scalable component growth.

---

## Tech Stack

- **UI:** React 19 + TypeScript (strict mode)
- **Bundler & Workshop:** Vite + Storybook 10 (`@storybook/react-vite`)
- **Styling & Variants:** Tailwind CSS v4 + CSS custom properties + `class-variance-authority` (`cva`) + `clsx` + `tailwind-merge`
- **Testing & Quality:** Vitest + Playwright (`@storybook/addon-vitest`), `@storybook/addon-a11y`, `@storybook/addon-docs`, and `oxlint`

---

## Prerequisites

- **Node.js** `20.16+` or `22.19+` / `24+` (Storybook 10 is ESM-only)
- **npm** `10+`

---

## Getting Started

```bash
# Install dependencies
npm install

# Start Storybook locally on http://localhost:6006
npm run storybook
```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run storybook` | Starts the Storybook dev server at `http://localhost:6006` |
| `npm run build-storybook` | Builds the static Storybook site into `storybook-static/` |
| `npm run test:storybook` | Runs all story renders & interaction tests in headless Chromium via Vitest + Playwright |
| `npm run new:component <Name> [category]` | Scaffolds a new component, its story, barrel export, and `src/index.ts` entry |
| `npm run build` | Type-checks (`tsc -b`) and builds the Vite bundle |
| `npm run lint` | Runs `oxlint` across the repository |

---

## Folder Architecture

```text
├── .storybook/
│   ├── main.ts                 # Story discovery globs, addons, and Vite framework config
│   ├── preview.tsx             # Global CSS, light canvas, and sidebar storySort order
│   └── manager.ts              # Light-theme Vitraga UI branding for Storybook
├── scripts/
│   └── new-component.mjs       # CLI component generator
└── src/
    ├── tokens/
    │   ├── primitives.css      # Base palette, font stacks, and radii
    │   └── semantic.css        # Light-theme semantic CSS variables
    ├── styles/
    │   └── globals.css         # Tailwind CSS v4 entry + base styles
    ├── utils/
    │   └── cn.ts               # clsx + tailwind-merge helper
    ├── docs/                   # MDX documentation pages (Welcome, Design Tokens, Contributing)
    ├── components/
    │   ├── brand/              # Shared brand SVG geometry (Logo.tsx)
    │   ├── primitives/         # Core UI building blocks (Button/)
    │   └── patterns/           # Composite visuals & sections (VitragaMagneticLogo/)
    └── index.ts                # Public barrel exporting all components and utilities
```

---

## Adding a New Component

Use the built-in generator to scaffold a co-located component folder in one command:

```bash
npm run new:component Card layout
```

Supported categories: `primitives`, `forms`, `feedback`, `layout`, `patterns`.

The generator automatically:
1. Creates `src/components/<category>/<Name>/<Name>.tsx`
2. Creates `src/components/<category>/<Name>/<Name>.stories.tsx` with `tags: ['autodocs']`
3. Creates `src/components/<category>/<Name>/index.ts`
4. Appends the export to `src/index.ts`

Storybook automatically discovers any `*.stories.tsx` file under `src/`, so your new component appears in the sidebar immediately.

---

## Current Components

- **Primitives → `Button`** — Variant-driven button (`primary`, `secondary`, `outline`, `ghost`, `danger`) with `sm` / `md` / `lg` sizes and a click interaction test.
- **Patterns → `VitragaMagneticLogo`** — Interactive 3D-perspective magnetic particle Vitraga logo (hover cosine deflection, click radial pulse, scroll-based limb demagnetization, and reduced-motion support).
- **Brand → `VitragaIcon` / `VitragaLogo`** — Authentic Vitraga SVG mark and wordmark.
