import { authMessage } from "@/features/auth/messages"
import { onboardingMessage } from "@/features/onboarding/messages"

/** Error codes of the remaining modules (match, opportunity, plan, sync, classification), in plain Portuguese. */
const MESSAGES: Record<string, string> = {
  "error.forbidden": "Você não tem acesso a isto.",
  "error.not_found": "Não encontramos o que você procurava.",
  "error.preferences_not_found": "Conte primeiro o que a empresa vende.",
  "error.plan_match_weekly_limit": "Você já usou a busca desta semana.",
  "error.plan_match_monthly_limit": "Você já usou as buscas deste mês.",
  "error.match_running": "Já tem uma busca em andamento para esta empresa.",
  "error.plan_not_found": "Plano não encontrado.",
  "error.plan_code_in_use": "Já existe um plano ativo com este código.",
  "error.plan_default_required": "É preciso ter um plano padrão.",
  "error.plan_in_use": "Este plano está em uso por algum usuário.",
  "error.sync_running": "Já tem uma sincronização deste tipo rodando.",
  "error.nightly_running": "A rotina da noite já está rodando.",
  "error.sync_not_running": "Esta sincronização não está rodando.",
  "error.sync_not_failed": "Só dá para tentar de novo uma sincronização que falhou ou foi parada.",
  "error.classification_running": "Já tem uma classificação rodando.",
  "error.classification_run_not_running": "Esta classificação não está rodando.",
  "error.classification_run_not_failed": "Só dá para tentar de novo uma classificação que falhou ou foi parada.",
  "error.invalid_method": "Método de classificação inválido.",
  "error.validation": "Confira os dados e tente de novo.",
}

export function apiMessage(code: string | undefined) {
  if (code && MESSAGES[code]) return MESSAGES[code]
  const fromOnboarding = onboardingMessage(code)
  if (!fromOnboarding.startsWith("Algo deu errado")) return fromOnboarding
  return authMessage(code)
}
