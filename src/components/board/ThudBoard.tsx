// SVG-based Thud Game Board Component

import { useState, useCallback, useMemo, type ReactElement } from 'react';
import {
  BOARD_SIZE,
  CellType,
  Side,
  type Position,
  type Move,
  type GameState,
  GamePhase,
} from '../../types/game';
import { isValidSquare } from '../../game/board';
import { getValidMovesForPiece } from '../../game/rules';

interface ThudBoardProps {
  gameState: GameState;
  onMove: (move: Move) => void;
  interactive: boolean;
  flipped?: boolean;
}

const CELL_SIZE = 52;
const BOARD_PADDING = 24;
const TOTAL_SIZE = BOARD_SIZE * CELL_SIZE + BOARD_PADDING * 2;

// Colors inspired by Discworld aesthetic
const COLORS = {
  boardBg: '#1C0F08',
  cellLight: '#D9B88C',
  cellDark: '#C49A6C',
  thudstone: '#3A3A3A',
  thudstoneBorder: '#FFD700',
  thudstoneGlow: '#FFD70044',
  // Dwarf palette — steel blue with metallic feel
  dwarfBody: '#2A5B8C',
  dwarfBodyLight: '#3A7BC8',
  dwarfHelmet: '#6B7B8D',
  dwarfHelmetLight: '#8EA0B2',
  dwarfBeard: '#C8A052',
  dwarfBorder: '#5AACFF',
  // Troll palette — earthy green-grey
  trollBody: '#4A5C3A',
  trollBodyLight: '#5E7548',
  trollEye: '#FF4444',
  trollBorder: '#8FAF6C',
  trollSkin: '#6B7D55',
  // Interaction
  highlight: 'rgba(100, 220, 100, 0.45)',
  selected: 'rgba(255, 215, 0, 0.55)',
  captureHighlight: '#F44336',
  lastMoveFrom: 'rgba(255, 235, 59, 0.25)',
  lastMoveTo: 'rgba(255, 235, 59, 0.45)',
};

// --- SVG Piece Renderers ---

