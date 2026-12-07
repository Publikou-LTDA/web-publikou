import { useLoaderData } from "react-router"
import { MyPlan } from "@/features/plan/my-plan"
import type { Plan } from "@/types/api"

export default function MyPlanPage() {
  return <MyPlan plans={useLoaderData<Plan[]>()} />
}
