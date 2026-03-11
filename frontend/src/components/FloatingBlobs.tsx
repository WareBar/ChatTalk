const FloatingBlobs = () => (
  <div className="fixed inset-0 overflow-hidden pointer-events-none z-[-1]">
    <div
      className="blob animate-blob w-[500px] h-[500px] -top-40 -right-40"
      style={{ background: 'var(--blob-1)' }}
    />
    <div
      className="blob animate-blob-reverse w-[400px] h-[400px] top-1/3 -left-32"
      style={{ background: 'var(--blob-2)' }}
    />
    <div
      className="blob animate-blob-slow w-[350px] h-[350px] bottom-20 right-1/4"
      style={{ background: 'var(--blob-3)' }}
    />
    <div
      className="blob animate-blob w-[300px] h-[300px] -bottom-20 -left-20"
      style={{ background: 'var(--blob-1)' }}
    />
  </div>
);

export default FloatingBlobs;