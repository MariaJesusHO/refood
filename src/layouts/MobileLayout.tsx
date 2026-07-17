import { Outlet } from 'react-router-dom'

/**
 * Phone-shaped shell: full screen on mobile, centered phone frame on desktop
 * so the prototype can be demoed from any browser.
 */
export default function MobileLayout() {
  return (
    <div className="flex h-full items-center justify-center bg-neutral-200 sm:py-6">
      <div
        id="phone-frame"
        className="relative flex h-full w-full max-w-md flex-col overflow-hidden bg-cream shadow-2xl sm:max-h-[52rem] sm:rounded-[2rem]"
      >
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
