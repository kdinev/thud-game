// Login Page - Authentication with OAuth providers

import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { IgrButton, IgrCard, IgrCardHeader, IgrCardContent, IgrCardActions, IgrInput, IgrDivider } from 'igniteui-react';
import { AuthProvider } from '../../types/user';
import { useAuth } from '../../services/auth-context';

const PROVIDERS = [
  { id: AuthProvider.Google, name: 'Google', icon: '🔵', variant: 'outlined' as const },
  { id: AuthProvider.Facebook, name: 'Facebook', icon: '🔷', variant: 'outlined' as const },
  { id: AuthProvider.Microsoft, name: 'Microsoft 365', icon: '🟦', variant: 'outlined' as const },
  { id: AuthProvider.Guest, name: 'Play as Guest', icon: '👤', variant: 'flat' as const },
];

export default function Login() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<AuthProvider | null>(null);
  const [showNameInput, setShowNameInput] = useState(false);

  if (isAuthenticated) {
    navigate('/');
    return null;
  }

  const handleProviderClick = (provider: AuthProvider) => {
    setSelectedProvider(provider);
    setShowNameInput(true);
  };

  const handleLogin = () => {
    if (!selectedProvider) return;
    const name = displayName.trim() || undefined;
    login(selectedProvider, name);
    navigate('/');
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: 'calc(100vh - 60px)',
      padding: '2rem',
    }}>
      <IgrCard style={{ maxWidth: 420, width: '100%' }}>
        <IgrCardHeader>
          <h2 slot="title" style={{ fontFamily: 'serif', color: '#FFD700', textAlign: 'center', width: '100%' }}>
            Welcome, Adventurer
          </h2>
          <p slot="subtitle" style={{ color: '#B8845A', fontStyle: 'italic', textAlign: 'center', width: '100%', fontFamily: 'serif' }}>
            Sign in to enter the world of Thud
          </p>
        </IgrCardHeader>

        <IgrCardContent>
          {!showNameInput ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem 0' }}>
              {PROVIDERS.map(provider => (
                <IgrButton
                  key={provider.id}
                  variant={provider.variant}
                  onClick={() => handleProviderClick(provider.id)}
                  style={{ width: '100%' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>{provider.icon}</span>
                    <span>Continue with {provider.name}</span>
                  </span>
                </IgrButton>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0.5rem 0' }}>
              <p style={{ color: '#ccc', fontSize: '0.9rem', textAlign: 'center' }}>
                Signing in with{' '}
                <strong style={{ color: '#FFD700' }}>
                  {PROVIDERS.find(p => p.id === selectedProvider)?.name}
                </strong>
              </p>
              <IgrInput
                type="text"
                label="Display Name"
                placeholder="Choose a display name (optional)"
                value={displayName}
                maxLength={24}
                onInput={(e: any) => setDisplayName(e.detail ?? e.target.value ?? '')}
                onKeyDown={(e: any) => e.key === 'Enter' && handleLogin()}
              />
            </div>
          )}
        </IgrCardContent>

        <IgrDivider />

        <IgrCardActions>
          {showNameInput ? (
            <>
              <IgrButton slot="start" variant="flat" onClick={() => { setShowNameInput(false); setSelectedProvider(null); }}>
                <span>Back</span>
              </IgrButton>
              <IgrButton slot="end" variant="contained" onClick={handleLogin}>
                <span>Enter the Game</span>
              </IgrButton>
            </>
          ) : (
            <p slot="start" style={{ fontSize: '0.75rem', color: '#666', lineHeight: 1.5 }}>
              Your profile and match data are stored locally.
            </p>
          )}
        </IgrCardActions>
      </IgrCard>
    </div>
  );
}
