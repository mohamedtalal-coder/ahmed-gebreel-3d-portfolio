# Ahmed Gebreel — 3D Voice-Over Studio Portfolio

An interactive **3D Voice-Over Studio Loft** portfolio for **Ahmed Gebreel (أحمد جبريل)** built with **React, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber (R3F), Drei, GSAP, and Zustand**.

## Highlights

- **4-Zone Interactive 3D Studio Loft:**
  - **Glass-Walled Isolation Vocal Booth** with elevated acoustic stage, skylight, gold-capsule condenser microphone, curved reflection shield, script stand, and reactive **ON AIR** broadcast sign
  - **Mixing & Mastering Control Room** with live animated multi-track DAW waveform display, 8-channel mixing faders, studio reference monitors, and interactive brass desk lamp
  - **Client Listening Lounge & Awards Wall** with framed 5-star Khamsat/Soundeals reviews plaque and twin Gold Vinyl Record awards
  - **Outdoor Skyline Terrace** with open French glass doors, overhead pergola bistro string lights, and a Day/Night city skyline
- **Living Day ↔ Night Mode:** Toggle via the navbar or by clicking the 3D terrace doors—smoothly animates the Sun ↔ Moon celestial arc, drifting clouds, 3D starfield, illuminated city skyline, warm terrace string lights, and interior studio lighting.
- **Scroll-Driven 6-Stop 3D Camera Tour:** Smooth GSAP glides across every studio zone via mouse wheel, side Tour Rail, clickable 3D hotspots, or mobile Prev/Next touch controls.
- **Bilingual EN / AR (Full RTL):** Instant English (`LTR`) and Arabic (`RTL`) switching with real YouTube voiceover embeds, zoomable verified Khamsat & Soundeals review screenshots, and direct WhatsApp session booking.
- **Mobile & GPU Optimized:** Baked static `<ContactShadows frames={1} />`, GPU-generated `<Environment>` HDRI softboxes, adaptive mobile DPR/shadows, portrait camera FOV framing, and a graceful WebGL fallback.

## Tech Stack

- **3D Engine:** Three.js · `@react-three/fiber` · `@react-three/drei` · GSAP
- **Frontend:** React 19 · TypeScript · Vite · Tailwind CSS v4 · Zustand · Lucide Icons

## Run Locally

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
