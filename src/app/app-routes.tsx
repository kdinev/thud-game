import Home from './home/home';
import Login from './login/login';
import Profile from './profile/profile';
import GamePage from './game/game';
import LobbyPage from './lobby/lobby';
import MatchesPage from './matches/matches';
import ReplayPage from './replay/replay';

export const routes = [
  { path: '/', element: <Home />, text: 'Home' },
  { path: '/login', element: <Login />, text: 'Login' },
  { path: '/profile', element: <Profile />, text: 'Profile' },
  { path: '/play', element: <GamePage />, text: 'Play' },
  { path: '/lobby', element: <LobbyPage />, text: 'Lobby' },
  { path: '/matches', element: <MatchesPage />, text: 'Matches' },
  { path: '/replay/:id', element: <ReplayPage />, text: 'Replay' },
];
