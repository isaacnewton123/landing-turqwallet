# Turq Wallet — Design & Art Direction System

## Concept Card
- **Idea:** Disassemble a physical titanium cryptographic vault layer by layer in architectural poise, revealing how Turq seals post-quantum ML-DSA-65 keys and enforces AI-agent MCP policy on Stellar Protocol 30.
- **Metaphor:** Swiss horological and cryptographic cleanroom inspection bench. A precision-machined hardware monolith suspended over matte mineral obsidian, unbolting and separating along its vertical assembly axis while a macro camera examines each layer.
- **Signature:** Pinned 7-step experience (6 vault disassembly chapters + full-viewport Awwwards Finale Footer) powered by GSAP + ScrollTrigger. Scrolling, swiping, or using keyboard/rail navigation runs a direction-aware fade-out/swap/fade-in transition while the real `turq-quantum-vault.glb` model lifts its four Torx bolts, separates its six named strata, and zooms into calibrated macro viewpoints.
- **Emotion:** Calm, surgical, sovereign confidence in the first three seconds.
- **Motion verb:** Unseal and seat — weighted mechanical deceleration (`expo.out` / `power3.inOut`), zero bounce, and absolute stillness at rest (the 3D vault moves strictly during transitions and freezes once settled).
- **Screenshot:** Exploded vault macro showing the anodized titanium armor lid, sky-cyan sealing gasket, MCP Policy Firewall PCB, enclave Faraday cage, and ML-DSA-65 silicon die framed cleanly beside restrained editorial display type.

## Palette (Derived directly from `turq-quantum-vault.glb` PBR materials)
- `ground`: `#07090D` (mineral obsidian studio field)
- `surface`: `#0D1118` (elevated cleanroom slate)
- `ink`: `#EEF2F7` (laboratory porcelain, >15:1 contrast on ground)
- `muted`: `#94A3B8` (calibrated titanium grey, >7.1:1 contrast on ground)
- `line`: `rgba(238, 242, 247, 0.14)` (precision structural hairlines)
- `accent`: `#38BDF8` (exact sRGB match to the GLB's `Layer1B_SkyBlue_SealingGasket` and PCB accents, held strictly within 10% budget)

## Typography
- **Display:** `Bricolage Grotesque` (weights 500, 600, 700; tight tracking `-0.035em`; tight leading `0.94` to `1.02`)
- **Body & UI:** `Plus Jakarta Sans` (weights 400, 500, 600; 16px–18px body, leading `1.55`, max measure `48ch`)
- **Technical Index:** `JetBrains Mono` (weights 400, 500; strictly `tabular-nums` for `01 / 06` indices and protocol identifiers)

## Grid, Shape & Rhythm
- 12-column desktop frame with generous safe zones (`clamp(1.25rem, 3.5vw, 3.5rem)` outer margins).
- Desktop layout places the 3D vault centerpiece across the right/center stage while chapter typography anchors cleanly on the left editorial column (alternating subtle focal camera offsets per chapter so the subject and copy never collide).
- Mobile (`390px`) composes intentionally: upper 44% dedicated to the tuned-FOV 3D vault stage, lower 56% dedicated to calm chapter typography and touch-friendly step controls (`>= 44px` tap targets), zero horizontal overflow.
- Shape rule: crisp `2px` architectural chamfers (`--radius: 2px`) across buttons and controls; zero static pill badges.

## Reduced Motion & No-GL Design
- When `prefers-reduced-motion: reduce` is enabled, WebGL animation loops and smooth scroll-jacking deactivate cleanly. All six chapters render in a calm, fully visible editorial sequence alongside a curated static vault composition so zero text is hidden and nothing moves.
