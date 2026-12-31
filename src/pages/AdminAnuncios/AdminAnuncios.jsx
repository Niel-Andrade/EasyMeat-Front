// ==========================================================
// EASY MEAT — Admin Anúncios
// ==========================================================

import { useState, useEffect } from 'react';
import { listarAnunciosAdmin, removerAnuncioAdmin, alternarDestaqueAdmin } from '../../services/adminService.js';
import { CATEGORIAS, STATUS_ANUNCIO } from '../../utils/constants.js';
import { formatarMoeda, formatarData, removerAcentos } from '../../utils/formatters.js';
import Loading from '../../components/Loading/Loading.jsx';
import ErrorState from '../../components/ErrorState/ErrorState.jsx';
import EmptyState from '../../components/EmptyState/EmptyState.jsx';
import Button from '../../components/Button/Button.jsx';
import Modal from '../../components/Modal/Modal.jsx';
import './../Admin/Admin.css';
import './../AdminUsuarios/AdminTabelas.css';

export default function AdminAnuncios() {
  const [anuncios, setAnuncios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);
  const [filtro, setFiltro] = useState('');
  const [modalRemover, setModalRemover] = useState(null);
  const [removendo, setRemovendo] = useState(false);
  const [destacando, setDestacando] = useState(null);
  const [erroAcao, setErroAcao] = useState(null);

  const carregar = async () => {
    setLoading(true);
    setErro(null);
    try {
      setAnuncios(await listarAnunciosAdmin());
    } catch (e) {
      setErro(e.message || 'Erro ao carregar anúncios.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const confirmarRemover = async () => {
    if (!modalRemover) return;
    setRemovendo(true);
    setErroAcao(null);
    try {
      await removerAnuncioAdmin(modalRemover.id);
      setModalRemover(null);
      carregar();
    } catch (e) {
      setErroAcao(e.message || 'Não foi possível remover o anúncio.');
    } finally {
      setRemovendo(false);
    }
  };

  const toggleDestaque = async (anuncio) => {
    setDestacando(anuncio.id);
    setErroAcao(null);
    try {
      await alternarDestaqueAdmin(anuncio.id, !anuncio.destaque);
      carregar();
    } catch (e) {
      setErroAcao(e.message || 'Não foi possível alterar o destaque.');
    } finally {
      setDestacando(null);
    }
  };

  const filtrados = anuncios.filter((a) => {
    if (!filtro.trim()) return true;
    const b = removerAcentos(filtro.trim());
    const categoria = CATEGORIAS.find((c) => c.value === a.categoria)?.label || a.categoria;
    return (
      removerAcentos(a.titulo).includes(b) ||
      removerAcentos(a.vendedor?.nome).includes(b) ||
      removerAcentos(categoria).includes(b)
    );
  });

  return (
    <main className="admin-page">
      <div className="container">
        <header className="admin-page__cabecalho">
          <div>
            <h1>Anúncios</h1>
            <p>Gerenciar todos os anúncios da plataforma.</p>
          </div>
          <input
            type="search"
            placeholder="Buscar por título, vendedor ou categoria..."
            aria-label="Buscar anúncios"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="admin-tabela__busca"
          />
        </header>

        {!loading && !erro && (
          <p className="admin-page__contagem">
            Mostrando {filtrados.length} de {anuncios.length} anúncios
          </p>
        )}

        {erroAcao && !modalRemover && (
          <div className="auth-page__erro-geral" role="alert">{erroAcao}</div>
        )}

        {loading ? (
          <Loading texto="Carregando anúncios..." />
        ) : erro ? (
          <ErrorState mensagem={erro} onRetry={carregar} />
        ) : filtrados.length === 0 ? (
          <EmptyState
            icone={null}
            titulo="Nenhum anúncio encontrado"
            mensagem={filtro ? 'Tente ajustar a busca.' : 'A plataforma ainda não tem anúncios publicados.'}
          />
        ) : (
          <div className="admin-tabela__wrapper">
            <table className="admin-tabela">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Vendedor</th>
                  <th>Categoria</th>
                  <th>Preço</th>
                  <th>Status</th>
                  <th>Publicação</th>
                  <th>Destaque</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((a) => {
                  const cat = CATEGORIAS.find((c) => c.value === a.categoria)?.label || a.categoria;
                  return (
                    <tr key={a.id}>
                      <td>
                        <strong>{a.titulo}</strong>
                        <br />
                        <small style={{ color: 'var(--color-text-muted)' }}>
                          #{a.id} · {a.cidade}{a.estado && `, ${a.estado}`}
                        </small>
                      </td>
                      <td>{a.vendedor?.nome || '-'}</td>
                      <td>{cat}</td>
                      <td><strong>{Number(a.preco) > 0 ? formatarMoeda(a.preco) : 'Preço a combinar'}</strong></td>
                      <td>
                        <span className={`admin-tabela__tag admin-tabela__tag--${(STATUS_ANUNCIO[a.status]?.color) || 'info'}`}>
                          {STATUS_ANUNCIO[a.status]?.label || a.status || 'ATIVO'}
                        </span>
                      </td>
                      <td>{formatarData(a.criadoEm)}</td>
                      <td>
                        <Button
                          size="sm"
                          variant={a.destaque ? 'success' : 'ghost'}
                          onClick={() => toggleDestaque(a)}
                          loading={destacando === a.id}
                        >
                          {a.destaque ? 'Tirar destaque' : 'Destacar'}
                        </Button>
                      </td>
                      <td>
                        <Button size="sm" variant="danger" onClick={() => setModalRemover(a)}>
                          Remover
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        aberto={Boolean(modalRemover)}
        onFechar={() => setModalRemover(null)}
        titulo="Remover anúncio?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalRemover(null)}>Cancelar</Button>
            <Button variant="danger" onClick={confirmarRemover} loading={removendo}>Sim, remover</Button>
          </>
        }
      >
        <p>
          O anúncio <strong>{modalRemover?.titulo}</strong> será removido permanentemente.
        </p>
        {erroAcao && <p role="alert" style={{ color: 'var(--color-error)' }}>{erroAcao}</p>}
      </Modal>
    </main>
  );
}
