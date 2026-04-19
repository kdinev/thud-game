// Game Page - Play vs Computer with side selection and difficulty

import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { IgrButton, IgrCard, IgrCardHeader, IgrCardContent, IgrButtonGroup, IgrToggleButton, IgrChip, IgrLinearProgress, IgrDialog } from 'igniteui-react';
import { useAuth } from '../../services/auth-context';
import ThudBoard from '../../components/board/ThudBoard';
import { createInitialGameState } from '../../game/board';
import { applyMove, passTurn, calculateScore } from '../../game/rules';
import { getAIMove } from '../../game/ai';
import { createMatchRecord, saveMatch } from '../../services/match-service';
import { Side, GamePhase, GameMode, type Move, type GameState } from '../../types/game';
import { countPieces } from '../../game/board';

export default function GamePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [gameStarted, setGameStarted] = useState(false);
  const [selectedSide, setSelectedSide] = useState<Side>(Side.Dwarfs);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [startTime, setStartTime] = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const aiTimeoutRef = useRef<number | null>(null);
  const dialogRef = useRef<IgrDialog>(null);

  if (!isAuthenticated || !user) {
    navigate('/login');
    return null;
  }

  const startGame = () => {
    const state = createInitialGameState(GameMode.VsComputer, selectedSide, difficulty);
    setGameState(state);
    setStartTime(new Date().toISOString());
    setGameStarted(true);
  };

  const handleMove = useCallback((move: Move) => {
    if (!gameState || aiThinking) return;
    const newState = applyMove(gameState, move);
    setGameState(newState);
  }, [gameState, aiThinking]);

  const handlePass = useCallback(() => {
    if (!gameState || aiThinking) return;
    const newState = passTurn(gameState);
    setGameState(newState);
  }, [gameState, aiThinking]);

  // AI move
  useEffect(() => {
    if (!gameState || gameState.phase !== GamePhase.InProgress) return;
    if (gameState.currentTurn === gameState.playerSide) return;

    setAiThinking(true);
    aiTimeoutRef.current = window.setTimeout(() => {
      const aiMove = getAIMove(gameState);
      if (aiMove) {
        setGameState(prev => prev ? applyMove(prev, aiMove) : prev);
      } else {
        setGameState(prev => prev ? passTurn(prev) : prev);
      }
      setAiThinking(false);
    }, 500 + Math.random() * 500);

    return () => {
      if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
    };
  }, [gameState?.currentTurn, gameState?.phase, gameState?.moveHistory.length]);

  // Handle game over
  useEffect(() => {
    if (!gameState || gameState.phase !== GamePhase.Finished || !user) return;

    const aiPlayer = {
      id: 'computer',
      displayName: `Computer (${difficulty})`,
      rating: difficulty === 'easy' ? 900 : difficulty === 'medium' ? 1200 : 1500,
    };

    const dwarfPlayer = gameState.playerSide === Side.Dwarfs ? user : aiPlayer;
    const trollPlayer = gameState.playerSide === Side.Trolls ? user : aiPlayer;

    const record = createMatchRecord(gameState, dwarfPlayer, trollPlayer, startTime);
    saveMatch(record);

    dialogRef.current?.show();
  }, [gameState?.phase]);

  // Setup screen
  if (!gameStarted || !gameState) {
    return (
      <div style={{ maxWidth: 600, margin: '0 auto', padding: '2rem', color: '#eee' }}>
        <h1 style={{ fontFamily: 'serif', color: '#FFD700', textAlign: 'center', marginBottom: '2rem' }}>
          ⚔️ Battle Setup
        </h1>

        <IgrCard style={{ marginBottom: '1.5rem' }}>
          <IgrCardHeader>
            <h3 slot="title" style={{ color: '#FFD700' }}>Choose Your Side</h3>
          </IgrCardHeader>
          <IgrCardContent>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <SideOption
                label="⛏ Dwarfs"
                desc="32 pieces. Move like queens. Hurl comrades at trolls."
                selected={selectedSide === Side.Dwarfs}
                onClick={() => setSelectedSide(Side.Dwarfs)}
                color="#4A90D9"
              />
              <SideOption
                label="🪨 Trolls"
                desc="8 pieces. Move like kings. Crush adjacent dwarfs."
                selected={selectedSide === Side.Trolls}
                onClick={() => setSelectedSide(Side.Trolls)}
                color="#8B4513"
              />
            </div>
          </IgrCardContent>
        </IgrCard>

        <IgrCard style={{ marginBottom: '1.5rem' }}>
          <IgrCardHeader>
            <h3 slot="title" style={{ color: '#FFD700' }}>Difficulty</h3>
          </IgrCardHeader>
          <IgrCardContent>
            <IgrButtonGroup style={{ width: '100%' }}>
              {(['easy', 'medium', 'hard'] as const).map(d => (
                <IgrToggleButton
                  key={d}
                  selected={difficulty === d}
                  onClick={() => setDifficulty(d)}
                >
                  <span style={{ textTransform: 'capitalize' }}>{d}</span>
                </IgrToggleButton>
              ))}
            </IgrButtonGroup>
          </IgrCardContent>
        </IgrCard>

        <p style={{ textAlign: 'center', color: '#888', fontSize: '0.85rem', marginBottom: '1rem' }}>
          Computer matches are for training — they don't affect your rating.
        </p>

        <IgrButton variant="contained" onClick={startGame} style={{ width: '100%' }}>
          <span>Begin the Battle!</span>
        </IgrButton>
      </div>
    );
  }

  // Game in progress
  const pieces = countPieces(gameState.board);
  const score = calculateScore(gameState.board);
  const isPlayerTurn = gameState.currentTurn === gameState.playerSide;
  const winnerText = score.difference > 0 ? '🪨 Trolls Win!' : score.difference < 0 ? '⛏ Dwarfs Win!' : "It's a Draw!";

  return (
    <div style={{
      display: 'flex',
      gap: '1.5rem',
      maxWidth: 1280,
      margin: '0 auto',
      padding: '1.5rem',
      color: '#eee',
      flexWrap: 'wrap',
      justifyContent: 'center',
    }}>
      <div>
        <ThudBoard
          gameState={gameState}
          onMove={handleMove}
          interactive={isPlayerTurn && !aiThinking}
          flipped={gameState.playerSide === Side.Trolls}
        />
      </div>

      <div style={{ minWidth: 270, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <IgrCard>
          <IgrCardContent style={{ textAlign: 'center' }}>
            {aiThinking ? (
              <>
                <p style={{ marginBottom: '0.5rem', color: '#E74C3C' }}>🤔 Computer is thinking...</p>
                <IgrLinearProgress indeterminate />
              </>
            ) : (
              <>
                <div style={{
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  color: isPlayerTurn ? '#2ECC71' : '#E74C3C',
                }}>
                  {gameState.phase === GamePhase.Finished ? '🏁 Game Over' :
                    isPlayerTurn ? '🎯 Your turn' : "Opponent's turn"}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.25rem' }}>
                  Playing as {gameState.playerSide === Side.Dwarfs ? '⛏ Dwarfs' : '🪨 Trolls'}
                </div>
              </>
            )}
          </IgrCardContent>
        </IgrCard>

        <IgrCard>
          <IgrCardContent>
            <h4 style={{ color: '#FFD700', marginBottom: '0.5rem' }}>Pieces</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <IgrChip><span>⛏ {pieces.dwarfs} ({score.dwarfPoints} pts)</span></IgrChip>
              <IgrChip><span>🪨 {pieces.trolls} ({score.trollPoints} pts)</span></IgrChip>
            </div>
          </IgrCardContent>
        </IgrCard>

        {gameState.phase === GamePhase.InProgress && isPlayerTurn && !aiThinking && (
          <IgrButton variant="outlined" onClick={handlePass} style={{ width: '100%' }}>
            <span>Pass (Agree no more captures)</span>
          </IgrButton>
        )}

        <IgrCard style={{ maxHeight: 220, overflowY: 'auto' }}>
          <IgrCardContent>
            <h4 style={{ color: '#FFD700', marginBottom: '0.5rem' }}>Move Log</h4>
            {gameState.moveHistory.length === 0 ? (
              <p style={{ color: '#888', fontSize: '0.85rem' }}>No moves yet</p>
            ) : (
              <div style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>
                {gameState.moveHistory.map((m, i) => {
                  const colLabels = 'abcdefghijklmno';
                  const from = `${colLabels[m.from.col]}${15 - m.from.row}`;
                  const to = `${colLabels[m.to.col]}${15 - m.to.row}`;
                  const side = i % 2 === 0 ? '⛏' : '🪨';
                  const cap = m.captures.length > 0 ? ` x${m.captures.length}` : '';
                  return (
                    <div key={i} style={{ color: '#aaa', padding: '1px 0' }}>
                      {Math.floor(i / 2) + 1}. {side} {from}→{to}{cap}
                    </div>
                  );
                })}
              </div>
            )}
          </IgrCardContent>
        </IgrCard>
      </div>

      <IgrDialog ref={dialogRef} closeOnOutsideClick>
        <h2 slot="title" style={{ color: '#FFD700', fontFamily: 'serif' }}>Game Over!</h2>
        <div style={{ padding: '1rem 0', textAlign: 'center' }}>
          <p>Dwarfs: {score.dwarfPoints} pts ({pieces.dwarfs} remaining)</p>
          <p>Trolls: {score.trollPoints} pts ({pieces.trolls} remaining)</p>
          <p style={{
            marginTop: '1rem',
            fontSize: '1.3rem',
            fontWeight: 'bold',
            color: score.difference > 0 ? '#8B4513' : score.difference < 0 ? '#4A90D9' : '#FFD700',
          }}>
            {winnerText}
          </p>
          <p style={{ color: '#888', fontSize: '0.8rem', marginTop: '0.5rem' }}>
            Training match — rating not affected.
          </p>
        </div>
        <IgrButton slot="footer" variant="flat" onClick={() => dialogRef.current?.hide()}>
          <span>Review Board</span>
        </IgrButton>
        <IgrButton slot="footer" variant="contained" onClick={() => { setGameStarted(false); setGameState(null); dialogRef.current?.hide(); }}>
          <span>New Game</span>
        </IgrButton>
      </IgrDialog>
    </div>
  );
}

function SideOption({ label, desc, selected, onClick, color }: {
  label: string;
  desc: string;
  selected: boolean;
  onClick: () => void;
  color: string;
}) {
  return (
    <IgrCard
      onClick={onClick}
      style={{
        flex: 1,
        cursor: 'pointer',
        '--ig-card-background': selected ? color + '44' : '#16213e',
        border: `2px solid ${selected ? color : '#333'}`,
        textAlign: 'center',
      } as React.CSSProperties}
    >
      <IgrCardContent>
        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: selected ? color : '#eee' }}>{label}</div>
        <div style={{ fontSize: '0.75rem', color: selected ? '#ddd' : '#aaa' }}>{desc}</div>
      </IgrCardContent>
    </IgrCard>
  );
}
