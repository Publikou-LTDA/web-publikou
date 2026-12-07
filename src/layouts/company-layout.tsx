import { Fragment } from "react"
import { Outlet, useParams } from "react-router"

/** /empresas/:id/* — switching companies starts the page over, instead of keeping the state of the previous one. */
export function CompanyLayout() {
  return (
    <Fragment key={useParams().id}>
      <Outlet />
    </Fragment>
  )
}
