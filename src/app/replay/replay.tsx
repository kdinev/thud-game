// Replay Page - Step through a recorded match with playback controls

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IgrButton, IgrCard, IgrCardHeader, IgrCardContent, IgrChip, IgrSlider } from 'igniteui-react';
import ThudBoard from '../../components/board/ThudBoard';
import { getMatches, exportMatch } from '../../services/match-service';
import { reconstructBoardAtMove } from '../../game/rules';
import { createInitialBoard, countPieces } from '../../game/board';
import { Side, GamePhase, GameMode, type GameState } from '../../types/game';
import type { MatchRecord } from '../../types/match';

export default function ReplayPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [match, setMatch] = useState<MatchRecord | null>(null);
  const [moveIndex, setMoveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    const matches = getMatches();
    const found = matches.find(m => m.id === id);
    if (found) setMatch(found);
  }, [id]);

  // Autoplay
  useEffect(() => {
    if (!playing || !match) return;
    intervalRef.current = window.setInterval(() => {
      setMoveIndex(prev => {
        if (prev >= match.moves.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [playing, match]);

  if (!match) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#eee' }}>
        <h2 style={{ color: '#FFD700' }}>Match not found</h2>
        <IgrButton variant="contained" onClick={() => navigate('/matches')} style={{ marginTop: '1rem' }}>
          <span>Back to Matches</span>
        </IgrButton>
      </div>
    );
  }

  const initialBoard = createInitialBoard();
  const reconstructed = moveIndex === 0
    ? { board: initialBoard, currentTurn: Side.Dwarfs }
    : reconstructBoardAtMove(initialBoard, match.moves, moveIndex - 1);
  const pieces = countPieces(reconstructed.board);

  // Build a minimal GameState for the board renderer
  const displayState: GameState = {
    board: reconstructed.board,
    currentTurn: reconstructed.currentTurn,
    phase: moveIndex >= match.moves.length ? GamePhase.Finished : GamePhase.InProgress,
    moveHistory: match.moves.slice(0, moveIndex),
    playerSide: Side.Dwarfs,
    mode: GameMode.VsComputer,
    passCount: 0,
    round: match.round,
    round1Score: null,
    dwarfsCaptured: 0,
    trollsCaptured: 0,
    aiDifficulty: 'medium',
  };

  const handleExport = () => {
    const text = exportMatch(match);
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thud-match-${match.id.slice(0, 8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const noop = () => {};

  return (
    <div style={{
      display: 'flex',
      gap: '1.5rem',
      maxWidth: 1440,
      margin: '0 auto',
      padding: '1.5rem',
      color: '#eee',
      flexWrap: 'wrap',
      justifyContent: 'center',
    }}>
      <div>
        <ThudBoard gameState={displayState} onMove={noop} interactive={false} />
      </div>

      <div style={{ minWidth: 280, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <IgrCard>
          <IgrCardHeader>
            <h3 slot="title" style={{ color: '#FFD700' }}>Replay</h3>
            <p slot="subtitle">
              ⛏ {match.dwarfPlayerName} vs 🪨 {match.trollPlayerName}
            </p>
          </IgrCardHeader>
          <IgrCardContent>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
              <IgrChip><span>Move {moveIndex}/{match.moves.length}</span></IgrChip>
              <IgrChip><span>⛏ {pieces.dwarfs} | 🪨 {pieces.trolls}</span></IgrChip>
            </div>
          </IgrCardContent>
        </IgrCard>

        <IgrCard>
          <IgrCardContent>
            <IgrSlider
              value={moveIndex}
              min={0}
              max={match.moves.length}
              step={1}
              onChange={(e: any) => { setMoveIndex(e.detail); setPlaying(false); }}
              style={{ width: '100%' }}
            />
          </IgrCardContent>
        </IgrCard>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <IgrButton variant="outlined" onClick={() => { setMoveIndex(0); setPlaying(false); }} style={{ flex: 1 }}>
            <span>⏮</span>
          </IgrButton>
          <IgrButton variant="outlined" onClick={() => setMoveIndex(Math.max(0, moveIndex - 1))} style={{ flex: 1 }}>
            <span>⏪</span>
          </IgrButton>
          <IgrButton
            variant="contained"
            onClick={() => setPlaying(!playing)}
            style={{ flex: 2 }}
          >
            <span>{playing ? '⏸ Pause' : '▶ Play'}</span>
          </IgrButton>
          <IgrButton variant="outlined" onClick={() => setMoveIndex(Math.min(match.moves.length, moveIndex + 1))} style={{ flex: 1 }}>
            <span>⏩</span>
          </IgrButton>
          <IgrButton variant="outlined" onClick={() => { setMoveIndex(match.moves.length); setPlaying(false); }} style={{ flex: 1 }}>
            <span>⏭</span>
          </IgrButton>
        </div>

        {moveIndex > 0 && moveIndex <= match.moves.length && (
          <IgrCard style={{ '--ig-card-background': '#16213e' } as React.CSSProperties}>
            <IgrCardContent>
              {(() => {
                const m = match.moves[moveIndex - 1];
                const colLabels = 'abcdefghijklmno';
                const from = `${colLabels[m.from.col]}${15 - m.from.row}`;
                const to = `${colLabels[m.to.col]}${15 - m.to.row}`;
                const side = (moveIndex - 1) % 2 === 0 ? '⛏ Dwarfs' : '🪨 Trolls';
                const cap = m.captures.length;
                return (
                  <div style={{ fontSize: '0.9rem' }}>
                    <strong>{side}</strong>: {from} → {to}
                    {cap > 0 && <span style={{ color: '#E74C3C' }}> (captured {cap})</span>}
                  </div>
                );
              })()}
            </IgrCardContent>
          </IgrCard>
        )}

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <IgrButton variant="outlined" onClick={handleExport} style={{ flex: 1 }}>
            <span>📥 Export</span>
          </IgrButton>
          <IgrButton variant="flat" onClick={() => navigate('/matches')} style={{ flex: 1 }}>
            <span>← Back</span>
          </IgrButton>
        </div>
      </div>
    </div>
  );
}
