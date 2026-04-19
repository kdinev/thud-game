// Navigation bar component

import { useNavigate, useLocation } from 'react-router-dom';
import { IgrNavbar, IgrButton, IgrAvatar, IgrChip } from 'igniteui-react';
import { useAuth } from '../../services/auth-context';
import { getRatingTier, getRatingColor } from '../../game/rating';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <IgrNavbar>
      {/* Logo */}
      <div
        slot="start"
        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
        onClick={() => navigate('/')}
      >
        <span style={{ fontSize: '1.5rem' }}>🪨</span>
        <span style={{
          fontSize: '1.25rem',
          fontWeight: 'bold',
          fontFamily: 'serif',
          letterSpacing: 2,
          color: '#FFD700',
        }}>
          THUD!
        </span>
        <span style={{ fontSize: '0.7rem', opacity: 0.5, fontStyle: 'italic', color: '#B8845A' }}>
          Hnaflbaflwhiflsnifltafl
        </span>
      </div>

      {/* Center nav links */}
      <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
        <NavButton label="Home" path="/" current={location.pathname} onClick={() => navigate('/')} />
        {isAuthenticated && (
          <>
            <NavButton label="Play" path="/play" current={location.pathname} onClick={() => navigate('/play')} />
            <NavButton label="Lobby" path="/lobby" current={location.pathname} onClick={() => navigate('/lobby')} />
            <NavButton label="Matches" path="/matches" current={location.pathname} onClick={() => navigate('/matches')} />
            <NavButton label="Profile" path="/profile" current={location.pathname} onClick={() => navigate('/profile')} />
          </>
        )}
      </div>

      {/* Right side — user info / sign-in */}
      <div slot="end" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {isAuthenticated && user ? (
          <>
            <IgrChip style={{ '--ig-chip-color': getRatingColor(user.rating) } as React.CSSProperties}>
              <span>{user.rating} · {getRatingTier(user.rating)}</span>
            </IgrChip>
            <IgrAvatar
              shape="circle"
              initials={user.displayName[0].toUpperCase()}
              style={{ cursor: 'pointer', '--ig-avatar-background': user.avatar } as React.CSSProperties}
              onClick={() => navigate('/profile')}
            />
            <IgrButton variant="outlined" onClick={logout}>
              <span>Logout</span>
            </IgrButton>
          </>
        ) : (
          <IgrButton variant="flat" onClick={() => navigate('/login')}>
            <span>Sign In</span>
          </IgrButton>
        )}
      </div>
    </IgrNavbar>
  );
}

function NavButton({ label, path, current, onClick }: {
  label: string;
  path: string;
  current: string;
  onClick: () => void;
}) {
  const isActive = current === path;
  return (
    <IgrButton
      variant="flat"
      onClick={onClick}
      style={{
        '--ig-button-foreground': isActive ? '#FFD700' : '#ccc',
        borderBottom: isActive ? '2px solid #FFD700' : '2px solid transparent',
        borderRadius: 0,
      } as React.CSSProperties}
    >
      <span>{label}</span>
    </IgrButton>
  );
}
