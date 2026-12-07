import type * as server from "@server/actions/auth"
import { serverAction } from "@/lib/server-action"

export type { ActionResult } from "@server/actions/auth"

export const loginAction = serverAction<typeof server.loginAction>("auth/loginAction")
export const signupAction = serverAction<typeof server.signupAction>("auth/signupAction")
export const resendVerificationAction = serverAction<typeof server.resendVerificationAction>("auth/resendVerificationAction")
export const verifyEmailAction = serverAction<typeof server.verifyEmailAction>("auth/verifyEmailAction")
export const forgotPasswordAction = serverAction<typeof server.forgotPasswordAction>("auth/forgotPasswordAction")
export const resetPasswordAction = serverAction<typeof server.resetPasswordAction>("auth/resetPasswordAction")
export const logoutAction = serverAction<typeof server.logoutAction>("auth/logoutAction")
