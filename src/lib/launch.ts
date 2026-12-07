/**
 * Planos pagos ainda não lançados. Enquanto for `false`, o front não mostra:
 * - as telas /planos e /plano (redirecionam), a seção de planos da landing e o item "Meu plano" do menu;
 * - nomes, preços e limites de plano (empresas por plano, cartão "Uso da busca", contadores e avisos de limite da busca);
 * - chamadas para planos pagos ("Conhecer o Pro", "Ver planos", "plano Pro").
 * A busca manual ("Buscar agora") continua; se o backend recusar por limite, aparece uma mensagem neutra.
 * A área de administração (Planos e usuários) não muda. Para lançar, troque para `true`.
 */
export const PAID_PLANS = false
