// ==========================================================
// EASY MEAT — Header (Navbar)
// ==========================================================
// Modificações aplicadas:
//  - 3.1 / 4.1 Logo minimalista (componente <Logo />)
//  - 5.1 Removido botão "Criar conta" duplicado no header
//        (aqui só autenticado vê login ou conta)
//  - Início e Produtos para todos; vendedor vê Novo anúncio
// ==========================================================

import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import Logo from '../Logo/Logo.jsx';
import './Header.css';

export default function Header() {
  const { usuario, logout, estaAutenticado, isVendedor, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);
  const [userMenuAberto, setUserMenuAberto] = useState(false);
  const userMenuRef = useRef(null);
  const headerRef = useRef(null);

  const fecharMenus = () => {
    setMenuAberto(false);
    setUserMenuAberto(false);
  };

  // Ao trocar de página, nenhum menu pode continuar aberto por cima dela.
  useEffect(() => {
    fecharMenus();
  }, [location.pathname, location.search]);

  // Os menus também fecham ao clicar fora deles ou apertar Esc.
  useEffect(() => {
    if (!menuAberto && !userMenuAberto) return undefined;

    const fecharAoClicarFora = (event) => {
      if (menuAberto && !headerRef.current?.contains(event.target)) {
        fecharMenus();
        return;
      }

      if (!userMenuRef.current?.contains(event.target)) {
        setUserMenuAberto(false);
      }
    };

    const fecharComEsc = (event) => {
      if (event.key === 'Escape') fecharMenus();
    };

    document.addEventListener('mousedown', fecharAoClicarFora);
    document.addEventListener('keydown', fecharComEsc);
    return () => {
      document.removeEventListener('mousedown', fecharAoClicarFora);
      document.removeEventListener('keydown', fecharComEsc);
    };
  }, [menuAberto, userMenuAberto]);

  const handleLogout = async () => {
    fecharMenus();
    await logout();
    navigate('/');
  };

  const links = [
    { to: '/', label: 'Início' },
    { to: '/anuncios', label: 'Produtos' },
    ...(isVendedor || isAdmin
      ? [{ to: '/novo-anuncio', label: '+ Novo anúncio', destaque: true }]
      : []),
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="header" ref={headerRef}>
      <div className="container header__container">
        {/* 3.1 / 4.1 — Logo minimalista */}
        <Link to="/" className="header__logo" onClick={fecharMenus}>
          <Logo size="sm" />
        </Link>

        {/* Botão mobile */}
        <button
          className="header__menu-btn"
          onClick={() => setMenuAberto(!menuAberto)}
          aria-label="Abrir menu"
          aria-expanded={menuAberto}
        >
          {menuAberto ? '✕' : '☰'}
        </button>

        {/* Navegação */}
        <nav className={`header__nav ${menuAberto ? 'header__nav--aberto' : ''}`}>
          <ul className="header__links">
            {links.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`header__link ${link.destaque ? 'header__link--destaque' : ''} ${isActive(link.to) ? 'header__link--active' : ''}`}
                  onClick={fecharMenus}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Ações do usuário */}
          <div className="header__acoes">
            {estaAutenticado ? (
              <div className="header__user-menu" ref={userMenuRef}>
                <button
                  className="header__user-btn"
                  onClick={() => setUserMenuAberto(!userMenuAberto)}
                  aria-expanded={userMenuAberto}
                >
                  <span className="header__user-avatar" aria-hidden="true">
                    {usuario?.foto
                      ? <img src={usuario.foto} alt="" />
                      : (usuario?.nome?.charAt(0)?.toUpperCase() || '👤')}
                  </span>
                  <span className="header__user-nome">
                    {usuario?.nome?.split(' ')[0] || 'Conta'}
                  </span>
                  <span className="header__user-seta" aria-hidden="true">▾</span>
                </button>
                {userMenuAberto && (
                  <div className="header__dropdown" role="menu">
                    <div className="header__dropdown-info">
                      <strong>{usuario?.nome}</strong>
                      <span>{usuario?.email}</span>
                      <span className="header__dropdown-tipo">
                        {usuario?.tipoUsuario === 'ADMIN' && 'Administrador'}
                        {usuario?.tipoUsuario === 'VENDEDOR' && 'Vendedor'}
                        {usuario?.tipoUsuario === 'COMPRADOR' && 'Comprador'}
                      </span>
                    </div>
                    <Link to="/perfil" className="header__dropdown-item" onClick={fecharMenus}>
                      👤 Meu perfil
                    </Link>
                    <Link to="/perfil/senha" className="header__dropdown-item" onClick={fecharMenus}>
                      🔑 Alterar senha
                    </Link>
                    {(isVendedor || isAdmin) && (
                      <Link to="/meus-anuncios" className="header__dropdown-item" onClick={fecharMenus}>
                        📦 Meus anúncios
                      </Link>
                    )}
                    {(isVendedor || isAdmin) && (
                      <Link to="/dashboard" className="header__dropdown-item" onClick={fecharMenus}>
                        📊 Dashboard
                      </Link>
                    )}
                    {isAdmin && (
                      <Link to="/admin" className="header__dropdown-item" onClick={fecharMenus}>
                        🛠 Administração
                      </Link>
                    )}
                    <Link to="/premium" className="header__dropdown-item" onClick={fecharMenus}>
                      ⭐ Premium
                    </Link>
                    <button onClick={handleLogout} className="header__dropdown-item header__dropdown-item--sair">
                      🚪 Sair
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* 5.1 — Visitante vê Login e Criar conta */}
                <Link to="/login" className="header__btn header__btn--ghost" onClick={fecharMenus}>
                  Entrar
                </Link>
                <Link to="/cadastro" className="header__btn header__btn--primary" onClick={fecharMenus}>
                  Criar conta
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
