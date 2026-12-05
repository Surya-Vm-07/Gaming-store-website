import { useSyncExternalStore } from "react";

/** "pending" on the server and first client render; then whether WebGL runs on a real GPU. */
export type WebGLTier = "pending" | "hardware" | "software" | "none";

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;

let cached: Exclude<WebGLTier, "pending"> | null = null;

function detect(): Exclude<WebGLTier, "pending"> {
  const canvas = document.createElement("canvas");
  const strict = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ?? canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
  if (!strict) {
    const any = document.createElement("canvas").getContext("webgl2") ?? document.createElement("canvas").getContext("webgl");
    any?.getExtension("WEBGL_lose_context")?.loseContext();
    return any ? "software" : "none";
  }
  const info = strict.getExtension("WEBGL_debug_renderer_info");
  const renderer = info ? String(strict.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  strict.getExtension("WEBGL_lose_context")?.loseContext();
  return SOFTWARE_RENDERER.test(renderer) ? "software" : "hardware";
}

const subscribe = () => () => {};

/** Live 3D only mounts on "hardware": a CPU-rasterised scene would pin the main thread on
 *  GPU-less machines, so those get the static poster instead. */
export function useWebGLTier(): WebGLTier {
  return useSyncExternalStore(
    subscribe,
    () => (cached ??= detect()),
    () => "pending",
  );
}
