type Probe = Window & { webglWorks?: boolean };
type Device = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

/**
 * Whether this device should get the pinned 3D homepage: motion allowed, a tall enough window, some headroom and working WebGL2.
 * Its source is also inlined into the page to pick the layout before first paint, so it must not use anything from outside itself.
 */
export function supportsLive() {
  const { hardwareConcurrency, deviceMemory = 8, connection } = navigator as Device;
  if (!matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 540px)").matches) return false;
  if (hardwareConcurrency <= 2 || deviceMemory <= 2 || connection?.saveData) return false;
  const probe = window as Probe;
  if (probe.webglWorks === undefined) {
    const context = document.createElement("canvas").getContext("webgl2");
    probe.webglWorks = !!context;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return probe.webglWorks;
}
