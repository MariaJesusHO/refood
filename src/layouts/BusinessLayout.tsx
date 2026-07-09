import { Outlet } from 'react-router-dom'

/** Desktop layout for the restaurant (B2B) web platform. */
export default function BusinessLayout() {
  return (
    <div className="min-h-full bg-neutral-50">
      <Outlet />
    </div>
  )
}
