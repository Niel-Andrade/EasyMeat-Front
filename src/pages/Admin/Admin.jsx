// ==========================================================
// EASY MEAT — Painel Administrativo (dashboard)
// ==========================================================

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listarUsuariosAdmin, listarAnunciosAdmin, listarBannersAdmin } from '../../services/adminService.js';
import Loading from '../../components/Loading/Loading.jsx';
import ErrorState from '../../components/ErrorState/ErrorState.jsx';
import './Admin.css';


function Icone({ nome }) {
  const desenhos = {
    pessoas: <><circle cx="9" cy="8" r="3.5" /><path d="M3 20c1-3.5 3.5-5 6-5s5 1.5 6 5" /><path d="M16 5.5a3.5 3.5 0 0 1 0 6M18.5 15.5c1.4.7 2.3 2 2.8 4" /></>,
    caixa: <><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" /><path d="M3 8l9 5 9-5" /><path d="M12 13v8" /></>,
    estrela: <path d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.8L12 3z" />,
    megafone: <><path d="M3 11v3l4 1 2 6h2l-1.8-6L21 18V5L7 10H3z" /><path d="M7 10v5" /></>,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {desenhos[nome]}
    </svg>
  );
}

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);

  const carregar = async () => {
    setLoading(true);
    setErro(null);
    try {
      // Stats agregadas a partir de endpoints existentes.
      // O back-end pode expor um endpoint consolidado /admin/stats também.
      const [usuariosArr, anunciosArr, bannersArr] = await Promise.all([
        listarUsuariosAdmin(),
        listarAnunciosAdmin(),
        listarBannersAdmin(),
      ]);

      setStats({
        usuarios: usuariosArr.length,
        anuncios: anunciosArr.length,
        destaques: anunciosArr.filter((a) => a.destaque).length,
        banners: bannersArr.filter((b) => b.ativo).length,
      });
    } catch (e) {
      setErro(e.message || 'Erro ao carregar indicadores.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  return (
    <main className="admin-page">
      <div className="container">
        <header className="admin-page__cabecalho">
          <div>
            <h1>Painel Administrativo</h1>
            <p>Visão geral da plataforma.</p>
          </div>
        </header>

        {loading ? (
          <Loading texto="Carregando indicadores..." />
        ) : erro ? (
          <ErrorState mensagem={erro} onRetry={carregar} />
        ) : (
          <>
            <section className="admin-page__stats">
              <div className="admin-page__stat">
                <span className="admin-page__stat-icone"><Icone nome="pessoas" /></span>
                <div>
                  <strong>{stats?.usuarios || 0}</strong>
                  <span>Usuários</span>
                </div>
              </div>
              <div className="admin-page__stat">
                <span className="admin-page__stat-icone"><Icone nome="caixa" /></span>
                <div>
                  <strong>{stats?.anuncios || 0}</strong>
                  <span>Anúncios</span>
                </div>
              </div>
              <div className="admin-page__stat">
                <span className="admin-page__stat-icone"><Icone nome="estrela" /></span>
                <div>
                  <strong>{stats?.destaques || 0}</strong>
                  <span>Em destaque</span>
                </div>
              </div>
              <div className="admin-page__stat">
                <span className="admin-page__stat-icone"><Icone nome="megafone" /></span>
                <div>
                  <strong>{stats?.banners || 0}</strong>
                  <span>Banners ativos</span>
                </div>
              </div>
            </section>

            <section className="admin-page__atalhos">
              <h2>Gerenciar plataforma</h2>
              <div className="admin-page__atalhos-grid">
                <Link to="/admin/usuarios" className="admin-page__atalho">
                  <span className="admin-page__atalho-icone"><Icone nome="pessoas" /></span>
                  <strong>Usuários</strong>
                  <small>Gerenciar contas e status</small>
                  <span className="admin-page__atalho-seta" aria-hidden="true">→</span>
                </Link>
                <Link to="/admin/anuncios" className="admin-page__atalho">
                  <span className="admin-page__atalho-icone"><Icone nome="caixa" /></span>
                  <strong>Anúncios</strong>
                  <small>Destacar ou remover anúncios</small>
                  <span className="admin-page__atalho-seta" aria-hidden="true">→</span>
                </Link>
                <Link to="/admin/banners" className="admin-page__atalho">
                  <span className="admin-page__atalho-icone"><Icone nome="megafone" /></span>
                  <strong>Banners</strong>
                  <small>Criar, editar e gerenciar banners</small>
                  <span className="admin-page__atalho-seta" aria-hidden="true">→</span>
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
