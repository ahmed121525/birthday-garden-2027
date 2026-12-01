import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import BackButton from './components/BackButton.jsx';
import MughalRosette from './components/MughalRosette.jsx';
import LetterPage from './components/LetterPage.jsx';
import LoadingScreen from './components/LoadingScreen.jsx';
import { ordinaryTiles } from './data/ordinaryTiles.js';
import { specialTile } from './data/specialTile.js';
import { getCurrentTileIndex, getKolkataClock, getTileAvailability, isSpecialTileVisible } from './lib/clock.js';
import { desktopLayout, loopPath, mobileLayout } from './lib/layout.js';
import { readUnlockedTiles, rememberUnlockedTile } from './lib/storage.js';

const GARDEN_TILE_IDS = [...ordinaryTiles.map((tile) => tile.id), specialTile.id];

function DevToolsBar({ unlockedCount, totalCount, onUnlockAll, onLockAll }) {
  // This toolbar exists only in Vite development builds. Keep its PIN in the
  // ignored local .env.local file; never configure it in the production host.
  const configuredPin = import.meta.env.VITE_DEVTOOLS_PIN || '';
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [hasError, setHasError] = useState(false);

  const unlockTools = (event) => {
    event.preventDefault();
    if (!configuredPin) return;
    if (pin === configuredPin) {
      setIsUnlocked(true);
      setPin('');
      setHasError(false);
    } else {
      setHasError(true);
    }
  };

  const lockTools = () => {
    setIsUnlocked(false);
    setPin('');
    setHasError(false);
  };

  return (
    <aside className="dev-tools-bar" aria-label="Development tile controls">
      <span className="dev-tools-bar__label">DEV</span>
      {!isUnlocked ? (
        <form className="dev-tools-bar__lock-form" onSubmit={unlockTools}>
          <label className="visually-hidden" htmlFor="dev-tools-pin">Developer tools PIN</label>
          <input
            id="dev-tools-pin"
            type="password"
            value={pin}
            onChange={(event) => { setPin(event.target.value); setHasError(false); }}
            placeholder="DEV PIN"
            autoComplete="off"
            disabled={!configuredPin}
          />
          <button type="submit" disabled={!configuredPin || !pin}>Unlock tools</button>
          <span className="dev-tools-bar__status" role="status" aria-live="polite">
            {!configuredPin ? 'Set VITE_DEVTOOLS_PIN in .env.local' : hasError ? 'Incorrect PIN' : 'Locked'}
          </span>
        </form>
      ) : (
        <>
          <span className="dev-tools-bar__count">{unlockedCount}/{totalCount} unlocked</span>
          <button type="button" onClick={onUnlockAll}>Unlock all tiles</button>
          <button type="button" onClick={onLockAll}>Lock all tiles</button>
          <button type="button" onClick={lockTools}>Lock DEV tools</button>
        </>
      )}
    </aside>
  );
}

