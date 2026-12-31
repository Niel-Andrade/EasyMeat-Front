// ==========================================================
// EASY MEAT — Detalhes do Anúncio
// ==========================================================

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as anuncioService from '../../services/anuncioService.js';
import {
  formatarMoeda,
  formatarQuantidade,
  formatarTelefone,
  siglaUnidade,
  dataRelativa,
} from '../../utils/formatters.js';
import { CATEGORIAS, STATUS_ANUNCIO } from '../../utils/constants.js';
import { linkTelefone, linkWhatsApp } from '../../utils/whatsapp.js';
import Loading from '../../components/Loading/Loading.jsx';
import ErrorState from '../../components/ErrorState/ErrorState.jsx';
import EmptyState from '../../components/EmptyState/EmptyState.jsx';
import Button from '../../components/Button/Button.jsx';
import Logo from '../../components/Logo/Logo.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import './DetalhesAnuncio.css';

function Icone({ children }) {
  return (
    <svg className="detalhes-page__icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const IconeOlho = () => (
  <Icone><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></Icone>
);
const IconeCalendario = () => (
  <Icone><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></Icone>
);
const IconeLocal = () => (
  <Icone><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></Icone>
);
const IconeTelefone = () => (
  <Icone><path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" /></Icone>
);
const IconeWhatsApp = () => (
  <svg className="detalhes-page__whatsapp-icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5Z" />
    <path d="M9 8.5c.3 2.8 3.7 6.2 6.5 6.5l1-2-2.8-1.2-1 .8a8.6 8.6 0 0 1-2.3-2.3l.8-1L10 6.5 9 8.5Z" fill="currentColor" stroke="none" />
  </svg>
);

export default function DetalhesAnuncio() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const [anuncio, setAnuncio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);
  const [imagemAtiva, setImagemAtiva] = useState(0);
  const [imagemQuebrada, setImagemQuebrada] = useState(false);

  useEffect(() => {
    let cancelado = false;
    setImagemAtiva(0);
    setImagemQuebrada(false);
    async function carregar() {
      setLoading(true);
      setErro(null);
      try {
        const dados = await anuncioService.buscarAnuncio(id);
        if (!cancelado) setAnuncio(dados);
      } catch (e) {
        if (!cancelado) setErro(e.message || 'Erro ao carregar anúncio.');
      } finally {
        if (!cancelado) setLoading(false);
      }
    }
    carregar();
    return () => { cancelado = true; };
  }, [id]);

  if (loading) {
    return (
      <main className="detalhes-page">
        <div className="container">
          <Loading texto="Carregando detalhes do produto..." />
        </div>
      </main>
    );
  }

  if (erro) {
    return (
      <main className="detalhes-page">
        <div className="container">
          <Link to="/anuncios" className="detalhes-page__voltar">← Voltar para produtos</Link>
          <ErrorState titulo="Não foi possível carregar o anúncio" mensagem={erro} onRetry={() => window.location.reload()} />
        </div>
      </main>
    );
  }

  if (!anuncio) {
    return (
      <main className="detalhes-page">
        <div className="container">
          <EmptyState
            titulo="Anúncio indisponível"
            mensagem="Este produto pode ter sido removido pelo vendedor."
            acao={<Link to="/anuncios" className="btn btn--ghost btn--md">Ver outros produtos</Link>}
          />
        </div>
      </main>
    );
  }

  const {
    titulo, descricao, categoria, preco, quantidade, unidade, imagens, imagem,
    cidade, estado, destaque, status, criadoEm, visualizacoes, vendedor,
  } = anuncio;

  const unidadeSigla = siglaUnidade(unidade);
  const precoValido = Number(preco) > 0;
  const precoTexto = precoValido
    ? `por ${formatarMoeda(preco)}${unidadeSigla ? `/${unidadeSigla}` : ''}`
    : 'com preço a combinar';
  const quantidadeTexto = Number(quantidade) > 0
    ? `${formatarQuantidade(quantidade)}${unidadeSigla ? ` ${unidadeSigla}` : ''}`
    : '';
  const anuncioAtivo = !status || status === 'ATIVO';
  const anuncioVendido = status === 'VENDIDO';
  // Vendido continua recebendo contato para o vendedor enxergar a procura;
  // pausado é o vendedor pedindo uma pausa, então o contato trava.
  const podeContatar = anuncioAtivo || anuncioVendido;
  const statusLabel = STATUS_ANUNCIO[status]?.label;

  // Contato direto com o vendedor pelo WhatsApp, já identificando o produto.
  const mensagemWhatsApp = anuncioVendido
    ? `Olá! Vi que seu anúncio de ${titulo} ${precoTexto} no EasyMeat já foi vendido. Você pretende ter de novo ou tem algo parecido?`
    : `Olá! Vi seu anúncio de ${titulo} ${precoTexto} no EasyMeat${quantidadeTexto ? ` (quantidade disponível: ${quantidadeTexto})` : ''} e tenho interesse. Ainda está disponível?`;
  const contatoWhatsApp = podeContatar
    ? linkWhatsApp(vendedor?.telefone, mensagemWhatsApp)
    : null;
  const contatoTelefone = podeContatar ? linkTelefone(vendedor?.telefone) : null;

  const listaImagens = imagens?.length ? imagens : (imagem ? [imagem] : []);
  const categoriaLabel = CATEGORIAS.find((c) => c.value === categoria)?.label || 'Categoria não informada';
  const ehDono = Boolean(usuario && vendedor && String(usuario.id) === String(vendedor.id));
  const localizacao = [cidade, estado].filter(Boolean).join(', ');
  const imagemExibida = listaImagens[imagemAtiva];

  return (
    <main className="detalhes-page">
      <div className="container detalhes-page__container">
        <Link to="/anuncios" className="detalhes-page__voltar">
          ← Voltar para produtos
        </Link>

        <div className="detalhes-page__layout">
          {/* ============ GALERIA ============ */}
          <div className="detalhes-page__galeria">
            <div className="detalhes-page__imagem-principal">
              {imagemExibida && !imagemQuebrada ? (
                <img src={imagemExibida} alt={titulo} onError={() => setImagemQuebrada(true)} />
              ) : (
                <div className="detalhes-page__sem-imagem">
                  <Logo variant="icon" size="lg" />
                  <span>Sem imagem disponível</span>
                </div>
              )}
              {destaque && (
                <span className="detalhes-page__selo-premium">Destaque Premium</span>
              )}
              {listaImagens.length > 1 && (
                <>
                  <button type="button" className="detalhes-page__foto-btn detalhes-page__foto-btn--anterior" aria-label="Foto anterior" onClick={() => { setImagemQuebrada(false); setImagemAtiva((i) => (i - 1 + listaImagens.length) % listaImagens.length); }}>‹</button>
                  <button type="button" className="detalhes-page__foto-btn detalhes-page__foto-btn--proxima" aria-label="Próxima foto" onClick={() => { setImagemQuebrada(false); setImagemAtiva((i) => (i + 1) % listaImagens.length); }}>›</button>
                  <span className="detalhes-page__foto-contador">{imagemAtiva + 1} de {listaImagens.length}</span>
                </>
              )}
            </div>

            {listaImagens.length > 1 && (
              <div className="detalhes-page__miniaturas">
                {listaImagens.map((img, idx) => (
                  <button
                    key={idx}
                    className={`detalhes-page__miniatura ${idx === imagemAtiva ? 'detalhes-page__miniatura--ativa' : ''}`}
                    onClick={() => { setImagemQuebrada(false); setImagemAtiva(idx); }}
                    aria-label={`Ver imagem ${idx + 1}`}
                  >
                    <img src={img} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ============ INFORMAÇÕES ============ */}
          <div className="detalhes-page__info">
            <span className="detalhes-page__categoria">{categoriaLabel}</span>
            <h1 className="detalhes-page__titulo">{titulo}</h1>

            <div className="detalhes-page__preco-wrapper">
              <div className="detalhes-page__preco">
                {precoValido ? formatarMoeda(preco) : 'Preço a combinar'}
                {precoValido && unidadeSigla && <span className="detalhes-page__unidade">/{unidadeSigla}</span>}
              </div>
              {quantidadeTexto && (
                <div className="detalhes-page__quantidade">
                  Quantidade disponível: {quantidadeTexto}
                </div>
              )}
              <div className="detalhes-page__meta">
                {visualizacoes != null && (
                  <span><IconeOlho /> {visualizacoes} {Number(visualizacoes) === 1 ? 'visualização' : 'visualizações'}</span>
                )}
                {criadoEm && <span><IconeCalendario /> {dataRelativa(criadoEm)}</span>}
              </div>
            </div>

            <div className="detalhes-page__descricao">
              <h3>Descrição</h3>
              <p>{descricao || 'Sem descrição fornecida.'}</p>
            </div>

            {localizacao && (
              <div className="detalhes-page__localizacao-info">
                <IconeLocal />
                <strong>Localização:</strong> {localizacao}
              </div>
            )}

            {!anuncioAtivo && (
              <div className={`detalhes-page__status detalhes-page__status--${String(status).toLowerCase()}`}>
                Status: {statusLabel || 'Indisponível'}
              </div>
            )}

            {ehDono ? (
              <div className="detalhes-page__dono">
                <p>Este anúncio é seu.</p>
                <div className="detalhes-page__dono-acoes">
                  <Link to={`/editar-anuncio/${id}`} className="btn btn--primary btn--lg">Editar anúncio</Link>
                  <Link to="/meus-anuncios" className="btn btn--ghost btn--lg">Meus anúncios</Link>
                </div>
              </div>
            ) : !podeContatar ? (
              <Button variant="primary" size="lg" fullWidth disabled>
                {status === 'PAUSADO' ? 'Anúncio pausado' : 'Anúncio indisponível'}
              </Button>
            ) : contatoWhatsApp ? (
              <a
                href={contatoWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--lg btn--full detalhes-page__whatsapp"
              >
                <IconeWhatsApp />
                {anuncioVendido
                  ? 'Perguntar quando volta no WhatsApp'
                  : 'Conversar no WhatsApp'}
              </a>
            ) : (
              <Button variant="primary" size="lg" fullWidth disabled>
                {vendedor?.telefone
                  ? 'WhatsApp não cadastrado — ligue pelo número abaixo'
                  : 'Vendedor sem telefone cadastrado'}
              </Button>
            )}

            {/* ============ VENDEDOR ============ */}
            {vendedor && (
              <div className="detalhes-page__vendedor">
                <h3>Vendedor</h3>
                <div className="detalhes-page__vendedor-card">
                  <div className="detalhes-page__vendedor-avatar">
                    {vendedor.foto ? (
                      <img src={vendedor.foto} alt={vendedor.nome} />
                    ) : (
                      <span>{vendedor.nome?.charAt(0)?.toUpperCase()}</span>
                    )}
                  </div>
                  <div className="detalhes-page__vendedor-info">
                    <strong>{vendedor.nome}</strong>
                    {!podeContatar && !ehDono ? (
                      <span>Contato indisponível no momento</span>
                    ) : vendedor.telefone && (contatoTelefone ? (
                      <a
                        href={contatoTelefone}
                        className="detalhes-page__vendedor-telefone"
                        aria-label={`Ligar para ${vendedor.nome}`}
                      >
                        <IconeTelefone /> {formatarTelefone(vendedor.telefone)}
                      </a>
                    ) : (
                      <span>{formatarTelefone(vendedor.telefone)}</span>
                    ))}
                    {vendedor.cidade && (
                      <span className="detalhes-page__vendedor-localizacao">
                        <IconeLocal /> {vendedor.cidade}{vendedor.estado && `, ${vendedor.estado}`}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
