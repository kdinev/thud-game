// Matches Page - View match history with replay & export

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IgrButton, IgrCard, IgrCardContent, IgrBadge, IgrInput } from 'igniteui-react';
import { useAuth } from '../../services/auth-context';
import { getMatches, exportMatch } from '../../services/match-service';
import { MatchResult, type MatchRecord } from '../../types/match';

export default function MatchesPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    setMatches(getMatches());
  }, []);

  if (!isAuthenticated || !user) {
    navigate('/login');
    return null;
  }

  const filtered = matches.filter(m => {
    if (!filter) return true;
    const q = filter.toLowerCase();
    return (
      m.dwarfPlayerName.toLowerCase().includes(q) ||
      m.trollPlayerName.toLowerCase().includes(q) ||
      m.result.toLowerCase().includes(q)
    );
  });

  const handleExport = (match: MatchRecord) => {
    const text = exportMatch(match);
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thud-match-${match.id.slice(0, 8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem', color: '#eee' }}>
      <h1 style={{ fontFamily: 'serif', color: '#FFD700', marginBottom: '1.5rem' }}>
        📜 Match Archive
      </h1>

      <IgrCard style={{ marginBottom: '1.5rem' }}>
        <IgrCardContent>
          <IgrInput
            type="search"
            label="Search matches..."
            value={filter}
            onInput={(e: any) => setFilter(e.target.value ?? '')}
            style={{ width: '100%' }}
          />
        </IgrCardContent>
      </IgrCard>

      <p style={{ color: '#888', fontSize: '0.85rem', marginBottom: '1rem' }}>
        {filtered.length} match{filtered.length !== 1 ? 'es' : ''} found
      </p>

      {filtered.length === 0 ? (
        <IgrCard>
          <IgrCardContent>
            <p style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
              No matches yet. Play a game to see it here!
            </p>
          </IgrCardContent>
        </IgrCard>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filtered.map(match => {
            const isUserDwarf = match.dwarfPlayerId === user.id;
            const isUserTroll = match.trollPlayerId === user.id;
            const userWon =
              (match.result === MatchResult.DwarfsWin && isUserDwarf) ||
              (match.result === MatchResult.TrollsWin && isUserTroll);
            const userLost =
              (match.result === MatchResult.DwarfsWin && isUserTroll) ||
              (match.result === MatchResult.TrollsWin && isUserDwarf);

            return (
              <IgrCard key={match.id}>
                <IgrCardContent>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                        <span style={{ fontWeight: 'bold' }}>
                          ⛏ {match.dwarfPlayerName} vs 🪨 {match.trollPlayerName}
                        </span>
                        {userWon && <IgrBadge variant="success"><span>Win</span></IgrBadge>}
                        {userLost && <IgrBadge variant="danger"><span>Loss</span></IgrBadge>}
                        {match.result === MatchResult.Draw && <IgrBadge><span>Draw</span></IgrBadge>}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#888' }}>
                        {new Date(match.startedAt).toLocaleDateString()} ·{' '}
                        {match.moves.length} moves ·{' '}
                        Score: {match.dwarfScore}-{match.trollScore}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <IgrButton variant="flat" onClick={() => navigate(`/replay/${match.id}`)}>
                        <span>▶ Replay</span>
                      </IgrButton>
                      <IgrButton variant="outlined" onClick={() => handleExport(match)}>
                        <span>📥 Export</span>
                      </IgrButton>
                    </div>
                  </div>
                </IgrCardContent>
              </IgrCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
