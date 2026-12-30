// ==========================================================
// EASY MEAT — Componente de proteção de rotas
// ==========================================================
// Redireciona para /login se não autenticado.
// Redireciona para / se autenticado mas sem permissão de admin.
// ==========================================================

import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import Loading from '../Loading/Loading.jsx';

/**
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @param {boolean} [props.admin] - se true, exige tipo ADMIN
 * @param {boolean} [props.vendedor] - se true, exige tipo VENDEDOR
 */
export default function ProtectedRoute({ children, admin = false, vendedor = false }) {
  const { usuario, carregando } = useAuth();
  const location = useLocation();

  // Aguarda verificação inicial da sessão
  if (carregando) {
    return (
      <div style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Loading texto="Verificando sessão..." />
      </div>
    );
  }

  // Não autenticado → login (preservando rota pretendida)
  if (!usuario) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logado, mas sem permissão para esta área: explica em vez de
  // jogar a pessoa para a inicial sem dizer o motivo.
  const semPermissao =
    (admin && usuario.tipoUsuario !== 'ADMIN') ||
    (vendedor && !['VENDEDOR', 'ADMIN'].includes(usuario.tipoUsuario));

  if (semPermissao) {
    return (
      <main style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        textAlign: 'center',
        padding: '24px',
      }}>
        <h1>Esta área é {admin ? 'da administração' : 'para vendedores'}</h1>
        <p>
          Sua conta é de {usuario.tipoUsuario === 'COMPRADOR' ? 'comprador' : 'vendedor'},
          por isso esta página não abre para você.
        </p>
        <p>
          <Link to="/anuncios">Ver produtos</Link>
          {' · '}
          <Link to="/perfil">Meu perfil</Link>
          {!admin && (
            <>
              {' · '}
              <Link to="/premium">Conhecer os planos de vendedor</Link>
            </>
          )}
        </p>
      </main>
    );
  }

  return children;
}