function useGardenClock() {
  const [clock, setClock] = useState(() => getKolkataClock());
  useEffect(() => {
    const refresh = () => setClock(getKolkataClock());
    const timer = window.setInterval(refresh, 30_000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return clock;
}

function ConnectorMap({ layout, activeSegment, specialVisible, tiles }) {
  const { width, height, points, special } = layout;
  return (
    <svg className="connector-map" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <marker id="garden-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" />
        </marker>
      </defs>
      {!specialVisible && (
        <g className="ordinary-connectors">
          {tiles.slice(0, -1).map((tile, index) => (
            <path
              key={`route-${tile.id}`}
              d={loopPath(points[index], points[index + 1], index, width < 1001 ? 74 : 68)}
              className={`connector-path${index === activeSegment ? ' connector-path--breathing' : ''}`}
              markerEnd="url(#garden-arrow)"
            />
          ))}
        </g>
      )}
      {specialVisible && (
        <g className="special-connectors">
          {tiles.map((tile, index) => (
            <path
              key={`final-${tile.id}`}
              d={loopPath(points[index], special, index + 2, width === 1000 && height > 1500 ? 105 : 120)}
              pathLength="1"
              className="special-connector-path"
              style={{ '--line-color': tile.color, '--line-delay': `${index * 55}ms` }}
              markerEnd="url(#garden-arrow)"
            />
          ))}
        </g>
      )}
    </svg>
  );
}

function Garden({
  clock,
  tiles,
  activeIndex,
  unlockedIds,
  previewAll,
  specialVisible,
  launching,
  onOpenTile,
}) {
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 820px)').matches);
  const [wash, setWash] = useState(null);
  const layout = isMobile ? mobileLayout : desktopLayout;

  useEffect(() => {
    const media = window.matchMedia('(max-width: 820px)');
    const update = () => setIsMobile(media.matches);
    media.addEventListener?.('change', update);
    window.addEventListener('resize', update);
    return () => {
      media.removeEventListener?.('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const setTileWash = (event, tile, index) => {
    const isUnlocked = unlockedIds.includes(tile.id);
    const canOpen = previewAll || isUnlocked || (index === activeIndex && getTileAvailability(tile, clock));
    if (!canOpen) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setWash({
      color: tile.color,
      x: `${rect.left + rect.width / 2}px`,
      y: `${rect.top + rect.height / 2}px`,
      active: true,
    });
  };

  return (
    <main className="garden-screen">
      <div
        className={`colour-wash${wash?.active ? ' colour-wash--active' : ''}`}
        style={wash ? {
          '--wash-x': wash.x,
          '--wash-y': wash.y,
          '--wash-color': wash.color,
        } : undefined}
        aria-hidden="true"
      />
      <div className={`garden-stage${isMobile ? ' garden-stage--mobile' : ''}`}>
        <div className="garden-architecture" aria-hidden="true">
          <span className="garden-arch garden-arch--left" />
          <span className="garden-arch garden-arch--right" />
          <span className="garden-lattice garden-lattice--upper" />
          <span className="garden-lattice garden-lattice--lower" />
          <MughalRosette className="garden-rosette" />
        </div>
        <ConnectorMap
          layout={layout}
          activeSegment={activeIndex > 0 ? activeIndex - 1 : -1}
          specialVisible={specialVisible}
          tiles={tiles}
        />

        {tiles.map((tile, index) => {
          const point = layout.points[index];
          const unlocked = unlockedIds.includes(tile.id);
          const isToday = index === activeIndex;
          // Only today's tile is newly available. Earlier tiles stay available
          // only when the visitor actually unlocked them on their day.
          const available = previewAll || unlocked || (isToday && getTileAvailability(tile, clock));
          return (
            <button
              className={[
                'garden-tile',
                available ? 'garden-tile--available' : 'garden-tile--locked',
                unlocked ? 'garden-tile--unlocked' : '',
                isToday ? 'garden-tile--today' : '',
              ].filter(Boolean).join(' ')}
              key={tile.id}
              data-tile-id={tile.id}
              type="button"
              disabled={!available || launching}
              onClick={() => onOpenTile(tile)}
              onPointerEnter={(event) => setTileWash(event, tile, index)}
              onPointerLeave={() => setWash((current) => current ? { ...current, active: false } : null)}
              style={{
                left: `${(point.x / layout.width) * 100}%`,
                top: `${(point.y / layout.height) * 100}%`,
                '--tile-color': tile.color,
                '--tile-flower': tile.flowerColor,
                '--tile-delay': `${index * 28}ms`,
                '--tile-tilt': `${index % 2 === 0 ? -1.35 : 1.35}deg`,
              }}
              aria-label={`${tile.label}${available ? '' : ', locked'}`}
            >
              <span className="tile-flower" aria-hidden="true">{tile.flower}</span>
              <span className="tile-label">{tile.label}</span>
              <span className="tile-corner" aria-hidden="true">✧</span>
              {!available && <span className="tile-lock-veil" aria-hidden="true" />}
            </button>
          );
        })}

        {specialVisible && (
          <button
            className={`special-tile${unlockedIds.includes(specialTile.id) ? ' special-tile--unlocked' : ''}`}
            type="button"
            disabled={launching}
            onClick={() => onOpenTile({ ...specialTile, special: true })}
            onPointerEnter={(event) => { const rect = event.currentTarget.getBoundingClientRect(); setWash({ color: specialTile.color, x: `${rect.left + rect.width / 2}px`, y: `${rect.top + rect.height / 2}px`, active: true }); }}
            onPointerLeave={() => setWash((current) => current ? { ...current, active: false } : null)}
            style={{ left: `${(layout.special.x / layout.width) * 100}%`, top: `${(layout.special.y / layout.height) * 100}%` }}
            aria-label="Open the special birthday tile"
          >
            <span className="special-tile__halo" aria-hidden="true" />
            <span className="special-tile__inner">
              <span className="special-tile__top" aria-hidden="true">❧ ✦ ❧</span>
              <span className="special-tile__flower" aria-hidden="true">✿</span>
              <span className="special-tile__caption">For your day</span>
              <span className="special-tile__bottom" aria-hidden="true">✧ ❀ ✧</span>
            </span>
          </button>
        )}
      </div>
    </main>
  );
}

function LoginScreen({ tile, attemptCount, error, value, onValueChange, onSubmit, onBack, lockedOut, lockoutPending, waveStage }) {
  const special = Boolean(tile.special);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, [tile.id]);

  const retryMessage = useMemo(() => {
    const messages = tile.incorrectMessages || [];
    const selected = messages.length ? messages[(Math.max(1, attemptCount) - 1) % messages.length] : '';
    if (selected?.trim()) return selected;
    if (special) return 'A little more patience, and perhaps another thought.';
    return 'A little flower never minds one more try.';
  }, [tile.incorrectMessages, attemptCount, special]);

  if (lockedOut) {
    return (
      <main className="lockout-screen" role="alert" aria-live="assertive">
        <div className="lockout-frame">
          <span aria-hidden="true">✿</span>
          <h1>GO ASK HIM THE PASSWORD AGAIN AND COME BACK</h1>
          <span aria-hidden="true">✿</span>
        </div>
      </main>
    );
  }

  return (
    <main
      className={`login-screen${special ? ' login-screen--special' : ''}`}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const px = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        const py = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        event.currentTarget.style.setProperty('--parallax-x', `${px.toFixed(3)}`);
        event.currentTarget.style.setProperty('--parallax-y', `${py.toFixed(3)}`);
      }}
    >
      {special && <div className="grayscale-wave" style={{ '--wave-size': `${Math.min(145, waveStage * 29)}vmax` }} aria-hidden="true" />}
      <div className="login-ornament login-ornament--left" aria-hidden="true">❧</div>
      <div className="login-ornament login-ornament--right" aria-hidden="true">❧</div>
      {!lockoutPending && <BackButton onClick={onBack} special={special} />}
      <section className="login-panel">
        <div className="login-panel__flower" aria-hidden="true">{tile.flower || '✿'}</div>
        {special && <p className="login-kicker">A little keepsake, sealed for you</p>}
        <h1>What is your virtue of the day?</h1>
        <form onSubmit={onSubmit} className="virtue-form">
          {error && <p className="incorrect-message">incorrect password :(</p>}
          <label className="visually-hidden" htmlFor="virtue-password">Your virtue</label>
          <input
            ref={inputRef}
            id="virtue-password"
            type="password"
            value={value}
            onChange={(event) => onValueChange(event.target.value)}
            autoComplete="off"
            disabled={lockoutPending}
            placeholder="Enter your answer"
            aria-describedby={error ? 'retry-note' : undefined}
          />
          {error && (
            <p className="retry-note" id="retry-note" aria-live="polite">
              <span>Attempt {attemptCount}</span>
              <span>{retryMessage}</span>
            </p>
          )}
          <button className="unlock-button" type="submit" disabled={lockoutPending}>
            <span>Open your letter</span>
            <span aria-hidden="true">↗</span>
          </button>
        </form>
        <div className="login-panel__rule" aria-hidden="true"><span>✧</span></div>
      </section>
    </main>
  );
}

function App() {
  const clock = useGardenClock();
  const previewAll = new URLSearchParams(window.location.search).get('preview')?.trim().toLowerCase() === 'all';
  const actualIndex = getCurrentTileIndex(clock);
  const activeIndex = previewAll ? ordinaryTiles.length - 1 : actualIndex;
  const specialVisible = previewAll || isSpecialTileVisible(clock);

  const [unlockedIds, setUnlockedIds] = useState(() => readUnlockedTiles(GARDEN_TILE_IDS));
  const [selectedTile, setSelectedTile] = useState(null);
  const [view, setView] = useState('garden');
  const [password, setPassword] = useState('');
  const [attempts, setAttempts] = useState({});
  const [hasError, setHasError] = useState(false);
  const [waveStage, setWaveStage] = useState(0);
  const [lockedOut, setLockedOut] = useState(false);
  const [lockoutPending, setLockoutPending] = useState(false);
  const [launching, setLaunching] = useState(false);
  const gardenScrollY = useRef(null);

  const launchTile = useCallback((tile) => {
    if (launching) return;
    gardenScrollY.current = window.scrollY;
    setLaunching(true);
    const node = document.querySelector(`[data-tile-id="${tile.id}"]`) || document.querySelector('.special-tile');
    if (!node) {
      setSelectedTile(tile);
      setPassword('');
      setHasError(false);
      setLaunching(false);
      setView(unlockedIds.includes(tile.id) ? 'letter' : 'login');
      return;
    }

    const rect = node.getBoundingClientRect();
    const clone = node.cloneNode(true);
    clone.classList.add('takeoff-clone');
    Object.assign(clone.style, {
      position: 'fixed',
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      margin: '0',
      zIndex: '10020',
      transformOrigin: '50% 50%',
      pointerEvents: 'none',
      transform: 'none',
    });
    document.body.appendChild(clone);

    // A viewport-wide colour curtain grows from the tile's position. It covers
    // the entire old view before the destination screen is revealed.
    const curtain = document.createElement('div');
    curtain.className = 'takeoff-curtain';
    curtain.style.setProperty('--flight-origin-x', `${rect.left + rect.width / 2}px`);
    curtain.style.setProperty('--flight-origin-y', `${rect.top + rect.height / 2}px`);
    curtain.style.setProperty('--flight-color', tile.color || '#7f2638');
    document.body.appendChild(curtain);

    const parcel = document.createElement('div');
    parcel.className = 'takeoff-parcel';
    parcel.innerHTML = '<span>✧</span>';
    Object.assign(parcel.style, {
      position: 'fixed',
      left: `${rect.left + rect.width * 0.72}px`,
      top: `${rect.top + rect.height * 0.55}px`,
      zIndex: '10019',
    });
    document.body.appendChild(parcel);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const particleCount = Math.max(7, tile.petalCount || 7);
    const burst = [];
    for (let index = 0; !reducedMotion && index < particleCount * 2; index += 1) {
      const particle = document.createElement('span');
      particle.className = 'flower-burst-particle';
      particle.textContent = tile.flower || '✿';
      particle.style.color = tile.flowerColor || '#c46e79';
      particle.style.left = `${rect.left + rect.width / 2}px`;
      particle.style.top = `${rect.top + rect.height / 2}px`;
      particle.style.fontSize = `${11 + (index % 3) * 4}px`;
      document.body.appendChild(particle);
      burst.push(particle);
    }

    burst.forEach((particle, index) => {
      const angle = (Math.PI * 2 * index) / burst.length;
      gsap.to(particle, {
        x: Math.cos(angle) * (75 + (index % 4) * 26),
        y: Math.sin(angle) * (70 + (index % 3) * 30),
        rotation: 170 + index * 21,
        scale: 0.25,
        opacity: 0,
        duration: 1.05 + (index % 3) * 0.12,
        ease: 'power2.out',
        onComplete: () => particle.remove(),
      });
    });

    const finish = () => {
      clone.remove();
      parcel.remove();
      gsap.to(curtain, {
        opacity: 0,
        duration: 0.52,
        delay: 0.04,
        ease: 'power1.out',
        onComplete: () => curtain.remove(),
      });
      setSelectedTile(tile);
      setPassword('');
      setHasError(false);
      setWaveStage(tile.special ? Math.min(5, attempts[tile.id] || 0) : 0);
      setLockedOut(false);
      setLockoutPending(false);
      setLaunching(false);
      setView(unlockedIds.includes(tile.id) ? 'letter' : 'login');
    };

    if (reducedMotion) {
      gsap.to(clone, { opacity: 0, scale: 0.9, duration: 0.15 });
      gsap.to(parcel, { opacity: 0, duration: 0.15 });
      gsap.to(curtain, {
        clipPath: 'circle(160vmax at var(--flight-origin-x) var(--flight-origin-y))',
        duration: 0.18,
        ease: 'power1.out',
        onComplete: finish,
      });
      return;
    }

    gsap.timeline({ onComplete: finish })
      .to(clone, {
        x: window.innerWidth * 0.95,
        y: -window.innerHeight * 0.82,
        rotation: 24,
        scale: 0.38,
        duration: 1.18,
        ease: 'power3.in',
      })
      .to(parcel, {
        x: window.innerWidth * 0.91,
        y: -window.innerHeight * 0.76,
        rotation: -22,
        scale: 0.45,
        duration: 1.05,
        ease: 'power3.in',
      }, '<0.04')
      .to(curtain, {
        clipPath: 'circle(160vmax at var(--flight-origin-x) var(--flight-origin-y))',
        opacity: 1,
        duration: 0.72,
        ease: 'power2.inOut',
      }, '-=0.58');
  }, [unlockedIds, launching, attempts]);

  const handleOpenTile = (tile) => {
    if (launching) return;
    if (tile.special || previewAll || unlockedIds.includes(tile.id) || getTileAvailability(tile, clock)) launchTile(tile);
  };

  const goBack = () => {
    setView('garden');
    setSelectedTile(null);
    setPassword('');
    setHasError(false);
    setWaveStage(0);
    setLockoutPending(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!selectedTile || lockedOut || lockoutPending) return;
    const candidate = password.trim().toLocaleLowerCase();
    const expected = String(selectedTile.special ? specialTile.password : selectedTile.virtue).trim().toLocaleLowerCase();
    if (expected && candidate === expected) {
      const nextUnlocked = rememberUnlockedTile(selectedTile.id, GARDEN_TILE_IDS);
      setUnlockedIds(nextUnlocked);
      setHasError(false);
      setView('loading');
      return;
    }

    const nextAttempt = (attempts[selectedTile.id] || 0) + 1;
    setAttempts((current) => ({ ...current, [selectedTile.id]: nextAttempt }));
    setHasError(true);
    if (selectedTile.special) {
      setWaveStage(Math.min(5, nextAttempt));
      if (nextAttempt >= 5) {
        setLockoutPending(true);
        window.setTimeout(() => { setLockedOut(true); setLockoutPending(false); }, 1550);
      }
    }
  };

  useEffect(() => {
    if (view !== 'loading' || !selectedTile) return undefined;
    const timer = window.setTimeout(() => setView('letter'), 2550);
    return () => window.clearTimeout(timer);
  }, [view, selectedTile]);

  useEffect(() => {
    if (view !== 'garden' || gardenScrollY.current === null) return;
    const savedPosition = gardenScrollY.current;
    gardenScrollY.current = null;
    window.requestAnimationFrame(() => window.scrollTo(0, savedPosition));
  }, [view]);

  useEffect(() => {
    const syncUnlocked = () => setUnlockedIds(readUnlockedTiles(GARDEN_TILE_IDS));
    window.addEventListener('storage', syncUnlocked);
    return () => window.removeEventListener('storage', syncUnlocked);
  }, []);

  const gardenTiles = ordinaryTiles;
  const currentSelected = selectedTile?.special
    ? { ...specialTile, ...selectedTile, special: true }
    : selectedTile;

  const unlockAllForTesting = () => {
    const allIds = GARDEN_TILE_IDS;
    try {
      window.localStorage.setItem('birthday-garden-2027:unlocked', JSON.stringify(allIds));
    } catch {
      // The current session can still use the in-memory state if storage is blocked.
    }
    setUnlockedIds(allIds);
  };

  const lockAllForTesting = () => {
    try {
      window.localStorage.removeItem('birthday-garden-2027:unlocked');
    } catch {
      // The in-memory state is still reset for this session.
    }
    setUnlockedIds([]);
  };

  return (
    <div className="app-shell">
      {view === 'garden' && (
        <Garden
          clock={clock}
          tiles={gardenTiles}
          activeIndex={activeIndex}
          unlockedIds={unlockedIds}
          previewAll={previewAll}
          specialVisible={specialVisible}
          launching={launching}
          onOpenTile={handleOpenTile}
        />
      )}
      {view === 'login' && currentSelected && (
        <LoginScreen
          tile={currentSelected}
          attemptCount={attempts[currentSelected.id] || 0}
          error={hasError}
          value={password}
          onValueChange={setPassword}
          onSubmit={handleSubmit}
          onBack={goBack}
          lockedOut={lockedOut}
          lockoutPending={lockoutPending}
          waveStage={waveStage}
        />
      )}
      {view === 'loading' && currentSelected && <LoadingScreen tile={currentSelected} />}
      {view === 'letter' && currentSelected && <LetterPage tile={currentSelected} onBack={goBack} />}
      {import.meta.env.DEV && !lockedOut && (
        <DevToolsBar
          unlockedCount={unlockedIds.length}
          totalCount={ordinaryTiles.length + 1}
          onUnlockAll={unlockAllForTesting}
          onLockAll={lockAllForTesting}
        />
      )}
    </div>
  );
}

export default App;
