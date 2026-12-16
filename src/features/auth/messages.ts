/** Backend error codes (publikou-backend-service, modules/auth and modules/user) in plain Portuguese. */
const MESSAGES: Record<string, string> = {
  "error.invalid_credentials": "E-mail ou senha incorretos.",
  "error.invalid_current_password": "A senha atual está incorreta.",
  "error.email_not_verified": "Falta confirmar o seu e-mail.",
  "error.email_verification_required": "Faz tempo que você não entra. Confirme o seu e-mail de novo.",
  "error.email_already_in_use": "Já existe uma conta com este e-mail.",
  "error.email_verification_expired": "Este link de confirmação expirou.",
  "error.invalid_email_verification_token": "Este link de confirmação não é válido.",
  "error.password_reset_expired": "Este link para redefinir a senha expirou.",
  "error.invalid_password_reset_token": "Este link para redefinir a senha não é válido ou já foi usado.",
  "error.email_provider_unavailable": "Não conseguimos enviar o e-mail agora. Tente de novo em alguns minutos.",
  too_many_requests: "Muitas tentativas. Espere um minuto e tente de novo.",
  network: "Não conseguimos falar com o servidor. Confira a sua conexão e tente de novo.",
}

export function authMessage(code: string | undefined) {
  return (code && MESSAGES[code]) || "Algo deu errado. Tente de novo em instantes."
}
