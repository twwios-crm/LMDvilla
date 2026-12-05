// Shown at once after "Search deals" while results load (no blank white screen)
export default function Loading() {
  return <div style={{ padding: 16, display: 'grid', gap: 12 }} aria-busy="true" aria-label="Loading">
    <div className="skeleton" style={{ height: 140, borderRadius: 16 }} />
    {[0, 1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 16 }} />)}
  </div>;
}
