import BackButton from './BackButton.jsx';
import MughalRosette from './MughalRosette.jsx';

export default function LetterPage({ tile, onBack }) {
  const special = Boolean(tile.special);
  const paragraphs = String(tile.letter || '').split(/\n\s*\n/).filter(Boolean);
  const title = special
    ? (tile.title || tile.password || 'For your day')
    : tile.virtue.charAt(0).toUpperCase() + tile.virtue.slice(1);

  return (
    <main className={`reading-screen${special ? ' reading-screen--special' : ''}`}>
      <div className="reading-parallax reading-parallax--one" aria-hidden="true" />
      <div className="reading-parallax reading-parallax--two" aria-hidden="true" />
      <BackButton onClick={onBack} special={special} />
      {special && (
        <div className="mughal-architecture" aria-hidden="true">
          <span className="mughal-arch-outline" />
          <span className="mughal-jaali mughal-jaali--left" />
          <span className="mughal-jaali mughal-jaali--right" />
          <MughalRosette className="mughal-rosette mughal-rosette--top" />
          <MughalRosette className="mughal-rosette mughal-rosette--bottom" />
        </div>
      )}

      <article className={`letter-sheet${special ? ' letter-sheet--special' : ''}`}>
        <div className="letter-sheet__ornament letter-sheet__ornament--top" aria-hidden="true">❧ ❀ ❧</div>
        <p className="letter-eyebrow">{special ? 'A keepsake for your birthday' : 'A little note for you'}</p>
        <h1>{title}</h1>
        <div className="letter-rule" aria-hidden="true"><span>✿</span></div>
        <div className="letter-copy">
          {paragraphs.map((paragraph, index) => (
            <p key={`${tile.id}-${index}`}>{paragraph}</p>
          ))}
        </div>
        <div className="letter-sheet__ornament letter-sheet__ornament--bottom" aria-hidden="true">❧ ❀ ❧</div>
      </article>
    </main>
  );
}
