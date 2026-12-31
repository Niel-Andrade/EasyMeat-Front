// ==========================================================
// EASY MEAT — Lista de Anúncios (com filtros, paginação, destaques e ADS)
// ==========================================================
// Modificações aplicadas:
//  - 6.2 Destaques intercalados a cada 3 produtos normais
//  - 6.3 Espaços para ADS de vendedores locais (slots discretos)
// ==========================================================

import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as anuncioService from '../../services/anuncioService.js';
import * as bannerService from '../../services/bannerService.js';
import { CATEGORIAS, ESTADOS_BR, ORDENACOES_ANUNCIO, ITENS_POR_PAGINA } from '../../utils/constants.js';
import ProductCard from '../../components/ProductCard/ProductCard.jsx';
import BannerCard from '../../components/BannerCard/BannerCard.jsx';
import Loading from '../../components/Loading/Loading.jsx';
import ErrorState from '../../components/ErrorState/ErrorState.jsx';
import EmptyState from '../../components/EmptyState/EmptyState.jsx';
import Input from '../../components/Input/Input.jsx';
import Select from '../../components/Select/Select.jsx';
import './Anuncios.css';

export default function Anuncios() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filtros, setFiltros] = useState({
    busca: searchParams.get('busca') || '',
    categoria: searchParams.get('categoria') || '',
    cidade: searchParams.get('cidade') || '',
    estado: searchParams.get('estado') || '',
    precoMin: searchParams.get('precoMin') || '',
    precoMax: searchParams.get('precoMax') || '',
    destaque: searchParams.get('destaque') === 'true',
    ordenacao: searchParams.get('ordenacao') || 'recentes',
  });

  const [anuncios, setAnuncios] = useState([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [erroMais, setErroMais] = useState(null);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [banners, setBanners] = useState([]);
  const [erroFiltro, setErroFiltro] = useState('');
  const requisicaoAtual = useRef(0);
  const bannersRef = useRef([]);

  // filtrosUsados permite carregar já com os filtros novos, sem esperar
  // o estado atualizar (limpar filtros, trocar a ordenação, vir do rodapé).
  const carregar = async (paginaNova = 1, acumular = false, filtrosUsados = filtros) => {
    const minhaRequisicao = ++requisicaoAtual.current;
    filtrosUsados = {
      ...filtrosUsados,
      busca: filtrosUsados.busca.trim(),
      cidade: filtrosUsados.cidade.trim(),
    };
    if (paginaNova === 1) setLoading(true);
    else setCarregandoMais(true);
    setErro(null);
    setErroMais(null);
    try {
      // Só envia o filtro de destaque quando ele está marcado.
      // Enviar destaque=false faria a API devolver só os anúncios normais,
      // e os destaques nunca chegariam à listagem.
      const { destaque, ...filtrosAtivos } = filtrosUsados;
      const [resposta, bannersRes] = await Promise.all([
        anuncioService.listarAnuncios({
          ...filtrosAtivos,
          ...(destaque ? { destaque: true } : {}),
          pagina: paginaNova,
          limite: ITENS_POR_PAGINA,
        }),
        bannersRef.current.length === 0
          ? bannerService.listarBannersAtivos().catch(() => [])
          : Promise.resolve({ items: bannersRef.current }),
      ]);

      if (minhaRequisicao !== requisicaoAtual.current) return;
      const itens = Array.isArray(resposta)
        ? resposta
        : (resposta.items || resposta.anuncios || resposta.data || []);
      const totalRecebido = resposta.total ?? resposta.totalItens ?? itens.length;

      setAnuncios(acumular ? (prev) => [...prev, ...itens.filter((i) => !prev.some((a) => a.id === i.id))] : itens);
      setTotal(totalRecebido);
      setPagina(paginaNova);

      const arrBanners = Array.isArray(bannersRes)
        ? bannersRes
        : (bannersRes?.items || []);
      if (bannersRef.current.length === 0 && arrBanners.length > 0) {
        bannersRef.current = arrBanners;
        setBanners(arrBanners);
      }

      const params = new URLSearchParams();
      Object.entries(filtrosUsados).forEach(([k, v]) => {
        if (v !== '' && v !== false && v !== null && v !== undefined) {
          params.set(k, String(v));
        }
      });
      setSearchParams(params, { replace: true });
    } catch (e) {
      if (minhaRequisicao !== requisicaoAtual.current) return;
      if (acumular) {
        setErroMais(e.message || 'Não foi possível carregar mais anúncios.');
      } else {
        setErro(e.message || 'Erro ao carregar anúncios.');
      }
    } finally {
      if (minhaRequisicao === requisicaoAtual.current) {
        setLoading(false);
        setCarregandoMais(false);
      }
    }
  };

  const primeiraCarga = useRef(true);

  // Roda na abertura e toda vez que o endereço muda (ex.: clicar numa
  // categoria do rodapé já estando nesta página). Sem isso, o endereço
  // mudava mas a lista continuava a mesma.
  useEffect(() => {
    const doEndereco = {
      busca: searchParams.get('busca') || '',
      categoria: searchParams.get('categoria') || '',
      cidade: searchParams.get('cidade') || '',
      estado: searchParams.get('estado') || '',
      precoMin: searchParams.get('precoMin') || '',
      precoMax: searchParams.get('precoMax') || '',
      destaque: searchParams.get('destaque') === 'true',
      ordenacao: searchParams.get('ordenacao') || 'recentes',
    };
    const mudou = JSON.stringify(doEndereco) !== JSON.stringify(filtros);
    if (primeiraCarga.current || mudou) {
      primeiraCarga.current = false;
      if (mudou) setFiltros(doEndereco);
      carregar(1, false, doEndereco);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleFiltro = (campo, valor) => setFiltros((f) => ({ ...f, [campo]: valor }));
  const aplicarFiltros = (e) => {
    e?.preventDefault?.();
    const min = parseFloat(String(filtros.precoMin).replace(',', '.'));
    const max = parseFloat(String(filtros.precoMax).replace(',', '.'));
    if (!Number.isNaN(min) && !Number.isNaN(max) && min > max) {
      setErroFiltro('O preço mínimo não pode ser maior que o máximo.');
      return;
    }
    setErroFiltro('');
    setFiltrosAbertos(false);
    carregar(1, false);
  };
  const limparFiltros = () => {
    const vazio = {
      busca: '', categoria: '', cidade: '', estado: '',
      precoMin: '', precoMax: '', destaque: false, ordenacao: 'recentes',
    };
    setFiltros(vazio);
    setErroFiltro('');
    carregar(1, false, vazio);
  };
  // A ordenação aplica na hora que troca, sem precisar do botão de filtros.
  const trocarOrdenacao = (valor) => {
    const novos = { ...filtros, ordenacao: valor };
    setFiltros(novos);
    carregar(1, false, novos);
  };

  const temMais = anuncios.length < total;
  const temFiltro = Boolean(
    filtros.busca || filtros.categoria || filtros.cidade || filtros.estado
    || filtros.precoMin || filtros.precoMax || filtros.destaque
  );

  // 6.2 — Intercala destaques entre os produtos normais:
  // o primeiro da lista é um destaque e, depois, a cada 3 normais
  // entra mais um destaque, até acabarem os destaques da página.
  const listaIntercalada = useMemo(() => {
    const ordenaPorPreco = filtros.ordenacao === 'menor-preco' || filtros.ordenacao === 'maior-preco';
    if (filtros.destaque || ordenaPorPreco) {
      return {
        itens: anuncios.map((anuncio) => ({ tipo: 'produto', item: anuncio })),
        anunciosAds: banners,
      };
    }
    const resultado = [];
    let idxAd = 0;
    // Intercala dentro de cada página: carregar mais não mexe no que já estava na tela.
    for (let inicio = 0; inicio < anuncios.length; inicio += ITENS_POR_PAGINA) {
      const paginaItens = anuncios.slice(inicio, inicio + ITENS_POR_PAGINA);
      const destaques = paginaItens.filter((a) => a.destaque);
      const normais = paginaItens.filter((a) => !a.destaque);
      let idxDestaque = 0;
      let contadorNormais = 0;
      if (idxDestaque < destaques.length) {
        resultado.push({ tipo: 'produto', item: destaques[idxDestaque] });
        idxDestaque += 1;
      }
      for (const anuncio of normais) {
        resultado.push({ tipo: 'produto', item: anuncio });
        contadorNormais += 1;
        if (contadorNormais % 3 === 0) {
          if (idxDestaque < destaques.length) {
            resultado.push({ tipo: 'produto', item: destaques[idxDestaque] });
            idxDestaque += 1;
          }
          if (idxAd < banners.length) {
            resultado.push({ tipo: 'ad', item: banners[idxAd] });
            idxAd += 1;
          }
        }
      }
      while (idxDestaque < destaques.length) {
        resultado.push({ tipo: 'produto', item: destaques[idxDestaque] });
        idxDestaque += 1;
      }
    }
    return { itens: resultado, anunciosAds: banners.slice(idxAd) };
  }, [anuncios, banners, filtros.destaque, filtros.ordenacao]);

  return (
    <main className="anuncios-page">
      <div className="container">
        <header className="anuncios-page__cabecalho">
          <h1>Produtos disponíveis</h1>
          <p>Carne de vendedores das cidades vizinhas, com contato direto pelo WhatsApp.</p>
        </header>

        <div className="anuncios-page__layout">
          {/* ============ FILTROS LATERAIS ============ */}
          <aside className={`anuncios-page__filtros${filtrosAbertos ? ' anuncios-page__filtros--aberto' : ''}`}>
            <button
              type="button"
              className="anuncios-page__filtros-botao"
              onClick={() => setFiltrosAbertos(!filtrosAbertos)}
              aria-expanded={filtrosAbertos}
            >
              <span>Filtros{temFiltro ? ' ativos' : ''}</span>
              <span aria-hidden="true">{filtrosAbertos ? '−' : '+'}</span>
            </button>
            <form onSubmit={aplicarFiltros}>
              <h2 className="anuncios-page__filtros-titulo">Filtros</h2>

              <Input
                label="Buscar"
                type="search"
                value={filtros.busca}
                onChange={(e) => handleFiltro('busca', e.target.value)}
                placeholder="Palavra-chave..."
              />

              <Select
                label="Categoria"
                placeholder="Todas"
                opcoes={CATEGORIAS}
                value={filtros.categoria}
                onChange={(e) => handleFiltro('categoria', e.target.value)}
              />

              <Select
                label="Estado"
                placeholder="Todos"
                opcoes={ESTADOS_BR}
                value={filtros.estado}
                onChange={(e) => handleFiltro('estado', e.target.value)}
              />

              <Input
                label="Cidade"
                value={filtros.cidade}
                onChange={(e) => handleFiltro('cidade', e.target.value)}
                placeholder="Ex.: Picos"
              />

              <div className="anuncios-page__preco">
                <Input
                  label="Preço mín."
                  type="number"
                  value={filtros.precoMin}
                  onChange={(e) => handleFiltro('precoMin', e.target.value)}
                  placeholder="0,00"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                />
                <Input
                  label="Preço máx."
                  type="number"
                  value={filtros.precoMax}
                  onChange={(e) => handleFiltro('precoMax', e.target.value)}
                  placeholder="1000,00"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                />
              </div>

              <label className="anuncios-page__checkbox">
                <input
                  type="checkbox"
                  checked={filtros.destaque}
                  onChange={(e) => handleFiltro('destaque', e.target.checked)}
                />
                <span>Apenas em destaque</span>
              </label>

              {erroFiltro && (
                <div className="anuncios-page__erro-filtro" role="alert">{erroFiltro}</div>
              )}

              <div className="anuncios-page__filtros-acoes">
                <button type="submit" className="btn btn--primary btn--md btn--full">
                  Aplicar filtros
                </button>
                <button type="button" className="btn btn--ghost btn--md btn--full" onClick={limparFiltros}>
                  Limpar
                </button>
              </div>
            </form>
          </aside>

          {/* ============ LISTA ============ */}
          <section className="anuncios-page__lista">
            <div className="anuncios-page__lista-cabecalho">
              <span className="anuncios-page__total">
                {loading
                  ? 'Carregando...'
                  : `Mostrando ${anuncios.length} de ${total} ${total === 1 ? 'anúncio' : 'anúncios'}`}
              </span>
              <Select
                placeholder={null}
                aria-label="Ordenar por"
                opcoes={ORDENACOES_ANUNCIO}
                value={filtros.ordenacao}
                onChange={(e) => trocarOrdenacao(e.target.value)}
                className="anuncios-page__ordenacao"
              />
            </div>

            {loading ? (
              <Loading texto="Carregando produtos..." />
            ) : erro ? (
              <ErrorState mensagem={erro} onRetry={() => carregar(1, false)} />
            ) : listaIntercalada.itens.length === 0 ? (
              <EmptyState
                icone="🥩"
                titulo="Nenhum anúncio encontrado"
                mensagem={temFiltro
                  ? 'Tente ajustar os filtros ou usar outras palavras-chave na busca.'
                  : 'Ainda não há produtos anunciados. Volte em breve para conferir as novidades.'}
                acao={temFiltro ? (
                  <button className="btn btn--ghost btn--md" onClick={limparFiltros}>
                    Limpar filtros
                  </button>
                ) : null}
              />
            ) : (
              <>
                <div className="anuncios-page__grid">
                  {listaIntercalada.itens.map((entrada, idx) => {
                    if (entrada.tipo === 'ad') {
                      return (
                        <div key={`ad-${idx}-${entrada.item.id}`} className="anuncios-page__ad-slot">
                          <span className="anuncios-page__ad-rotulo">Patrocinado · Anunciante local</span>
                          <BannerCard banner={entrada.item} />
                        </div>
                      );
                    }
                    return <ProductCard key={entrada.item.id} anuncio={entrada.item} />;
                  })}
                </div>

                {/* ADS residuais ao final da página (se houver banners extras) */}
                {listaIntercalada.anunciosAds.length > 0 && (
                  <aside className="anuncios-page__ads-extras">
                    <h3>Anunciantes locais</h3>
                    <div className="anuncios-page__ads-grid">
                      {listaIntercalada.anunciosAds.map((banner, idx) => (
                        <BannerCard key={`extra-${banner.id || idx}`} banner={banner} />
                      ))}
                    </div>
                  </aside>
                )}

                {erroMais && (
                  <div className="anuncios-page__erro-mais" role="alert">
                    {erroMais} Os anúncios já carregados continuam aqui.
                  </div>
                )}

                {temMais ? (
                  <div className="anuncios-page__carregar-mais">
                    <button
                      className="btn btn--ghost btn--lg"
                      onClick={() => carregar(pagina + 1, true)}
                      disabled={carregandoMais}
                    >
                      {carregandoMais ? 'Carregando...' : 'Carregar mais anúncios'}
                    </button>
                  </div>
                ) : anuncios.length > 0 && (
                  <p className="anuncios-page__fim">Você já viu todos os anúncios.</p>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
