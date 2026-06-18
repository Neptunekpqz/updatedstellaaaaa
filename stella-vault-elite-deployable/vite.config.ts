// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Auto-detect deployment target so the same repo can be imported into
// Vercel, Netlify, or kept on Cloudflare/Lovable without manual edits.
// Inside a Lovable build the wrapper forces Cloudflare and ignores `preset`.
function resolveNitroPreset(): string | undefined {
  const explicit = process.env.NITRO_PRESET;
  if (explicit) return explicit;
  if (process.env.VERCEL) return "vercel";
  if (process.env.NETLIFY) return "netlify";
  return undefined; // let the wrapper decide (Cloudflare on Lovable)
}

const preset = resolveNitroPreset();

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  ...(preset ? { nitro: { preset } } : {}),
});
