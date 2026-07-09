import { Routes, Route } from 'react-router-dom'
import MobileLayout from './layouts/MobileLayout'
import AppShell from './layouts/AppShell'
import BusinessLayout from './layouts/BusinessLayout'
import ExploreScreen from './screens/app/ExploreScreen'
import RestaurantScreen from './screens/app/RestaurantScreen'
import BookingScreen from './screens/app/BookingScreen'
import MapScreen from './screens/app/MapScreen'
import OrdersScreen from './screens/app/OrdersScreen'
import OrderDetailScreen from './screens/app/OrderDetailScreen'
import ProfileScreen from './screens/app/ProfileScreen'
import AuthScreen from './screens/app/AuthScreen'
import OnboardingScreen from './screens/app/OnboardingScreen'
import PreferencesScreen from './screens/app/PreferencesScreen'
import BusinessHome from './screens/business/BusinessHome'
import UIGallery from './screens/dev/UIGallery'
import DataPreview from './screens/dev/DataPreview'

function App() {
  return (
    <Routes>
      {/* Consumer mobile app (PWA) */}
      <Route path="/" element={<MobileLayout />}>
        <Route path="auth" element={<AuthScreen />} />
        <Route path="onboarding" element={<OnboardingScreen />} />
        <Route path="preferencias" element={<PreferencesScreen />} />

        {/* Authenticated area with tab bar */}
        <Route element={<AppShell />}>
          <Route index element={<ExploreScreen />} />
          <Route path="restaurante/:id" element={<RestaurantScreen />} />
          <Route path="reserva/:bagId" element={<BookingScreen />} />
          <Route path="mapa" element={<MapScreen />} />
          <Route path="pedidos" element={<OrdersScreen />} />
          <Route path="pedidos/:orderId" element={<OrderDetailScreen />} />
          <Route path="perfil" element={<ProfileScreen />} />
        </Route>

        {/* Temporary review screens */}
        <Route path="dev/ui" element={<UIGallery />} />
        <Route path="dev/data" element={<DataPreview />} />
      </Route>

      {/* Restaurant web platform (desktop) */}
      <Route path="/negocios" element={<BusinessLayout />}>
        <Route index element={<BusinessHome />} />
      </Route>
    </Routes>
  )
}

export default App
