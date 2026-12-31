// ==========================================================
// EASY MEAT — ProductCard (Card de anúncio)
// ==========================================================
// Modificação 6.2 — Destaque com selo proeminente e borda dourada
// ==========================================================

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatarMoeda, formatarQuantidade, siglaUnidade } from '../../utils/formatters.js';
import { CATEGORIAS, STATUS_ANUNCIO } from '../../utils/constants.js';
import './ProductCard.css';

/**
 * Card de produto reutilizável em listas e destaques.
 */
export default function ProductCard({ anuncio }) {
  if (!anuncio) return null;

  const {
    id,
    titulo,
    imagem,
    imagens,
    categoria,
    preco,
    quantidade,
    unidade,
    cidade,
    estado,
    destaque,
    vendedor,
    status,
  } = anuncio;

  const imagemPrincipal = imagem || (imagens && imagens[0]) || null;
  const [imagemQuebrou, setImagemQuebrou] = useState(false);
  useEffect(() => { setImagemQuebrou(false); }, [imagemPrincipal]);
  const categoriaLabel = CATEGORIAS.find((c) => c.value === categoria)?.label || categoria;
  const unidadeSigla = siglaUnidade(unidade);
  const statusLabel = status && status !== 'ATIVO' ? STATUS_ANUNCIO[status]?.label : null;
  const precoValido = Number(preco) > 0;
  const quantidadeValida = Number(quantidade) > 0;

  return (
    <Link
      to={`/anuncio/${id}`}
      className={`produto-card ${destaque ? 'produto-card--premium' : ''}`}
    >
      <div className="produto-card__imagem-wrapper">
        {imagemPrincipal && !imagemQuebrou ? (
          <img
            src={imagemPrincipal}
            alt={titulo}
            className="produto-card__imagem"
            loading="lazy"
            onError={() => setImagemQuebrou(true)}
          />
        ) : (
          <div className="produto-card__sem-imagem" aria-label="Sem imagem">
            <span aria-hidden="true">🥩</span>
          </div>
        )}

        {destaque && (
          <span className="produto-card__selo produto-card__selo--premium">
            ⭐ Destaque Premium
          </span>
        )}

        {statusLabel && (
          <span className={`produto-card__selo produto-card__selo--status produto-card__selo--${status.toLowerCase()}`}>
            {statusLabel}
          </span>
        )}
      </div>

      <div className="produto-card__corpo">
        <span className="produto-card__categoria">{categoriaLabel}</span>
        <h3 className="produto-card__titulo">{titulo}</h3>

        <div className="produto-card__preco">
          {precoValido ? formatarMoeda(preco) : 'Preço a combinar'}
          {precoValido && unidadeSigla && (
            <span className="produto-card__unidade">/{unidadeSigla}</span>
          )}
        </div>

        {quantidadeValida && (
          <div className="produto-card__quantidade">
            Quantidade disponível: {formatarQuantidade(quantidade)}
            {unidadeSigla && ` ${unidadeSigla}`}
          </div>
        )}

        {(cidade || estado) && (
          <div className="produto-card__localizacao">
            <span aria-hidden="true">📍</span>
            {[cidade, estado].filter(Boolean).join(', ')}
          </div>
        )}

        {vendedor?.nome && (
          <div className="produto-card__vendedor">
            Vendido por <strong>{vendedor.nome}</strong>
          </div>
        )}
      </div>
    </Link>
  );
}
