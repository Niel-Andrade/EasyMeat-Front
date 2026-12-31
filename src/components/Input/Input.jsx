// ==========================================================
// EASY MEAT — Input (campo de texto padrão)
// ==========================================================

import { useId, useState } from 'react';
import './Input.css';

/**
 * @param {object} props — mesmos do <input> + label, erro, dica
 */
export default function Input({
  label,
  erro = '',
  dica = '',
  obrigatorio = false,
  className = '',
  ...rest
}) {
  const id = useId();
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const ehSenha = rest.type === 'password';

  return (
    <div className={`input-group ${erro ? 'input-group--erro' : ''} ${className}`}>
      {label && (
        <label htmlFor={id} className="input-group__label">
          {label}
          {obrigatorio && <span className="input-group__required">*</span>}
        </label>
      )}
      <div className="input-group__campo">
        <input
          id={id}
          className="input-group__input"
          aria-invalid={Boolean(erro)}
          aria-describedby={erro ? `${id}-erro` : undefined}
          {...rest}
          type={ehSenha && mostrarSenha ? 'text' : rest.type}
        />
        {ehSenha && (
          <button
            type="button"
            className="input-group__mostrar-senha"
            onClick={() => setMostrarSenha((v) => !v)}
            aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
          >
            {mostrarSenha ? 'Ocultar' : 'Mostrar'}
          </button>
        )}
      </div>
      {dica && !erro && (
        <span className="input-group__dica">{dica}</span>
      )}
      {erro && (
        <span id={`${id}-erro`} className="input-group__erro" role="alert">
          {erro}
        </span>
      )}
    </div>
  );
}
