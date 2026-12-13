# Handoff Brief for OpenCode & Claude Code — SD 3D Showcase Suite

**Workspace:** `/data/user/0/ai.antigem/files/home/projects/sd-3d-showcase-suite`  
**Mandatory Core Rule (ALWAYS Enforce First):** `/data/user/0/ai.antigem/files/home/.gemini/config/WEBSITE_APP_PROTOCOL_V3.md` (`DEMO MODE` classification, CC BY 4.0 attribution for `CarConcept.glb` & `MaterialsVariantsShoe.glb`, no invented credibility metrics, no `*_confirm` on Contra without explicit user approval).  
**Owner Branding Required Across All Sites:** `by SD` (`SD WEB CREATION`).

---

## Recommended Models Selected
- **OpenCode (`heavy` coding, Chromium QA & multimodal PNG inspection):**
  - Primary Visual + Code Model: `nvidia/nvidia/nemotron-3.5-super-vl-120b-a12b` (vision-capable for inspecting PNG screenshots!)
  - Heavy Architecture / 3D Coding Model: `nvidia/nvidia/nemotron-3-ultra-550b-a55b` (already set as default in `~/.config/opencode/opencode.json`)
  - Fast Fallback Model: `google/gemini-3-flash-preview`
- **Claude Code (`sonnet` via FreeLLMAPI):**
  - Start FreeLLMAPI transiently (`node ~/freellmapi/server/dist/index.js &`) when running `claude -p`.

---

## Already Completed & Verified (`pnpm build` exited `0`)
1. **Tooling & MCPs Configured:**
   - Design Brain (`ui-ux-pro-max-skill`) installed in `.agents/skills/` (7 skills).
   - `shadcn` + `@react-bits` registry configured (`components.json`); installed `BlurText.tsx`, `SplitText.tsx`, `SpotlightCard.tsx`, `TiltedCard.tsx`, `CurvedLoop.tsx`, `Aurora.tsx`, `Stepper.tsx`. Fixed `SplitText` / `BlurText` so hero `<h1>` headlines stay visible immediately on first paint (`opacity: 0.92` -> `1.0`, removed blocking `visibility: hidden`) and fixed `CurvedLoop` container height.
   - `threejs-resources` (`https://threejsresources.com/api/mcp`) and `shadcn` MCP configured across Antigravity (`~/.gemini/config/mcp_config.json`), Claude Code, and OpenCode. (`blender` / `uvx` are NOT installed on this Termux device.)
2. **Code Upgrades Completed & Built (`dist/` ready):**
   - `ASSET_REGISTER.md` & `src/shared/DemoComplianceBar.tsx` updated with `by SD` and CC BY 4.0 credits (`Darmstadt Graphics Group GmbH`, `Shopify`).
   - `src/shared/safeRenderer.ts` & `src/shared/fallbackScenes.ts` upgraded: runtime `webglcontextlost` listener automatically strips crashed WebGL canvases and mounts studio 2D fallbacks (`car-concept.jpg`, `shoe-variants.png`, obsidian wave canvas, sunlit pavilion), eliminating blank-white canvas screens.
   - `src/shared/gltfVariants.ts`: clean shared `KHR_materials_variants` + bounding-box normalizer.
   - **Hub (`ShowcaseHubApp.tsx`) + Site #1 (`LuminaGridApp.tsx`)**: React Bits components + `by SD` branding.
   - **Site #2 (`Vanguard R9 by SD`):** Upgraded with real `CarConcept.glb` (`public/models/CarConcept.glb`), `RoomEnvironment` IBL, concentric wheel pivots, `KHR_materials_variants` (`Carmine Candy`, `Pearly Swirly`, `Torched Graphite`), chassis X-Ray cutaway, and 360° pointer drag.
   - **Site #3 (`Solstice Atelier by SD`):** Upgraded with `RoomEnvironment`, animated GLSL ocean shader (`uTime`, `uSunDir`, Fresnel), travertine steps/fascia/mullions, mobile collapsible Heliodon button, and crisp typography.
   - **Site #4 (`Aegis Vault by SD`):** Upgraded with `RoomEnvironment`, GLSL vertex-displaced obsidian silk wave canopy shader, refractive crystal monolith (`MeshPhysicalMaterial` transmission + inner core), React Bits `Aurora` + `BlurText` + `SpotlightCard`, removed meta-compliance filler cards, and mobile top/bottom split.
   - **Site #5 (`Kinetix Stride X1 by SD`):** Upgraded with real `MaterialsVariantsShoe.glb` (`public/models/MaterialsVariantsShoe.glb`), `RoomEnvironment`, real `KHR_materials_variants` (`midnight`, `beach`, `street`), 360° pointer drag, `SplitText`/`CurvedLoop`/`SpotlightCard`, and zero mobile text overlap.
