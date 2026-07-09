import { useEffect, useState } from 'react'
import { DEFAULT_LOCATION } from './geo'

export interface UserLocation {
  lat: number
  lng: number
  /** 'gps' si el navegador dio permiso; 'default' usa Parque Kennedy */
  source: 'gps' | 'default'
}

/**
 * Ubicación del usuario vía Geolocation API, con fallback a Miraflores
 * (Parque Kennedy) si no hay permiso o el navegador no responde.
 */
export function useUserLocation(): UserLocation {
  const [location, setLocation] = useState<UserLocation>({
    ...DEFAULT_LOCATION,
    source: 'default',
  })

  useEffect(() => {
    if (!('geolocation' in navigator)) return
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          source: 'gps',
        }),
      () => {
        /* permiso denegado o error: se mantiene la ubicación por defecto */
      },
      { timeout: 5000, maximumAge: 300000 },
    )
  }, [])

  return location
}
