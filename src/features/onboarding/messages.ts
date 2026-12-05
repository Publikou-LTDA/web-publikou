/** Backend error codes of modules/supplier, in plain Portuguese. */
const MESSAGES: Record<string, string> = {
  "error.cnpj_already_registered": "Esta empresa já está cadastrada no Publikou.",
  "error.cnpj_not_found": "Não encontramos este CNPJ na Receita Federal. Confira os números.",
  "error.cnpj_inactive": "Este CNPJ não está ativo na Receita Federal.",
  "error.unsupported_company_size": "Por enquanto atendemos só MEI, ME e EPP.",
  "error.cnpj_provider_unavailable": "A consulta à Receita está fora do ar agora. Tente de novo em alguns minutos.",
  "error.plan_supplier_limit": "Você chegou ao limite de empresas do seu plano.",
  "error.preferences_already_registered": "As preferências desta empresa já foram salvas.",
  "error.invalid_value_range": "O valor mínimo não pode ser maior que o máximo.",
  "error.city_not_found": "Um dos municípios escolhidos não foi encontrado.",
  "error.city_state_mismatch": "Um dos municípios não é do estado indicado.",
  "error.catalog_class_not_found": "Uma das categorias escolhidas não existe mais no catálogo.",
  "error.catalog_item_not_found": "Um dos itens escolhidos não existe mais no catálogo.",
  unauthorized: "Sua sessão expirou. Entre de novo para continuar.",
  too_many_requests: "Muitas tentativas. Espere um minuto e tente de novo.",
  network: "Não conseguimos falar com o servidor. Confira a sua conexão e tente de novo.",
}

export function onboardingMessage(code: string | undefined) {
  return (code && MESSAGES[code]) || "Algo deu errado. Tente de novo em instantes."
}
