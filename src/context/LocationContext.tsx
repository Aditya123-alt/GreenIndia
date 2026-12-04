import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { DriveItem } from '../data/greenIndiaData';

export type LocationPermissionStatus =
  | 'idle'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'unavailable';

export interface Coordinates {
  lat: number;
  lng: number;
}

export const MAJOR_INDIAN_CITIES: Array<{
  city: string;
  state: string;
  lat: number;
  lng: number;
}> = [
  { city: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.8777 },
  { city: 'Thane', state: 'Maharashtra', lat: 19.2183, lng: 72.9781 },
  { city: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  { city: 'Delhi', state: 'Delhi', lat: 28.6139, lng: 77.209 },
  { city: 'Noida', state: 'Uttar Pradesh', lat: 28.5355, lng: 77.391 },
  { city: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  { city: 'Kolkata', state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
  { city: 'Patna', state: 'Bihar', lat: 25.5941, lng: 85.1376 },
  { city: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
  { city: 'Dehradun', state: 'Uttarakhand', lat: 30.3165, lng: 78.0322 },
  { city: 'Himachal', state: 'Himachal Pradesh', lat: 31.1048, lng: 77.1734 },
  { city: 'Jammu', state: 'Jammu & Kashmir', lat: 32.7266, lng: 74.857 },
  { city: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  { city: 'Hyderabad', state: 'Telangana', lat: 17.385, lng: 78.4867 },
  { city: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
];

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

interface LocationContextValue {
  permissionStatus: LocationPermissionStatus;
  userCoords: Coordinates | null;
  selectedCity: string;
  locationNotice: string | null;
  setSelectedCity: (city: string) => void;
  requestLocation: () => void;
  clearLocationFilter: () => void;
  sortAndAnnotateDrives: (drives: DriveItem[]) => DriveItem[];
  nearestCityName: string | null;
}

const LocationContext = createContext<LocationContextValue | undefined>(undefined);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [permissionStatus, setPermissionStatus] = useState<LocationPermissionStatus>('idle');
  const [userCoords, setUserCoords] = useState<Coordinates | null>(null);
  const [selectedCity, setSelectedCityState] = useState<string>('all');
  const [locationNotice, setLocationNotice] = useState<string | null>(null);

  const resolveNearestCity = useCallback((coords: Coordinates) => {
    let bestCity = MAJOR_INDIAN_CITIES[0].city;
    let bestKm = Infinity;
    for (const hub of MAJOR_INDIAN_CITIES) {
      const dist = calculateDistanceKm(coords.lat, coords.lng, hub.lat, hub.lng);
      if (dist < bestKm) {
        bestKm = dist;
        bestCity = hub.city;
      }
    }
    return { city: bestCity, distanceKm: bestKm };
  }, []);

  const fetchPosition = useCallback(
    (quiet: boolean) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setPermissionStatus('unavailable');
        if (!quiet) {
          setLocationNotice('Location is unavailable in this browser. Pick any Indian city below.');
        }
        return;
      }

      if (!quiet) {
        setPermissionStatus('requesting');
        setLocationNotice(null);
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
          setUserCoords(coords);
          setPermissionStatus('granted');
          setSelectedCityState('nearby');
          const nearest = resolveNearestCity(coords);
          if (nearest.distanceKm > 500) {
            setLocationNotice(
              `Showing India movements sorted closest to you (nearest chapter: ${nearest.city}).`,
            );
          } else {
            setLocationNotice(
              `Sorted by your location · Nearest hub: ${nearest.city} (${nearest.distanceKm} km away).`,
            );
          }
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            setPermissionStatus('denied');
            if (!quiet) {
              setLocationNotice(
                'Location permission was declined. Choose a major Indian city below to see nearby drives.',
              );
            }
          } else {
            setPermissionStatus('unavailable');
            if (!quiet) {
              setLocationNotice(
                'Could not detect your current coordinates. Choose a major Indian city below.',
              );
            }
          }
        },
        {
          enableHighAccuracy: false,
          timeout: 8000,
          maximumAge: 300000,
        },
      );
    },
    [resolveNearestCity],
  );

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.permissions?.query) {
      return;
    }
    let mounted = true;
    void navigator.permissions
      .query({ name: 'geolocation' })
      .then((result) => {
        if (!mounted) return;
        if (result.state === 'granted') {
          fetchPosition(true);
        } else if (result.state === 'denied') {
          setPermissionStatus('denied');
        }
      })
      .catch(() => {
        // Permissions API unsupported for geolocation in some browsers
      });
    return () => {
      mounted = false;
    };
  }, [fetchPosition]);

  const requestLocation = useCallback(() => {
    fetchPosition(false);
  }, [fetchPosition]);

  const setSelectedCity = useCallback((city: string) => {
    setSelectedCityState(city);
    setLocationNotice(null);
  }, []);

  const clearLocationFilter = useCallback(() => {
    setSelectedCityState('all');
    setLocationNotice(null);
  }, []);

  const sortAndAnnotateDrives = useCallback(
    (drives: DriveItem[]): DriveItem[] => {
      const referenceCoords: Coordinates | null =
        selectedCity !== 'all' && selectedCity !== 'nearby'
          ? (() => {
              const hub = MAJOR_INDIAN_CITIES.find(
                (c) => c.city.toLowerCase() === selectedCity.toLowerCase(),
              );
              return hub ? { lat: hub.lat, lng: hub.lng } : userCoords;
            })()
          : userCoords;

      const annotated = drives.map((d) => ({
        ...d,
        ...(referenceCoords
          ? {
              distanceKm: calculateDistanceKm(
                referenceCoords.lat,
                referenceCoords.lng,
                d.latitude,
                d.longitude,
              ),
            }
          : {}),
      }));

      if (selectedCity !== 'all' && selectedCity !== 'nearby') {
        return annotated.sort((a, b) => {
          const aExact = a.city.toLowerCase() === selectedCity.toLowerCase() ? 0 : 1;
          const bExact = b.city.toLowerCase() === selectedCity.toLowerCase() ? 0 : 1;
          if (aExact !== bExact) return aExact - bExact;
          return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
        });
      }

      if (userCoords) {
        return annotated.sort(
          (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity),
        );
      }

      return annotated;
    },
    [selectedCity, userCoords],
  );

  const nearestCityName = userCoords ? resolveNearestCity(userCoords).city : null;

  return (
    <LocationContext.Provider
      value={{
        permissionStatus,
        userCoords,
        selectedCity,
        locationNotice,
        setSelectedCity,
        requestLocation,
        clearLocationFilter,
        sortAndAnnotateDrives,
        nearestCityName,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useLocationContext must be used inside LocationProvider');
  }
  return ctx;
}
