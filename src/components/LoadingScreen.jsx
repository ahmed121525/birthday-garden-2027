export default function LoadingScreen({ tile }) {
  const special = Boolean(tile.special);
  return (
    <main className={`loading-screen${special ? ' loading-screen--special' : ''}`}>
      <div className="loading-halo" aria-hidden="true" />
      <div className="loading-flower" aria-hidden="true">✿</div>
      <div className="loading-lines">
        {tile.loadingLines.map((line, index) => <p key={`${tile.id}-line-${index}`}>{line}</p>)}
      </div>
      <div className="loading-thread" aria-hidden="true"><span /></div>
    </main>
  );
}