3. **Partial QA Completed:**
   - Desktop & Mobile WebGL screenshots rendered cleanly into `/data/user/0/ai.antigem/files/home/.gemini/antigravity-cli/brain/2f7eac9c-9307-4b81-ada5-be1501e5829a/scratch/qa2/` for `hub`, `lumina-grid`, and `vanguard-motors` using `--enable-unsafe-swiftshader`.

---

## Remaining Tasks Handed Off to OpenCode + Claude Code

### Step A — Finish Visual QA for Sites #3, #4, #5 (Desktop `1280x800` + Mobile `390x844`)
1. Run `pnpm preview --host 127.0.0.1 --port 4173` temporarily and capture screenshots with `/data/user/0/ai.antigem/files/usr/bin/chromium-browser` using `--headless=new --no-sandbox --disable-dev-shm-usage --disable-gpu-sandbox --use-gl=angle --use-angle=swiftshader-webgl --enable-webgl --enable-unsafe-swiftshader --ignore-gpu-blocklist --virtual-time-budget=6500` for:
   - `solstice-atelier/` (`1280x800` + `390x844`)
   - `aegis-vault/` (`1280x800` + `390x844`)
   - `kinetix-footwear/` (`1280x800` + `390x844`)
2. Inspect ALL 6 screenshots visually using OpenCode vision model (`nvidia/nvidia/nemotron-3.5-super-vl-120b-a12b`) and also double-check `qa2/lumina-grid-desktop.png` & `qa2/lumina-grid-mobile.png`.
3. Fix any UI/contrast/overlap bug caught in pixels and re-run `pnpm build` (`tsc --noEmit && vite build`).
4. Copy verified `1280x800` renders into `public/covers/{hub,lumina-grid,vanguard-motors,solstice-atelier,aegis-vault,kinetix-footwear}.png` and rebuild `dist/` so GitHub Pages serves fresh covers!

### Step B — Push & Deploy Live to GitHub Pages (`sdbusiness0877-maker/sd-3d-showcase-suite`)
1. Stage all updated files (including `public/models/*.glb`, `public/refs/*`, `public/covers/*`, `ASSET_REGISTER.md`, `HANDOFF_OPENCODE_CLAUDE.md`, `src/*`, `*.html`, `components.json`, `.npmrc`), commit cleanly to `main`, and push `origin main`.
2. Deploy `dist/` to `origin gh-pages` (`git worktree` / `gh-pages` branch force-push from `dist/` contents, keeping `.nojekyll`).
3. Verify live HTTP `200` on:
   - `https://sdbusiness0877-maker.github.io/sd-3d-showcase-suite/`
   - `https://sdbusiness0877-maker.github.io/sd-3d-showcase-suite/lumina-grid/`
   - `https://sdbusiness0877-maker.github.io/sd-3d-showcase-suite/vanguard-motors/`
   - `https://sdbusiness0877-maker.github.io/sd-3d-showcase-suite/solstice-atelier/`
   - `https://sdbusiness0877-maker.github.io/sd-3d-showcase-suite/aegis-vault/`
   - `https://sdbusiness0877-maker.github.io/sd-3d-showcase-suite/kinetix-footwear/`
   - `https://sdbusiness0877-maker.github.io/sd-3d-showcase-suite/covers/vanguard-motors.png`

### Step C — Prepare Contra Showcase Drafts (DO NOT Publish Without User Approval)
1. Using Contra MCP (`create_portfolio_project_prepare` with `draft: true`), prepare draft showcase entries pointing `coverImageUrl` to the verified live `public/covers/*.png` URLs and `externalLinkUrl` to the live GitHub Pages URLs (`Concept Showcase · by SD` clearly noted, CC BY 4.0 attribution noted, zero invented metrics).
2. Present all prepared draft summaries verbatim from `preview.summary` to Soumyadip and wait for explicit approval before calling any `*_confirm` tool.
