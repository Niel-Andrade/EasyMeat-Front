// ==========================================================
// EASY MEAT — Link de contato via WhatsApp
// O aplicativo é só o conector: o cliente conversa e negocia
// direto com o vendedor no WhatsApp dele.
// ==========================================================

/**
 * Monta o link do WhatsApp do vendedor com mensagem pré-definida.
 * Retorna null se o telefone não for válido (sem DDD + número),
 * para a tela desabilitar o botão em vez de gerar link quebrado.
 */
export function linkWhatsApp(telefone, mensagem) {
  const digitos = String(telefone || '').replace(/\D/g, '');
  // Aceita com ou sem o código do país (55): válido tem DDD + 8 ou 9 dígitos.
  const numero = digitos.startsWith('55') && digitos.length > 11
    ? digitos
    : `55${digitos}`;
  if (numero.length < 12 || numero.length > 13) return null;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}
