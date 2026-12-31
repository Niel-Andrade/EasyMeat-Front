// ==========================================================
// EASY MEAT — EmptyState (estado vazio)
// ==========================================================

import './EmptyState.css';

export default function EmptyState({
  icone = '📦',
  titulo = 'Nenhum item encontrado',
  mensagem = '',
  acao = null,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icone" aria-hidden="true">
        {icone ?? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
            <path d="M3 8l9 5 9-5" />
            <path d="M12 13v8" />
          </svg>
        )}
      </div>
      <h3 className="empty-state__titulo">{titulo}</h3>
      {mensagem && <p className="empty-state__mensagem">{mensagem}</p>}
      {acao && <div className="empty-state__acao">{acao}</div>}
    </div>
  );
}
