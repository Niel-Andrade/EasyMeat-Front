// ==========================================================
// EASY MEAT — Links de contato com o vendedor
// O aplicativo é só o conector: o cliente conversa e negocia
// direto com o vendedor no WhatsApp ou por ligação.
// ==========================================================

/**
 * Deixa só DDD + número, aceitando código do país (55) e o zero
 * de operadora no começo. Retorna vazio se não parecer telefone.
 */
function normalizarTelefone(telefone) {
  let digitos = String(telefone || '').replace(/\D/g, '');

  if (digitos.startsWith('55') && digitos.length > 11) {
    digitos = digitos.slice(2);
  }
  if (digitos.startsWith('0') && digitos.length > 10) {
    digitos = digitos.slice(1);
  }

  return digitos.length === 10 || digitos.length === 11 ? digitos : '';
}

/**
 * Monta o link do WhatsApp do vendedor com mensagem pré-definida.
 * Só celular (DDD + 9 dígitos) entra: telefone fixo não vira link
 * de WhatsApp que talvez nem exista. Retorna null nesses casos,
 * para a tela oferecer a ligação pelo número cadastrado.
 */
export function linkWhatsApp(telefone, mensagem) {
  const numero = normalizarTelefone(telefone);
  if (numero.length !== 11) return null;
  return `https://wa.me/55${numero}?text=${encodeURIComponent(mensagem)}`;
}

/**
 * Monta o link de ligação para o telefone do vendedor.
 * Serve como alternativa quando não há WhatsApp válido.
 */
export function linkTelefone(telefone) {
  const numero = normalizarTelefone(telefone);
  return numero ? `tel:+55${numero}` : null;
}
