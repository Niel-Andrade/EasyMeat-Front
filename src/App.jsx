// ==========================================================
// EASY MEAT — App Root
// ==========================================================
// Provider global de autenticação + Router + layout
// (header + main + footer).
// ==========================================================

import { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import AppRoutes from './routes/AppRoutes.jsx';
import Header from './components/Header/Header.jsx';
import Footer from './components/Footer/Footer.jsx';

// Página nova sempre abre no topo. Trocar só os filtros da
// listagem não mexe na rolagem, porque o caminho continua o mesmo.
function VoltarAoTopo() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <VoltarAoTopo />
        <Header />
        <AppRoutes />
        <Footer />
      </AuthProvider>
    </BrowserRouter>
  );
}
