// Home Page - Landing with hero, game info, and lore

import { useNavigate } from 'react-router-dom';
import { IgrButton, IgrCard, IgrCardHeader, IgrCardContent, IgrAccordion, IgrExpansionPanel } from 'igniteui-react';
import { useAuth } from '../../services/auth-context';

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem', color: '#eee' }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{
          fontFamily: 'serif',
          fontSize: '3rem',
          color: '#FFD700',
          textShadow: '0 0 20px rgba(255,215,0,0.3)',
          marginBottom: '0.5rem',
        }}>
          ⚔️ THUD! ⚔️
        </h1>
        <p style={{ fontSize: '1.1rem', color: '#B8845A', fontStyle: 'italic', marginBottom: '1.5rem' }}>
          A Discworld Board Game — where Dwarfs and Trolls settle their differences
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <IgrButton variant="contained" onClick={() => navigate(isAuthenticated ? '/play' : '/login')}>
            <span>{isAuthenticated ? '⚔️ Play Now' : '🔑 Log In to Play'}</span>
          </IgrButton>
          {isAuthenticated && (
            <IgrButton variant="outlined" onClick={() => navigate('/lobby')}>
              <span>🏰 Join Lobby</span>
            </IgrButton>
          )}
        </div>
      </div>

      {/* Info Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <IgrCard>
          <IgrCardHeader>
            <h3 slot="title" style={{ color: '#4A90D9' }}>⛏ The Dwarfs</h3>
          </IgrCardHeader>
          <IgrCardContent>
            <p style={{ fontSize: '0.85rem', color: '#aaa' }}>
              32 sturdy warriors who move like chess queens — any number of squares in a straight line.
              They can also hurl a comrade over others to land on and capture a troll!
            </p>
          </IgrCardContent>
        </IgrCard>

        <IgrCard>
          <IgrCardHeader>
            <h3 slot="title" style={{ color: '#8B4513' }}>🪨 The Trolls</h3>
          </IgrCardHeader>
          <IgrCardContent>
            <p style={{ fontSize: '0.85rem', color: '#aaa' }}>
              8 mighty stone creatures who move like chess kings — one square in any direction.
              When they move, they capture ALL adjacent dwarfs!
            </p>
          </IgrCardContent>
        </IgrCard>

        <IgrCard>
          <IgrCardHeader>
            <h3 slot="title" style={{ color: '#FFD700' }}>🏆 Victory</h3>
          </IgrCardHeader>
          <IgrCardContent>
            <p style={{ fontSize: '0.85rem', color: '#aaa' }}>
              Each captured dwarf = 1 point. Each captured troll = 4 points.
              The game ends when both sides agree no more captures are possible. Highest score wins!
            </p>
          </IgrCardContent>
        </IgrCard>
      </div>

      {/* Rules Expansion Panels */}
      <IgrCard style={{ marginBottom: '2rem' }}>
        <IgrCardHeader>
          <h3 slot="title" style={{ color: '#FFD700' }}>📖 Rules of Thud</h3>
        </IgrCardHeader>
        <IgrCardContent>
          <IgrAccordion singleExpand={true}>
            <IgrExpansionPanel>
              <div slot="title">Board Layout</div>
              <p style={{ fontSize: '0.85rem', color: '#aaa', padding: '0.5rem 0' }}>
                The board is an octagonal grid of 165 squares. The Thudstone sits immovably at the center.
                32 dwarfs line the edges, 8 trolls surround the Thudstone. Dwarfs always move first.
              </p>
            </IgrExpansionPanel>
            <IgrExpansionPanel>
              <div slot="title">Dwarf Movement & Attack</div>
              <p style={{ fontSize: '0.85rem', color: '#aaa', padding: '0.5rem 0' }}>
                Dwarfs move like queens in chess — any number of empty squares in a line.
                To attack, a dwarf "hurls" by moving in line with other dwarfs behind it,
                landing on a troll up to N squares away (where N = number of supporting dwarfs in that line).
              </p>
            </IgrExpansionPanel>
            <IgrExpansionPanel>
              <div slot="title">Troll Movement & Attack</div>
              <p style={{ fontSize: '0.85rem', color: '#aaa', padding: '0.5rem 0' }}>
                Trolls move one square in any direction (like a chess king).
                After moving, ANY dwarfs adjacent to the troll's new position are captured and removed.
                Trolls can also "shove" — moving in line with other trolls behind them to crush multiple dwarfs.
              </p>
            </IgrExpansionPanel>
            <IgrExpansionPanel>
              <div slot="title">Ending & Scoring</div>
              <p style={{ fontSize: '0.85rem', color: '#aaa', padding: '0.5rem 0' }}>
                When a player believes no more captures are possible, they pass. If both sides pass consecutively,
                the game ends. Score: 1 point per captured dwarf, 4 points per captured troll. Highest score wins.
              </p>
            </IgrExpansionPanel>
          </IgrAccordion>
        </IgrCardContent>
      </IgrCard>

      {/* Lore */}
      <IgrCard style={{ '--ig-card-background': '#16213e' } as React.CSSProperties}>
        <IgrCardContent>
          <p style={{ fontStyle: 'italic', color: '#B8845A', textAlign: 'center', fontSize: '0.9rem' }}>
            "The game of Thud was devised by the Patrician of Ankh-Morpork, Lord Vetinari,
            as a way for trolls and dwarfs to understand each other's perspective.
            It didn't work, but it's a great game."
          </p>
          <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#666', marginTop: '0.5rem' }}>
            — Inspired by Terry Pratchett's Discworld
          </p>
        </IgrCardContent>
      </IgrCard>
    </div>
  );
}
