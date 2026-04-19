import { Outlet } from "react-router-dom";
import Navbar from '../components/navbar/Navbar';

export default function App() {
  return (
    <>
      <Navbar />
      <main style={{ minHeight: 'calc(100vh - 60px)' }}>
        <Outlet />
      </main>
    </>
  );
}
