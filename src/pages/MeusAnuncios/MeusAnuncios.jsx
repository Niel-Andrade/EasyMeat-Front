// ==========================================================
// EASY MEAT — Meus Anúncios
// ==========================================================

import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as usuarioService from '../../services/usuarioService.js';
import * as anuncioService from '../../services/anuncioService.js';
import { STATUS_ANUNCIO, CATEGORIAS } from '../../utils/constants.js';
import { formatarMoeda, formatarQuantidade, siglaUnidade } from '../../utils/formatters.js';
import Loading from '../../components/Loading/Loading.jsx';
import ErrorState from '../../components/ErrorState/ErrorState.jsx';
import EmptyState from '../../components/EmptyState/EmptyState.jsx';
import Button from '../../components/Button/Button.jsx';
import Modal from '../../components/Modal/Modal.jsx';
import './MeusAnuncios.css';

export default function MeusAnuncios() {
  const [searchParams] = useSearchParams();
  const filtroStatus = searchParams.get('status');
  const filtroDestaque = searchParams.get('destaque') === 'true';
  const [anuncios, setAnuncios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);
  const [excluindo, setExcluindo] = useState(null);
  const [modalExcluir, setModalExcluir] = useState(null);
  const [destacando, setDestacando] = useState(null);
  const [alterandoStatus, setAlterandoStatus] = useState(null);
  const [erroAcao, setErroAcao] = useState(null);

  const carregar = async () => {
    setLoading(true);
    setErro(null);
    try {
      const dados = await usuarioService.listarMeusAnuncios();
      const lista = Array.isArray(dados) ? dados : (dados.items || dados.anuncios || []);
      setAnuncios(lista);
    } catch (e) {
      setErro(e.message || 'Erro ao carregar seus anúncios.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const acaoEmAndamento = Boolean(excluindo || destacando || alterandoStatus);

  const confirmarExcluir = async () => {
    if (!modalExcluir || acaoEmAndamento) return;
    setExcluindo(modalExcluir.id);
    setErroAcao(null);
    try {
      await anuncioService.excluirAnuncio(modalExcluir.id);
      setAnuncios((lista) => lista.filter((a) => a.id !== modalExcluir.id));
      setModalExcluir(null);
    } catch (e) {
      setErroAcao(e.message || 'Não foi possível excluir o anúncio.');
    } finally {
      setExcluindo(null);
    }
  };

  const handleDestaque = async (id, destaque) => {
    if (acaoEmAndamento) return;
    setDestacando(id);
    setErroAcao(null);
    try {
      await anuncioService.alterarDestaque(id, destaque);
      setAnuncios((lista) => lista.map((a) => (a.id === id ? { ...a, destaque } : a)));
    } catch (e) {
      setErroAcao(e.message || 'Não foi possível alterar o destaque do anúncio.');
    } finally {
      setDestacando(null);
    }
  };

  const handleAlterarStatus = async (id, status) => {
    if (acaoEmAndamento) return;
    setAlterandoStatus(`${id}-${status}`);
    setErroAcao(null);
    try {
      await anuncioService.alterarStatusAnuncio(id, status);
      setAnuncios((lista) => lista.map((a) => (a.id === id ? { ...a, status } : a)));
    } catch (e) {
      setErroAcao(e.message || 'Não foi possível mudar o status do anúncio.');
    } finally {
      setAlterandoStatus(null);
    }
  };

  const anunciosFiltrados = anuncios.filter((a) => {
    if (filtroStatus && (a.status || 'ATIVO') !== filtroStatus) return false;
    if (filtroDestaque && !a.destaque) return false;
    return true;
  });

  return (
    <main className="meus-anuncios-page">
      <div className="container">
        <header className="meus-anuncios-page__cabecalho">
          <div>
            <h1>Meus anúncios</h1>
            <p>Gerencie todos os produtos que você publicou.</p>
          </div>
          <Link to="/novo-anuncio" className="btn btn--primary btn--md">
            + Novo anúncio
          </Link>
        </header>

        {erroAcao && (
          <div className="meus-anuncios-page__erro-acao" role="alert">
            {erroAcao}
          </div>
        )}

        {(filtroStatus || filtroDestaque) && !loading && !erro && (
          <div className="meus-anuncios-page__filtro">
            <span>
              Mostrando: {filtroDestaque ? 'Em destaque' : STATUS_ANUNCIO[filtroStatus]?.label || filtroStatus}
            </span>
            <Link to="/meus-anuncios" aria-label="Limpar filtro">✕</Link>
          </div>
        )}

        {loading ? (
          <Loading texto="Carregando seus anúncios..." />
        ) : erro ? (
          <ErrorState mensagem={erro} onRetry={carregar} />
        ) : anunciosFiltrados.length === 0 ? (
          <EmptyState
            icone={null}
            titulo={anuncios.length === 0 ? 'Você ainda não tem anúncios' : 'Nenhum anúncio aqui'}
            mensagem={anuncios.length === 0
              ? 'Crie seu primeiro anúncio e comece a receber contatos de compradores.'
              : 'Não há anúncios com esse filtro no momento.'}
            acao={anuncios.length === 0 ? (
              <Link to="/novo-anuncio" className="btn btn--primary btn--md">
                Criar meu primeiro anúncio
              </Link>
            ) : (
              <Link to="/meus-anuncios" className="btn btn--primary btn--md">
                Ver todos os anúncios
              </Link>
            )}
          />
        ) : (
          <div className="meus-anuncios-page__lista">
            {anunciosFiltrados.map((a) => {
              const categoriaLabel = CATEGORIAS.find(c => c.value === a.categoria)?.label || a.categoria;
              const statusAtual = STATUS_ANUNCIO[a.status] ? a.status : 'ATIVO';
              const statusInfo = STATUS_ANUNCIO[statusAtual];
              const unidadeSigla = siglaUnidade(a.unidade);
              return (
                <article key={a.id} className="meu-anuncio-item">
                  <Link to={`/anuncio/${a.id}`} className="meu-anuncio-item__imagem">
                    {a.imagem || (a.imagens && a.imagens[0]) ? (
                      <img src={a.imagem || a.imagens[0]} alt={a.titulo} />
                    ) : (
                      <img src="/logo.svg" alt="" aria-hidden="true" className="meu-anuncio-item__logo" />
                    )}
                  </Link>

                  <div className="meu-anuncio-item__info">
                    <div className="meu-anuncio-item__cabecalho">
                      <span className={`meu-anuncio-item__status meu-anuncio-item__status--${statusInfo.color}`}>
                        {statusInfo.label}
                      </span>
                      {a.destaque && <span className="meu-anuncio-item__destaque">Destaque</span>}
                    </div>

                    <h3 className="meu-anuncio-item__titulo">
                      <Link to={`/anuncio/${a.id}`}>{a.titulo}</Link>
                    </h3>
                    <span className="meu-anuncio-item__categoria">{categoriaLabel}</span>

                    <div className="meu-anuncio-item__detalhes">
                      <span><strong>Preço:</strong> {formatarMoeda(a.preco)}{unidadeSigla && `/${unidadeSigla}`}</span>
                      <span><strong>Qtd:</strong> {a.quantidade != null ? `${formatarQuantidade(a.quantidade)}${unidadeSigla ? ` ${unidadeSigla}` : ''}` : '-'}</span>
                      <span><strong>Local:</strong> {a.cidade}{a.estado && `, ${a.estado}`}</span>
                      {a.visualizacoes != null && <span><strong>Visualizações:</strong> {a.visualizacoes}</span>}
                    </div>
                  </div>

                  <div className="meu-anuncio-item__acoes">
                    {statusAtual === 'ATIVO' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDestaque(a.id, !a.destaque)}
                        loading={destacando === a.id}
                        disabled={acaoEmAndamento}
                      >
                        {a.destaque ? 'Tirar destaque' : 'Destacar'}
                      </Button>
                    )}

                    {statusAtual === 'ATIVO' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleAlterarStatus(a.id, 'PAUSADO')}
                        loading={alterandoStatus === `${a.id}-PAUSADO`}
                        disabled={acaoEmAndamento}
                      >
                        Pausar
                      </Button>
                    )}

                    {statusAtual === 'PAUSADO' && (
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => handleAlterarStatus(a.id, 'ATIVO')}
                        loading={alterandoStatus === `${a.id}-ATIVO`}
                        disabled={acaoEmAndamento}
                      >
                        Reativar
                      </Button>
                    )}

                    {statusAtual !== 'VENDIDO' && (
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => handleAlterarStatus(a.id, 'VENDIDO')}
                        loading={alterandoStatus === `${a.id}-VENDIDO`}
                        disabled={acaoEmAndamento}
                      >
                        Marcar vendido
                      </Button>
                    )}

                    {statusAtual === 'VENDIDO' && (
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => handleAlterarStatus(a.id, 'ATIVO')}
                        loading={alterandoStatus === `${a.id}-ATIVO`}
                        disabled={acaoEmAndamento}
                      >
                        Voltar a anunciar
                      </Button>
                    )}

                    <Link to={`/editar-anuncio/${a.id}`} className="btn btn--secondary btn--sm">
                      Editar
                    </Link>
                    <button
                      className="btn btn--danger btn--sm"
                      onClick={() => setModalExcluir(a)}
                      disabled={acaoEmAndamento}
                    >
                      Excluir
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* ============ MODAL EXCLUSÃO ============ */}
      <Modal
        aberto={Boolean(modalExcluir)}
        onFechar={() => setModalExcluir(null)}
        titulo="Excluir anúncio?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalExcluir(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={confirmarExcluir} loading={excluindo}>
              Sim, excluir
            </Button>
          </>
        }
      >
        <p>
          Você vai excluir o anúncio <strong>{modalExcluir?.titulo}</strong>.
          Esta ação não pode ser desfeita.
        </p>
      </Modal>
    </main>
  );
}
