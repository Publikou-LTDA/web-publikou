import type * as server from "@server/actions/onboarding"
import { serverAction } from "@/lib/server-action"

export const createSupplierAction = serverAction<typeof server.createSupplierAction>("onboarding/createSupplierAction")
export const savePreferencesAction = serverAction<typeof server.savePreferencesAction>("onboarding/savePreferencesAction")
export const deleteSupplierAction = serverAction<typeof server.deleteSupplierAction>("onboarding/deleteSupplierAction")
