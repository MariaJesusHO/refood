import { Routes, Route } from 'react-router-dom'
import MobileLayout from './layouts/MobileLayout'
import BusinessLayout from './layouts/BusinessLayout'
import HomeScreen from './screens/app/HomeScreen'
import BusinessHome from './screens/business/BusinessHome'
import UIGallery from './screens/dev/UIGallery'

function App() {
  return (
    <Routes>
      {/* Consumer mobile app (PWA) */}
      <Route path="/" element={<MobileLayout />}>
        <Route index element={<HomeScreen />} />
        {/* Temporary design-system review screen */}
        <Route path="dev/ui" element={<UIGallery />} />
      </Route>

      {/* Restaurant web platform (desktop) */}
      <Route path="/negocios" element={<BusinessLayout />}>
        <Route index element={<BusinessHome />} />
      </Route>
    </Routes>
  )
}

export default App
