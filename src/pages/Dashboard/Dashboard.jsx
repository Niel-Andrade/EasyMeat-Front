import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import * as usuarioService from '../../services/usuarioService.js';
import { STATUS_ANUNCIO } from '../../utils/constants.js';
import { formatarMoeda } from '../../utils/formatters.js';
import Loading from '../../components/Loading/Loading.jsx';
import ErrorState from '../../components/ErrorState/ErrorState.jsx';
import './Dashboard.css';

function Icone({ nome }) {
  const desenhos = {
    caixa: <><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" /><path d="M3 8l9 5 9-5" /><path d="M12 13v8" /></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="M8.5 12.5l2.5 2.5 5-5" /></>,
    pausa: <><circle cx="12" cy="12" r="9" /><path d="M10 9v6M14 9v6" /></>,
    estrela: <path d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.8L12 3z" />,
    olho: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" /><circle cx="12" cy="12" r="3" /></>,
    etiqueta: <><path d="M20 13l-7 7-9-9V4h7l9 9z" /><circle cx="7.5" cy="7.5" r="1" /></>,
    mais: <><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>,
    lista: <><path d="M8 6h13M8 12h13M8 18h13" /><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" /></>,
    perfil: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {desenhos[nome]}
    </svg>
  );
}

export default function Dashboard() {
  const { usuario } = useAuth();
  const [anuncios, setAnuncios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);

  const carregar = async () => {
    setLoading(true);
    setErro(null);
    try {
      const dados = await usuarioService.listarMeusAnuncios();
      const lista = Array.isArray(dados) ? dados : (dados.items || dados.anuncios || []);
      setAnuncios(lista);
    } catch (e) {
      setErro(e.message || 'Erro ao carregar seus dados.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const totais = {
    total: anuncios.length,
    ativos: anuncios.filter((a) => a.status === 'ATIVO' || !a.status).length,
    pausados: anuncios.filter((a) => a.status === 'PAUSADO').length,
    vendidos: anuncios.filter((a) => a.status === 'VENDIDO').length,
    destaque: anuncios.filter((a) => a.destaque).length,
    visualizacoes: anuncios.reduce((acc, a) => acc + (a.visualizacoes || 0), 0),
  };

  const indicadores = [
    { icone: 'caixa', titulo: 'Total de anúncios', valor: totais.total, to: '/meus-anuncios' },
    { icone: 'check', titulo: 'Anúncios ativos', valor: totais.ativos, to: '/meus-anuncios?status=ATIVO' },
    { icone: 'pausa', titulo: 'Pausados', valor: totais.pausados, to: '/meus-anuncios?status=PAUSADO' },
    { icone: 'estrela', titulo: 'Em destaque', valor: totais.destaque, to: '/meus-anuncios?destaque=true' },
    { icone: 'olho', titulo: 'Visualizações', valor: totais.visualizacoes, to: '/meus-anuncios' },
    { icone: 'etiqueta', titulo: 'Vendidos', valor: totais.vendidos, to: '/meus-anuncios?status=VENDIDO' },
  ];

  const atalhos = [
    { icone: 'mais', titulo: 'Publicar novo anúncio', texto: 'Cadastre um novo produto', to: '/novo-anuncio' },
    { icone: 'lista', titulo: 'Gerenciar anúncios', texto: 'Edite, pause ou exclua produtos', to: '/meus-anuncios' },
    { icone: 'estrela', titulo: 'Planos de destaque', texto: 'Destaque seus produtos', to: '/premium' },
    { icone: 'perfil', titulo: 'Meu perfil', texto: 'Mantenha seus dados atualizados', to: '/perfil' },
  ];

  return (
    <main className="dashboard-page">
      <div className="container">
        <header className="dashboard-page__cabecalho">
          <div>
            <h1>Olá, {usuario?.nome?.split(' ')[0]}</h1>
            <p>Acompanhe seus anúncios em um só lugar.</p>
          </div>
          <Link to="/novo-anuncio" className="btn btn--primary btn--md">
            + Novo anúncio
          </Link>
        </header>

        {loading ? (
          <Loading texto="Carregando indicadores..." />
        ) : erro ? (
          <ErrorState mensagem={erro} onRetry={carregar} />
        ) : (
          <>
            <section className="dashboard-page__cards">
              {indicadores.map((item) => (
                <Link key={item.titulo} to={item.to} className="dashboard-page__card">
                  <span className="dashboard-page__card-icone">
                    <Icone nome={item.icone} />
                  </span>
                  <span>
                    <span className="dashboard-page__card-titulo">{item.titulo}</span>
                    <strong className="dashboard-page__card-valor">{item.valor}</strong>
                  </span>
                </Link>
              ))}
            </section>

            {anuncios.length > 0 && (
              <section className="dashboard-page__recentes">
                <div className="dashboard-page__secao-cabecalho">
                  <h2>Anúncios recentes</h2>
                  <Link to="/meus-anuncios">Ver todos</Link>
                </div>
                <ul className="dashboard-page__recentes-lista">
                  {[...anuncios].sort((a, b) => new Date(b.criadoEm || b.createdAt || 0) - new Date(a.criadoEm || a.createdAt || 0)).slice(0, 5).map((a) => (
                    <li key={a.id}>
                      <Link to={`/anuncio/${a.id}`} className="dashboard-page__recente">
                        <span className="dashboard-page__recente-titulo">{a.titulo}</span>
                        <span className="dashboard-page__recente-status">
                          {STATUS_ANUNCIO[a.status]?.label || 'Ativo'}
                          {a.destaque ? ' · Destaque' : ''}
                        </span>
                        <strong>{formatarMoeda(a.preco)}</strong>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="dashboard-page__atalhos">
              <h2>Ações rápidas</h2>
              <div className="dashboard-page__atalhos-grid">
                {atalhos.map((item) => (
                  <Link key={item.titulo} to={item.to} className="dashboard-page__atalho">
                    <span className="dashboard-page__atalho-icone">
                      <Icone nome={item.icone} />
                    </span>
                    <span className="dashboard-page__atalho-texto">
                      <strong>{item.titulo}</strong>
                      <small>{item.texto}</small>
                    </span>
                    <span className="dashboard-page__atalho-seta" aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
