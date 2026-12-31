// ==========================================================
// EASY MEAT — Admin Usuarios
// ==========================================================

import { useState, useEffect } from 'react';
import { listarUsuariosAdmin, alterarStatusUsuarioAdmin } from '../../services/adminService.js';
import { formatarData, formatarTelefone, removerAcentos } from '../../utils/formatters.js';
import { useAuth } from '../../hooks/useAuth.js';
import Loading from '../../components/Loading/Loading.jsx';
import ErrorState from '../../components/ErrorState/ErrorState.jsx';
import EmptyState from '../../components/EmptyState/EmptyState.jsx';
import Button from '../../components/Button/Button.jsx';
import Modal from '../../components/Modal/Modal.jsx';
import './../Admin/Admin.css';
import './AdminTabelas.css';

export default function AdminUsuarios() {
  const { usuario } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);
  const [filtro, setFiltro] = useState('');
  const [modalAlterar, setModalAlterar] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erroAcao, setErroAcao] = useState(null);

  const carregar = async () => {
    setLoading(true);
    setErro(null);
    try {
      setUsuarios(await listarUsuariosAdmin());
    } catch (e) {
      setErro(e.message || 'Erro ao carregar usuários.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const alterarStatus = async () => {
    if (!modalAlterar) return;
    if (modalAlterar.id === usuario?.id || modalAlterar.tipoUsuario === 'ADMIN') return;
    setSalvando(true);
    setErroAcao(null);
    try {
      const novoStatus = modalAlterar.status === 'BLOQUEADO' ? 'ATIVO' : 'BLOQUEADO';
      await alterarStatusUsuarioAdmin(modalAlterar.id, novoStatus);
      setModalAlterar(null);
      carregar();
    } catch (e) {
      setErroAcao(e.message || 'Não foi possível alterar o usuário.');
    } finally {
      setSalvando(false);
    }
  };

  const usuariosFiltrados = usuarios.filter((u) => {
    if (!filtro.trim()) return true;
    const busca = removerAcentos(filtro.trim());
    return (
      removerAcentos(u.nome).includes(busca) ||
      removerAcentos(u.email).includes(busca) ||
      removerAcentos(u.cidade).includes(busca)
    );
  });

  return (
    <main className="admin-page">
      <div className="container">
        <header className="admin-page__cabecalho">
          <div>
            <h1>Usuários</h1>
            <p>Gerenciar contas e status dos usuários.</p>
          </div>
          <input
            type="search"
            placeholder="Buscar por nome, e-mail ou cidade..."
            aria-label="Buscar usuários"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="admin-tabela__busca"
          />
        </header>

        {!loading && !erro && (
          <p className="admin-page__contagem">
            Mostrando {usuariosFiltrados.length} de {usuarios.length} usuários
          </p>
        )}

        {erroAcao && !modalAlterar && (
          <div className="auth-page__erro-geral" role="alert">{erroAcao}</div>
        )}

        {loading ? (
          <Loading texto="Carregando usuários..." />
        ) : erro ? (
          <ErrorState mensagem={erro} onRetry={carregar} />
        ) : usuariosFiltrados.length === 0 ? (
          <EmptyState
            icone={null}
            titulo="Nenhum usuário encontrado"
            mensagem={filtro ? 'Tente ajustar a busca.' : 'A plataforma ainda não tem usuários cadastrados.'}
          />
        ) : (
          <div className="admin-tabela__wrapper">
            <table className="admin-tabela">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Telefone</th>
                  <th>Cidade</th>
                  <th>Tipo</th>
                  <th>Status</th>
                  <th>Cadastro</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {usuariosFiltrados.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="admin-tabela__usuario">
                        <span className="admin-tabela__avatar">
                          {u.foto ? <img src={u.foto} alt="" /> : u.nome?.charAt(0)?.toUpperCase()}
                        </span>
                        <strong>{u.nome}</strong>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>{formatarTelefone(u.telefone)}</td>
                    <td>{u.cidade}{u.estado && `, ${u.estado}`}</td>
                    <td>
                      <span className={`admin-tabela__tag admin-tabela__tag--${u.tipoUsuario?.toLowerCase()}`}>
                        {u.tipoUsuario}
                      </span>
                    </td>
                    <td>
                      <span className={`admin-tabela__tag admin-tabela__tag--${(u.status || 'ATIVO').toLowerCase()}`}>
                        {u.status || 'ATIVO'}
                      </span>
                    </td>
                    <td>{formatarData(u.criadoEm)}</td>
                    <td>
                      {u.id === usuario?.id ? (
                        <span className="admin-tabela__sem-acao">Você</span>
                      ) : u.tipoUsuario === 'ADMIN' ? (
                        <span className="admin-tabela__sem-acao">Administrador</span>
                      ) : (
                        <Button
                          size="sm"
                          variant={u.status === 'BLOQUEADO' ? 'success' : 'danger'}
                          onClick={() => setModalAlterar(u)}
                        >
                          {u.status === 'BLOQUEADO' ? 'Ativar' : 'Bloquear'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        aberto={Boolean(modalAlterar)}
        onFechar={() => setModalAlterar(null)}
        titulo={modalAlterar?.status === 'BLOQUEADO' ? 'Ativar usuário?' : 'Bloquear usuário?'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalAlterar(null)}>Cancelar</Button>
            <Button
              variant={modalAlterar?.status === 'BLOQUEADO' ? 'success' : 'danger'}
              onClick={alterarStatus}
              loading={salvando}
            >
              Confirmar
            </Button>
          </>
        }
      >
        <p>
          Você está prestes a {modalAlterar?.status === 'BLOQUEADO' ? 'reativar' : 'bloquear'} a conta de{' '}
          <strong>{modalAlterar?.nome}</strong>.
        </p>
        {erroAcao && <p role="alert" style={{ color: 'var(--color-error)' }}>{erroAcao}</p>}
      </Modal>
    </main>
  );
}
