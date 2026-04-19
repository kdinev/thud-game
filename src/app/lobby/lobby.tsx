// Lobby Page - Browse/create lobbies and matchmaking

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IgrButton, IgrCard, IgrCardHeader, IgrCardContent, IgrCardActions, IgrBadge, IgrList, IgrListItem, IgrAvatar } from 'igniteui-react';
import { useAuth } from '../../services/auth-context';
import { getLobbies, createLobby, removeLobby, generateSampleLobbies } from '../../services/match-service';
import { getRatingTier, getRatingColor } from '../../game/rating';
import { Side } from '../../types/game';
import type { Lobby } from '../../types/match';

export default function LobbyPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [lobbies, setLobbies] = useState<Lobby[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newLobbySide, setNewLobbySide] = useState<Side>(Side.Dwarfs);

  useEffect(() => {
    let existing = getLobbies();
    if (existing.length === 0) {
      generateSampleLobbies();
      existing = getLobbies();
    }
    setLobbies(existing);
  }, []);

  if (!isAuthenticated || !user) {
    navigate('/login');
    return null;
  }

  const handleCreateLobby = () => {
    createLobby(user, newLobbySide);
    setLobbies(getLobbies());
    setShowCreate(false);
  };

  const handleJoinLobby = (lobby: Lobby) => {
    removeLobby(lobby.id);
    alert(
      `Demo mode: In a full implementation, you would be connected to ${lobby.hostName} for a live match.\n\nFor now, try "Play vs Computer" to experience the game!`
    );
    setLobbies(getLobbies());
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem', color: '#eee' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontFamily: 'serif', color: '#FFD700' }}>🏰 Match Lobby</h1>
        <IgrButton
          variant={showCreate ? 'outlined' : 'contained'}
          onClick={() => setShowCreate(!showCreate)}
        >
          <span>{showCreate ? 'Cancel' : '+ Create Lobby'}</span>
        </IgrButton>
      </div>

      {showCreate && (
        <IgrCard style={{ marginBottom: '1.5rem' }}>
          <IgrCardHeader>
            <h3 slot="title" style={{ color: '#FFD700' }}>Create New Lobby</h3>
            <p slot="subtitle">Choose which side you want to play:</p>
          </IgrCardHeader>
          <IgrCardContent>
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
              <IgrButton
                variant={newLobbySide === Side.Dwarfs ? 'contained' : 'outlined'}
                onClick={() => setNewLobbySide(Side.Dwarfs)}
                style={{ flex: 1 }}
              >
                <span>⛏ Dwarfs</span>
              </IgrButton>
              <IgrButton
                variant={newLobbySide === Side.Trolls ? 'contained' : 'outlined'}
                onClick={() => setNewLobbySide(Side.Trolls)}
                style={{ flex: 1 }}
              >
                <span>🪨 Trolls</span>
              </IgrButton>
            </div>
          </IgrCardContent>
          <IgrCardActions>
            <IgrButton slot="end" variant="contained" onClick={handleCreateLobby}>
              <span>Host Game</span>
            </IgrButton>
          </IgrCardActions>
        </IgrCard>
      )}

      <IgrCard style={{ marginBottom: '1.5rem', '--ig-card-background': '#16213e' } as React.CSSProperties}>
        <IgrCardContent>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: '#B8845A', fontStyle: 'italic' }}>
            <span>
              Your rating: <strong style={{ color: getRatingColor(user.rating) }}>{user.rating}</strong>
              {' '}({getRatingTier(user.rating)})
            </span>
            <span>±200 rating recommended for balanced games</span>
          </div>
        </IgrCardContent>
      </IgrCard>

      <IgrCard>
        <IgrCardHeader>
          <h3 slot="title" style={{ color: '#FFD700' }}>Open Games</h3>
        </IgrCardHeader>
        <IgrCardContent>
          {lobbies.length === 0 ? (
            <p style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>
              No open lobbies. Create one to start!
            </p>
          ) : (
            <IgrList>
              {lobbies.map(lobby => {
                const ratingDiff = Math.abs(lobby.hostRating - user.rating);
                const isGoodMatch = ratingDiff <= 200;
                const isOwnLobby = lobby.hostId === user.id;
                const lookingFor = lobby.preferredSide === Side.Dwarfs ? '🪨 Trolls' :
                  lobby.preferredSide === Side.Trolls ? '⛏ Dwarfs' : 'Either side';

                return (
                  <IgrListItem key={lobby.id}>
                    <IgrAvatar slot="start" shape="circle"
                      initials={lobby.hostName[0].toUpperCase()}
                    />
                    <div slot="title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: 'bold' }}>{lobby.hostName}</span>
                      {isGoodMatch && <IgrBadge variant="success"><span>Good Match</span></IgrBadge>}
                    </div>
                    <div slot="subtitle" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <span style={{ color: getRatingColor(lobby.hostRating) }}>
                        {lobby.hostRating} ({getRatingTier(lobby.hostRating)})
                      </span>
                      <span>· Looking for {lookingFor}</span>
                    </div>
                    <div slot="end">
                      {isOwnLobby ? (
                        <IgrButton variant="outlined" onClick={() => { removeLobby(lobby.id); setLobbies(getLobbies()); }}>
                          <span>Cancel</span>
                        </IgrButton>
                      ) : (
                        <IgrButton variant="contained" onClick={() => handleJoinLobby(lobby)}>
                          <span>Join</span>
                        </IgrButton>
                      )}
                    </div>
                  </IgrListItem>
                );
              })}
            </IgrList>
          )}
        </IgrCardContent>
      </IgrCard>
    </div>
  );
}
