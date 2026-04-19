// Profile Page - Player stats, rating tier, match history summary

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IgrButton, IgrCard, IgrCardHeader, IgrCardContent, IgrAvatar, IgrChip } from 'igniteui-react';
import { useAuth } from '../../services/auth-context';
import { getMatches } from '../../services/match-service';
import { getRatingTier, getRatingColor } from '../../game/rating';
import { MatchResult, type MatchRecord } from '../../types/match';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [matches, setMatches] = useState<MatchRecord[]>([]);

  useEffect(() => {
    setMatches(getMatches());
  }, []);

  if (!isAuthenticated || !user) {
    navigate('/login');
    return null;
  }

  const userMatches = matches.filter(
    m => m.dwarfPlayerId === user.id || m.trollPlayerId === user.id
  );
  const wins = userMatches.filter(m =>
    (m.result === MatchResult.DwarfsWin && m.dwarfPlayerId === user.id) ||
    (m.result === MatchResult.TrollsWin && m.trollPlayerId === user.id)
  ).length;
  const losses = userMatches.filter(m =>
    (m.result === MatchResult.DwarfsWin && m.trollPlayerId === user.id) ||
    (m.result === MatchResult.TrollsWin && m.dwarfPlayerId === user.id)
  ).length;
  const winRate = userMatches.length > 0 ? Math.round((wins / userMatches.length) * 100) : 0;

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '2rem', color: '#eee' }}>
      <IgrCard style={{ marginBottom: '1.5rem' }}>
        <IgrCardContent>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <IgrAvatar
              shape="circle"
              initials={user.displayName.slice(0, 2).toUpperCase()}
              style={{ '--ig-avatar-background': '#FFD700', '--ig-avatar-color': '#1a1a2e' } as React.CSSProperties}
            />
            <div>
              <h1 style={{ fontFamily: 'serif', color: '#FFD700', margin: 0 }}>
                {user.displayName}
              </h1>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', alignItems: 'center' }}>
                <IgrChip>
                  <span style={{ color: getRatingColor(user.rating) }}>
                    Rating: {user.rating} ({getRatingTier(user.rating)})
                  </span>
                </IgrChip>
                <IgrChip>
                  <span>Member since {new Date(user.createdAt).toLocaleDateString()}</span>
                </IgrChip>
              </div>
            </div>
          </div>
        </IgrCardContent>
      </IgrCard>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <StatCard label="Matches" value={userMatches.length} color="#FFD700" />
        <StatCard label="Wins" value={wins} color="#2ECC71" />
        <StatCard label="Losses" value={losses} color="#E74C3C" />
        <StatCard label="Win Rate" value={`${winRate}%`} color="#3498DB" />
      </div>

      <IgrCard style={{ marginBottom: '1.5rem' }}>
        <IgrCardHeader>
          <h3 slot="title" style={{ color: '#FFD700' }}>Recent Matches</h3>
        </IgrCardHeader>
        <IgrCardContent>
          {userMatches.length === 0 ? (
            <p style={{ color: '#888', textAlign: 'center', padding: '1rem' }}>
              No matches played yet. Start a game!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {userMatches.slice(0, 10).map(match => {
                const isUserDwarf = match.dwarfPlayerId === user.id;
                const won = (match.result === MatchResult.DwarfsWin && isUserDwarf) || (match.result === MatchResult.TrollsWin && !isUserDwarf);
                const lost = (match.result === MatchResult.DwarfsWin && !isUserDwarf) || (match.result === MatchResult.TrollsWin && isUserDwarf);
                const opponentName = isUserDwarf ? match.trollPlayerName : match.dwarfPlayerName;
                return (
                  <div key={match.id} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '0.5rem', borderRadius: 6,
                    background: won ? '#2ECC7111' : lost ? '#E74C3C11' : '#FFD70011',
                  }}>
                    <span>
                      vs {opponentName} ({isUserDwarf ? '⛏ Dwarfs' : '🪨 Trolls'})
                    </span>
                    <span style={{
                      fontWeight: 'bold',
                      color: won ? '#2ECC71' : lost ? '#E74C3C' : '#FFD700',
                    }}>
                      {won ? 'Win' : lost ? 'Loss' : 'Draw'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </IgrCardContent>
      </IgrCard>

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <IgrButton variant="outlined" onClick={() => navigate('/matches')} style={{ flex: 1 }}>
          <span>📜 View All Matches</span>
        </IgrButton>
        <IgrButton variant="flat" onClick={logout} style={{ flex: 1 }}>
          <span>🚪 Log Out</span>
        </IgrButton>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <IgrCard style={{ '--ig-card-background': '#16213e', textAlign: 'center' } as React.CSSProperties}>
      <IgrCardContent>
        <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color }}>{value}</div>
        <div style={{ fontSize: '0.75rem', color: '#888', marginTop: '0.25rem' }}>{label}</div>
      </IgrCardContent>
    </IgrCard>
  );
}
