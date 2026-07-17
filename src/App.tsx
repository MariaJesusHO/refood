import { Routes, Route } from 'react-router-dom'
import MobileLayout from './layouts/MobileLayout'
import AppShell from './layouts/AppShell'
import BusinessLayout from './layouts/BusinessLayout'
import ExploreScreen from './screens/app/ExploreScreen'
import RestaurantScreen from './screens/app/RestaurantScreen'
import BookingScreen from './screens/app/BookingScreen'
import RefiScreen from './screens/app/RefiScreen'
import MapScreen from './screens/app/MapScreen'
import OrdersScreen from './screens/app/OrdersScreen'
import OrderDetailScreen from './screens/app/OrderDetailScreen'
import ProfileScreen from './screens/app/ProfileScreen'
import FavoritesScreen from './screens/app/FavoritesScreen'
import AyudaScreen from './screens/app/AyudaScreen'
import AuthScreen from './screens/app/AuthScreen'
import OnboardingScreen from './screens/app/OnboardingScreen'
import PreferencesScreen from './screens/app/PreferencesScreen'
import DashboardScreen from './screens/business/DashboardScreen'
import BagsScreen from './screens/business/BagsScreen'
import PredictionScreen from './screens/business/PredictionScreen'
import ValidateScreen from './screens/business/ValidateScreen'
import ComplaintsScreen from './screens/business/ComplaintsScreen'
import DonationsScreen from './screens/business/DonationsScreen'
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
          <Route path="refi" element={<RefiScreen />} />
          <Route path="mapa" element={<MapScreen />} />
          <Route path="pedidos" element={<OrdersScreen />} />
          <Route path="pedidos/:orderId" element={<OrderDetailScreen />} />
          <Route path="favoritos" element={<FavoritesScreen />} />
          <Route path="ayuda" element={<AyudaScreen />} />
          <Route path="perfil" element={<ProfileScreen />} />
        </Route>

        {/* Temporary review screens */}
        <Route path="dev/ui" element={<UIGallery />} />
        <Route path="dev/data" element={<DataPreview />} />
      </Route>

      {/* Restaurant web platform (desktop) */}
      <Route path="/negocios" element={<BusinessLayout />}>
        <Route index element={<DashboardScreen />} />
        <Route path="bolsas" element={<BagsScreen />} />
        <Route path="prediccion" element={<PredictionScreen />} />
        <Route path="validar" element={<ValidateScreen />} />
        <Route path="reclamos" element={<ComplaintsScreen />} />
        <Route path="donaciones" element={<DonationsScreen />} />
      </Route>
    </Routes>
  )
}

export default App
