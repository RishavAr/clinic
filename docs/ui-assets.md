# UI assets and placeholders

## Animated / 3D hero

- The marketing homepage 3D scene lives in `components/scene/hero-scene.tsx`. It uses **primitive geometry only** (cylinders, rounded boxes, ring, Sparkles). No external `.glb` files are required.
- To replace with a custom model later: import `useGLTF` from `@react-three/drei`, load from `public/models/your-asset.glb`, and swap the `Wand` / `ScanPanel` groups. Keep the Canvas inside `HeroCanvasArea` (`dynamic(..., { ssr: false })`) to avoid SSR issues.
- If you add heavy textures or HDR environments, lazy-load them and keep `dpr` capped (see current `dpr={[1, 1.75]}`).

## Lottie / video loops

- The MVP does **not** ship Lottie files by default (keeps bundle lean). To add one:
  1. Place a small `.json` Lottie under `public/assets/lottie/`.
  2. Install `lottie-react` and render it only inside client components (e.g. a marketing section), ideally with `dynamic()` and a static import of the JSON.

## Brand images / logos

- Replace wordmark styling in `components/marketing/wordmark.tsx` or add `public/assets/logo.svg` and reference it from the nav/footer.
- Marketing backgrounds are CSS gradients; swap in `components/marketing/marketing-landing.tsx` or `app/globals.css` utilities if you need photography.

## Reduced motion

- Users with `prefers-reduced-motion: reduce` see the **HeroFallbackVisual** instead of the WebGL canvas, and Framer Motion is toned down via root `MotionConfig` in `components/app-providers.tsx`.
