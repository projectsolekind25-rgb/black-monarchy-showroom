/** Slow smoky glow that sits behind the frosted-glass page. GPU-only: transform + opacity. */
export function AmbientBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="smoke smoke-1" />
      <div className="smoke smoke-2" />
      <div className="smoke smoke-3" />
      <div className="smoke smoke-4" />
      <div className="absolute inset-0 bg-background/30" />
    </div>
  );
}
