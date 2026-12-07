import type * as server from "@server/actions/opportunities"
import { serverAction } from "@/lib/server-action"

export const runMatchAction = serverAction<typeof server.runMatchAction>("opportunities/runMatchAction")
export const setOpportunityStatusAction = serverAction<typeof server.setOpportunityStatusAction>("opportunities/setOpportunityStatusAction")