function DwarfPiece({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  // A dwarf: round shield body, helmet dome on top, beard below, crossed axes
  const s = r; // scale factor
  return (
    <g>
      {/* Drop shadow */}
      <ellipse cx={cx + 1} cy={cy + 2} rx={s * 0.85} ry={s * 0.85} fill="rgba(0,0,0,0.35)" />

      {/* Main body — circular shield */}
      <circle cx={cx} cy={cy} r={s * 0.82} fill={COLORS.dwarfBody} />
      <circle cx={cx} cy={cy} r={s * 0.82}
        fill="url(#dwarfGrad)" stroke={COLORS.dwarfBorder} strokeWidth={1.5} />

      {/* Helmet — dome on top */}
      <path
        d={`M ${cx - s * 0.45} ${cy - s * 0.15}
            Q ${cx - s * 0.5} ${cy - s * 0.7}, ${cx} ${cy - s * 0.78}
            Q ${cx + s * 0.5} ${cy - s * 0.7}, ${cx + s * 0.45} ${cy - s * 0.15}`}
        fill={COLORS.dwarfHelmet} stroke={COLORS.dwarfHelmetLight} strokeWidth={0.8}
      />
      {/* Helmet rivets */}
      <circle cx={cx - s * 0.22} cy={cy - s * 0.52} r={1.2} fill={COLORS.dwarfHelmetLight} />
      <circle cx={cx + s * 0.22} cy={cy - s * 0.52} r={1.2} fill={COLORS.dwarfHelmetLight} />
      <circle cx={cx} cy={cy - s * 0.62} r={1.2} fill={COLORS.dwarfHelmetLight} />

      {/* Eyes — determined slits */}
      <rect x={cx - s * 0.3} y={cy - s * 0.22} width={s * 0.18} height={s * 0.09}
        fill="#D0E8FF" rx={1} />
      <rect x={cx + s * 0.12} y={cy - s * 0.22} width={s * 0.18} height={s * 0.09}
        fill="#D0E8FF" rx={1} />

      {/* Beard — flowing beneath */}
      <path
        d={`M ${cx - s * 0.4} ${cy + s * 0.05}
            Q ${cx - s * 0.45} ${cy + s * 0.55}, ${cx - s * 0.15} ${cy + s * 0.72}
            Q ${cx} ${cy + s * 0.8}, ${cx + s * 0.15} ${cy + s * 0.72}
            Q ${cx + s * 0.45} ${cy + s * 0.55}, ${cx + s * 0.4} ${cy + s * 0.05}`}
        fill={COLORS.dwarfBeard} opacity={0.9}
      />
      {/* Beard texture lines */}
      <path d={`M ${cx - s * 0.15} ${cy + s * 0.15} Q ${cx - s * 0.2} ${cy + s * 0.45}, ${cx - s * 0.1} ${cy + s * 0.6}`}
        fill="none" stroke="#B8903A" strokeWidth={0.6} />
      <path d={`M ${cx + s * 0.15} ${cy + s * 0.15} Q ${cx + s * 0.2} ${cy + s * 0.45}, ${cx + s * 0.1} ${cy + s * 0.6}`}
        fill="none" stroke="#B8903A" strokeWidth={0.6} />

      {/* Nose */}
      <ellipse cx={cx} cy={cy - s * 0.02} rx={s * 0.08} ry={s * 0.1} fill="#E8C888" />

      {/* Axe symbol on shield — small */}
      <path
        d={`M ${cx - s * 0.08} ${cy + s * 0.01} L ${cx + s * 0.08} ${cy + s * 0.01}`}
        stroke="#8BB8E0" strokeWidth={1.5} strokeLinecap="round" />
    </g>
  );
}

function TrollPiece({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  // A troll: large craggy stone-like body, small angry eyes, big jaw, rocky texture
  const s = r;
  return (
    <g>
      {/* Drop shadow */}
      <ellipse cx={cx + 1.5} cy={cy + 2.5} rx={s * 0.88} ry={s * 0.88} fill="rgba(0,0,0,0.4)" />

      {/* Main body — slightly irregular rounded square */}
      <path
        d={`M ${cx - s * 0.65} ${cy - s * 0.55}
            Q ${cx - s * 0.85} ${cy - s * 0.85}, ${cx - s * 0.2} ${cy - s * 0.8}
            Q ${cx + s * 0.1} ${cy - s * 0.88}, ${cx + s * 0.55} ${cy - s * 0.65}
            Q ${cx + s * 0.88} ${cy - s * 0.3}, ${cx + s * 0.82} ${cy + s * 0.2}
            Q ${cx + s * 0.85} ${cy + s * 0.7}, ${cx + s * 0.4} ${cy + s * 0.82}
            Q ${cx} ${cy + s * 0.9}, ${cx - s * 0.45} ${cy + s * 0.8}
            Q ${cx - s * 0.88} ${cy + s * 0.65}, ${cx - s * 0.8} ${cy + s * 0.1}
            Q ${cx - s * 0.85} ${cy - s * 0.3}, ${cx - s * 0.65} ${cy - s * 0.55} Z`}
        fill="url(#trollGrad)" stroke={COLORS.trollBorder} strokeWidth={1.5}
      />

      {/* Rocky texture — cracks */}
      <path d={`M ${cx - s * 0.5} ${cy - s * 0.3} L ${cx - s * 0.2} ${cy - s * 0.15} L ${cx - s * 0.35} ${cy + s * 0.1}`}
        fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth={0.8} />
      <path d={`M ${cx + s * 0.3} ${cy - s * 0.5} L ${cx + s * 0.15} ${cy - s * 0.1} L ${cx + s * 0.4} ${cy + s * 0.15}`}
        fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth={0.8} />
      <path d={`M ${cx - s * 0.1} ${cy + s * 0.3} L ${cx + s * 0.2} ${cy + s * 0.5}`}
        fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth={0.7} />

      {/* Brow ridge */}
      <path
        d={`M ${cx - s * 0.5} ${cy - s * 0.2}
            Q ${cx} ${cy - s * 0.42}, ${cx + s * 0.5} ${cy - s * 0.2}`}
        fill="none" stroke="#3A4E2E" strokeWidth={2.5} strokeLinecap="round" />

      {/* Eyes — small, angry, glowing red */}
      <circle cx={cx - s * 0.22} cy={cy - s * 0.12} r={s * 0.1} fill="#220000" />
      <circle cx={cx + s * 0.22} cy={cy - s * 0.12} r={s * 0.1} fill="#220000" />
      <circle cx={cx - s * 0.22} cy={cy - s * 0.12} r={s * 0.06} fill={COLORS.trollEye} />
      <circle cx={cx + s * 0.22} cy={cy - s * 0.12} r={s * 0.06} fill={COLORS.trollEye} />
      {/* Eye glow */}
      <circle cx={cx - s * 0.22} cy={cy - s * 0.12} r={s * 0.03} fill="#FF8888" />
      <circle cx={cx + s * 0.22} cy={cy - s * 0.12} r={s * 0.03} fill="#FF8888" />

      {/* Nose — flat, wide */}
      <path
        d={`M ${cx - s * 0.1} ${cy + s * 0.02} L ${cx} ${cy + s * 0.14} L ${cx + s * 0.1} ${cy + s * 0.02}`}
        fill="#4A5E3A" stroke="#3A4E2E" strokeWidth={0.7} />

      {/* Mouth — grimacing with teeth */}
      <path
        d={`M ${cx - s * 0.3} ${cy + s * 0.28}
            Q ${cx} ${cy + s * 0.42}, ${cx + s * 0.3} ${cy + s * 0.28}`}
        fill="#2A1A0A" stroke="#3A4E2E" strokeWidth={1} />
      {/* Teeth / fangs */}
      <rect x={cx - s * 0.18} y={cy + s * 0.26} width={s * 0.1} height={s * 0.1}
        fill="#E8E0C8" rx={1} />
      <rect x={cx + s * 0.08} y={cy + s * 0.26} width={s * 0.1} height={s * 0.1}
        fill="#E8E0C8" rx={1} />
    </g>
  );
}

function ThudstoneCell({ cx, cy, s }: { cx: number; cy: number; s: number }) {
  return (
    <g>
      {/* Glow behind stone */}
      <circle cx={cx} cy={cy} r={s * 0.55} fill={COLORS.thudstoneGlow} />
      {/* Stone body */}
      <rect
        x={cx - s * 0.4} y={cy - s * 0.4}
        width={s * 0.8} height={s * 0.8}
        fill={COLORS.thudstone}
        stroke={COLORS.thudstoneBorder}
        strokeWidth={2}
        rx={5}
      />
      {/* Rune symbol */}
      <text
        x={cx} y={cy + 1}
        textAnchor="middle" dominantBaseline="middle"
        fill={COLORS.thudstoneBorder} fontSize={s * 0.35} fontWeight="bold"
        fontFamily="serif"
      >T</text>
      {/* Corner dots */}
      <circle cx={cx - s * 0.28} cy={cy - s * 0.28} r={1.5} fill={COLORS.thudstoneBorder} />
      <circle cx={cx + s * 0.28} cy={cy - s * 0.28} r={1.5} fill={COLORS.thudstoneBorder} />
      <circle cx={cx - s * 0.28} cy={cy + s * 0.28} r={1.5} fill={COLORS.thudstoneBorder} />
      <circle cx={cx + s * 0.28} cy={cy + s * 0.28} r={1.5} fill={COLORS.thudstoneBorder} />
    </g>
  );
}

export default function ThudBoard({ gameState, onMove, interactive, flipped = false }: ThudBoardProps) {
  const [selectedPiece, setSelectedPiece] = useState<Position | null>(null);
  const [validMoves, setValidMoves] = useState<Move[]>([]);

  const currentPieceType = gameState.currentTurn === Side.Dwarfs ? CellType.Dwarf : CellType.Troll;
  const canInteract = interactive && gameState.phase === GamePhase.InProgress;

  const lastMove = gameState.moveHistory.length > 0
    ? gameState.moveHistory[gameState.moveHistory.length - 1]
    : null;

  const handleCellClick = useCallback((row: number, col: number) => {
    if (!canInteract) return;

    const cell = gameState.board[row][col];

    if (selectedPiece) {
      const move = validMoves.find(m => m.to.row === row && m.to.col === col);
      if (move) {
        onMove(move);
        setSelectedPiece(null);
        setValidMoves([]);
        return;
      }

      if (cell === currentPieceType) {
        const pos = { row, col };
        const moves = getValidMovesForPiece(gameState, pos);
        setSelectedPiece(pos);
        setValidMoves(moves);
        return;
      }

      setSelectedPiece(null);
      setValidMoves([]);
      return;
    }

    if (cell === currentPieceType) {
      const pos = { row, col };
      const moves = getValidMovesForPiece(gameState, pos);
      if (moves.length > 0) {
        setSelectedPiece(pos);
        setValidMoves(moves);
      }
    }
  }, [canInteract, selectedPiece, validMoves, gameState, currentPieceType, onMove]);

  const renderCell = useCallback((row: number, col: number) => {
    const displayRow = flipped ? BOARD_SIZE - 1 - row : row;
    const displayCol = flipped ? BOARD_SIZE - 1 - col : col;
    const x = BOARD_PADDING + displayCol * CELL_SIZE;
    const y = BOARD_PADDING + displayRow * CELL_SIZE;
    const cx = x + CELL_SIZE / 2;
    const cy = y + CELL_SIZE / 2;

    if (!isValidSquare(row, col)) return null;

    const cell = gameState.board[row][col];
    const isSelected = selectedPiece?.row === row && selectedPiece?.col === col;
    const validMove = validMoves.find(m => m.to.row === row && m.to.col === col);
    const isLastMoveFrom = lastMove?.from.row === row && lastMove?.from.col === col;
    const isLastMoveTo = lastMove?.to.row === row && lastMove?.to.col === col;

    const cellColor = (row + col) % 2 === 0 ? COLORS.cellLight : COLORS.cellDark;
    const pieceRadius = CELL_SIZE / 2 - 4;

    return (
      <g
        key={`${row}-${col}`}
        onClick={() => handleCellClick(row, col)}
        style={{ cursor: canInteract ? 'pointer' : 'default' }}
      >
        {/* Cell background */}
        <rect
          x={x} y={y}
          width={CELL_SIZE} height={CELL_SIZE}
          fill={cellColor}
          stroke={COLORS.boardBg}
          strokeWidth={0.5}
        />

        {/* Last move highlights */}
        {isLastMoveFrom && (
          <rect x={x} y={y} width={CELL_SIZE} height={CELL_SIZE}
            fill={COLORS.lastMoveFrom} />
        )}
        {isLastMoveTo && (
          <rect x={x} y={y} width={CELL_SIZE} height={CELL_SIZE}
            fill={COLORS.lastMoveTo} />
        )}

        {/* Selection highlight */}
        {isSelected && (
          <rect x={x} y={y} width={CELL_SIZE} height={CELL_SIZE}
            fill={COLORS.selected} />
        )}

        {/* Valid move dot */}
        {validMove && cell === CellType.Empty && (
          <circle cx={cx} cy={cy} r={7} fill={COLORS.highlight} />
        )}

        {/* Capture ring */}
        {validMove && cell !== CellType.Empty && (
          <rect x={x + 2} y={y + 2} width={CELL_SIZE - 4} height={CELL_SIZE - 4}
            fill="none" stroke={COLORS.captureHighlight} strokeWidth={2.5} rx={4} />
        )}

        {/* Thudstone */}
        {cell === CellType.Thudstone && (
          <ThudstoneCell cx={cx} cy={cy} s={CELL_SIZE} />
        )}

        {/* Dwarf */}
        {cell === CellType.Dwarf && (
          <DwarfPiece cx={cx} cy={cy} r={pieceRadius} />
        )}

        {/* Troll */}
        {cell === CellType.Troll && (
          <TrollPiece cx={cx} cy={cy} r={pieceRadius} />
        )}
      </g>
    );
  }, [gameState.board, selectedPiece, validMoves, lastMove, canInteract, flipped, handleCellClick]);

  const cells = useMemo(() => {
    const result: ReactElement[] = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const cell = renderCell(r, c);
        if (cell) result.push(cell);
      }
    }
    return result;
  }, [renderCell]);

  const labels = useMemo(() => {
    const colLabels = 'abcdefghijklmno';
    const result: ReactElement[] = [];

    for (let c = 0; c < BOARD_SIZE; c++) {
      const dc = flipped ? BOARD_SIZE - 1 - c : c;
      result.push(
        <text
          key={`col-${c}`}
          x={BOARD_PADDING + dc * CELL_SIZE + CELL_SIZE / 2}
          y={TOTAL_SIZE - 5}
          textAnchor="middle"
          fill="#888"
          fontSize={11}
          fontFamily="monospace"
        >{colLabels[c]}</text>
      );
    }
    for (let r = 0; r < BOARD_SIZE; r++) {
      const dr = flipped ? BOARD_SIZE - 1 - r : r;
      result.push(
        <text
          key={`row-${r}`}
          x={10}
          y={BOARD_PADDING + dr * CELL_SIZE + CELL_SIZE / 2 + 4}
          textAnchor="middle"
          fill="#888"
          fontSize={11}
          fontFamily="monospace"
        >{BOARD_SIZE - r}</text>
      );
    }
    return result;
  }, [flipped]);

  return (
    <svg
      width={TOTAL_SIZE}
      height={TOTAL_SIZE}
      viewBox={`0 0 ${TOTAL_SIZE} ${TOTAL_SIZE}`}
      style={{ maxWidth: '100%', height: 'auto', display: 'block' }}
    >
      <defs>
        {/* Dwarf gradient */}
        <radialGradient id="dwarfGrad" cx="35%" cy="35%">
          <stop offset="0%" stopColor={COLORS.dwarfBodyLight} />
          <stop offset="100%" stopColor={COLORS.dwarfBody} />
        </radialGradient>
        {/* Troll gradient */}
        <radialGradient id="trollGrad" cx="40%" cy="35%">
          <stop offset="0%" stopColor={COLORS.trollBodyLight} />
          <stop offset="100%" stopColor={COLORS.trollBody} />
        </radialGradient>
      </defs>

      {/* Board background */}
      <rect width={TOTAL_SIZE} height={TOTAL_SIZE} fill={COLORS.boardBg} rx={10} />

      {/* Labels */}
      {labels}

      {/* Board cells and pieces */}
      {cells}
    </svg>
  );
}
