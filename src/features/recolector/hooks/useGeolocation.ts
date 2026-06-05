/**
 * Captura de GPS en taps explícitos (SANA-4): NO hay tracking en background (Won't Have,
 * Constitución Art. VIII). Best-effort: si el navegador no soporta geolocalización o el
 * usuario la deniega, resuelve con coords null (la operación no se bloquea por el GPS).
 */
export interface GeoPoint {
  lat: number | null
  lng: number | null
}

export function useGeolocation() {
  function getPosition(): Promise<GeoPoint> {
    return new Promise((resolve) => {
      if (!('geolocation' in navigator)) {
        resolve({ lat: null, lng: null })
        return
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => resolve({ lat: null, lng: null }),
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 },
      )
    })
  }

  return { getPosition }
}
