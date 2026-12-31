// ==========================================================
// EASY MEAT — BannerCard (banner publicitário)
// ==========================================================

import { useEffect, useState } from 'react';
import './BannerCard.css';

/**
 * @param {object} props
 * @param {object} props.banner - { id, titulo, imagem, link }
 */
export default function BannerCard({ banner }) {
  if (!banner) return null;

  const { titulo, imagem, link } = banner;
  const textoLink = String(link || '').trim();
  const linkSeguro = /^https?:\/\//i.test(textoLink)
    ? textoLink
    : /^[a-z0-9-]+(\.[a-z0-9-]+)+\//i.test(textoLink) || /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(textoLink)
      ? `https://${textoLink}`
      : '';

  const [imagemQuebrou, setImagemQuebrou] = useState(false);
  useEffect(() => { setImagemQuebrou(false); }, [imagem]);
  const Wrapper = linkSeguro ? 'a' : 'div';
  const wrapperProps = linkSeguro
    ? { href: linkSeguro, target: '_blank', rel: 'noopener noreferrer' }
    : {};

  return (
    <Wrapper className={`banner-card${linkSeguro ? ' banner-card--link' : ''}`} {...wrapperProps}>
      {imagem && !imagemQuebrou ? (
        <img src={imagem} alt={titulo || 'Banner'} className="banner-card__imagem" onError={() => setImagemQuebrou(true)} />
      ) : (
        <div className="banner-card__placeholder">
          <span aria-hidden="true">📢</span>
          <span>{titulo || 'Espaço publicitário'}</span>
        </div>
      )}
      {titulo && imagem && !imagemQuebrou && (
        <span className="banner-card__titulo">{titulo}</span>
      )}
    </Wrapper>
  );
}
