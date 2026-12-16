import type * as server from "@server/actions/account"
import { serverAction } from "@/lib/server-action"

export const updateProfileAction = serverAction<typeof server.updateProfileAction>("account/updateProfileAction")
export const changePasswordAction = serverAction<typeof server.changePasswordAction>("account/changePasswordAction")
