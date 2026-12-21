# Phase 1: Foundation, Bilingual i18n, Arctic Ceramic UI & 3D Collectible Cards — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the tested Phase 1 foundation of Hockey Manager — pure TypeScript player/attribute/rarity engine (24 granular FM attributes → 6 card metrics & role-weighted OVR), type-safe `CZ + EN` i18n, Arctic Ceramic & Frosted Glass light theme, and interactive 3D collectible `PlayerCard` supporting live switching between **Biometric Radar** and **Minimalist Jersey**.

**Architecture:** Strictly separate pure TypeScript game logic (`src/engine/` with 0% React/DOM imports) from bilingual localization (`src/i18n/`), Zustand preferences state (`src/store/`), and React + Tailwind v4 UI (`src/ui/`). All engine calculations, i18n parity, and 3D card interactions are verified with Vitest + React Testing Library via TDD.

**Tech Stack:** Vite 6, React 19, TypeScript 5 (strict), Tailwind CSS v4 (`@tailwindcss/vite`), Zustand, Dexie.js, Lucide React, `@dnd-kit/core`, Vitest, Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-20-hockey-manager-design.md`

## Global Constraints
- `src/engine/` must contain 100% pure TypeScript with zero React, Zustand, or DOM dependencies.
- 100% IP-compliant original club names, colors, and players across 16 hockey nations (`CAN, USA, SWE, FIN, CZE, SVK, SUI, GER, LAT, DEN, AUT, NOR, FRA, KAZ, SLO, GBR`).
- Light-first **Arctic Ceramic & Frosted Glass** aesthetic (`#F4F6F9` canvas, `#FFFFFF` panels, `Space Grotesk` + `Plus Jakarta Sans` + `JetBrains Mono` with `tabular-nums`).
- Zero emojis, zero Unicode stars (`★`), zero cartoon faces, zero `//` cyber-slashes.
- Both card centerpiece styles (`radar` and `jersey`) must remain permanently switchable in live UI.

## Review Focus
1. Out-of-bounds, fractional, or `NaN` attribute inputs (`-5`, `120`, `82.6`) must clamp safely to integer `1..99`.
2. Role-weighted OVR fairness: a Defensive Defenseman (`DFD`) with elite defense/strength (`88+`) and weak shooting (`52`) must score `>= 83 OVR` and significantly higher as `DFD` than as `OFD`; non-center skaters (`LW, RW, LD, RD`) must not have their `passing` summary penalized by low `faceoffs`.
3. Goalie (`G`) vs. Skater (`LW..RD`) cards must output position-appropriate 6-axis summaries and localized abbreviations (`REF/POZ/KRO/POH/ROZ/KLID` vs `BRU/STŘ/PŘI/OBR/FYZ/IQ`).
4. Clicking interactive controls on the flipped card back (attribute category tabs, training focus `<select>`) must update state without bubbling up and accidentally flipping the card closed.
5. Long surnames with diacritics on `CardJerseyArt` (e.g. `MCDAIRMID`, `LINDQVIST`, `NIEDERMAYER`) must scale cleanly inside the jersey shoulders without overflowing seams.

---

### Task 1: Project Scaffold & Tooling
- [x] Configure `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`, and `src/test/setup.ts`.
- [x] Install dependencies with `npm install` and verify test runner startup.

### Task 2: Pure TypeScript Player Types, 24 Attributes & Role-Weighted Calculator (TDD)
- [x] Write failing unit tests in `src/engine/attributes/__tests__/calculator.test.ts`.
- [x] Implement `src/engine/types/player.ts`, `src/engine/attributes/calculator.ts`, and `src/engine/index.ts`.
- [x] Verify all calculator tests pass (`npx vitest run`).

### Task 3: Type-Safe Bilingual `i18n (cs + en)` & Persisted Preferences Store (TDD)
- [x] Write failing tests in `src/i18n/__tests__/i18n.test.ts`.
- [x] Implement `src/i18n/types.ts`, `src/i18n/cs.ts`, `src/i18n/en.ts`, `src/i18n/index.ts`, and `src/store/usePreferencesStore.ts`.
- [x] Verify i18n parity and preference store tests pass.

### Task 4: Arctic Ceramic Theme, 3D `PlayerCard` (Radar + Jersey) & Interactive Phase 1 Workbench (TDD)
- [x] Write failing component tests in `src/ui/cards/__tests__/PlayerCard.test.tsx`.
- [x] Implement `tokens.css`, `FlagBadge.tsx`, `PotentialCapsules.tsx`, `CardRadarArt.tsx`, `CardJerseyArt.tsx`, `PlayerCard.tsx`, sample data (`clubsPreview.ts`, `phase1SamplePlayers.ts`), and `App.tsx`.
- [x] Verify all unit and component tests pass (`npm test`).

### Task 5: Build & Live Browser Verification
- [x] Run `npm test` and `npm run build` (0 errors).
- [x] Launch Vite dev server on `http://127.0.0.1:4173` and visually verify Radar mode, Jersey mode, 3D card flip, 24-attribute back view, and `CZ / EN` switching in the browser.
