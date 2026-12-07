import type * as server from "@server/actions/admin"
import { serverAction } from "@/lib/server-action"

export const runJobAction = serverAction<typeof server.runJobAction>("admin/runJobAction")
export const stopSyncAction = serverAction<typeof server.stopSyncAction>("admin/stopSyncAction")
export const retrySyncAction = serverAction<typeof server.retrySyncAction>("admin/retrySyncAction")
export const stopClassificationAction = serverAction<typeof server.stopClassificationAction>("admin/stopClassificationAction")
export const retryClassificationAction = serverAction<typeof server.retryClassificationAction>("admin/retryClassificationAction")
export const reviewAction = serverAction<typeof server.reviewAction>("admin/reviewAction")
export const importClassificationAction = serverAction<typeof server.importClassificationAction>("admin/importClassificationAction")
export const createPlanAction = serverAction<typeof server.createPlanAction>("admin/createPlanAction")
export const updatePlanAction = serverAction<typeof server.updatePlanAction>("admin/updatePlanAction")
export const deletePlanAction = serverAction<typeof server.deletePlanAction>("admin/deletePlanAction")
export const setUserPlanAction = serverAction<typeof server.setUserPlanAction>("admin/setUserPlanAction")
