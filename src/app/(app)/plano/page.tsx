import { MyPlan } from "@/features/plan/my-plan"
import { getPublicPlans } from "@/lib/api"

export const metadata = { title: "Meu plano" }
export const revalidate = 3600

export default async function MyPlanPage() {
  const plans = await getPublicPlans().catch(() => [])
  return <MyPlan plans={plans} />
}
