export interface GeoLocationResult {
  latitude: number;
  longitude: number;
  addressLine?: string;
  locality?: string;
  city: string;
  pincode?: string;
}

export interface AddressSuggestion {
  id: string;
  mainText: string;
  secondaryText: string;
  fullAddress: string;
  locality: string;
  pincode?: string;
}

export const KNOWN_BENGALURU_LOCALITIES = [
  'Basavanagudi',
  'Jayanagar',
  'Indiranagar',
  'Koramangala',
  'HSR Layout',
  'JP Nagar',
  'Malleshwaram',
  'Whitefield',
  'Electronic City',
  'Rajajinagar',
  'BTM Layout',
  'Banashankari',
  'Sadashivanagar',
  'Richmond Town',
  'Bellandur',
  'Ulsoor',
  'Domlur',
  'Marathahalli',
  'Yelahanka',
  'Hebbal',
  'Frazer Town',
  'Cunningham Road',
  'Vasanth Nagar',
  'RT Nagar',
  'Sanjaynagar',
  'Vijayanagar',
  'Kumaraswamy Layout',
  'Kengeri',
  'Sarjapur Road',
  'Bannerghatta Road',
] as const;

/**
 * Extracts recognized Bengaluru locality from an address string
 */
export function extractLocalityFromAddress(addr: string): string | undefined {
  if (!addr) return undefined;
  for (const loc of KNOWN_BENGALURU_LOCALITIES) {
    if (new RegExp(`\\b${loc}\\b`, 'i').test(addr)) {
      return loc;
    }
  }
  return undefined;
}

const BENGALURU_PLACES: AddressSuggestion[] = [
  { id: 'bgl-1', mainText: 'Gandhi Bazaar Main Road', secondaryText: 'Basavanagudi, Bengaluru', fullAddress: 'Gandhi Bazaar Main Road, Basavanagudi, Bengaluru, 560004', locality: 'Basavanagudi', pincode: '560004' },
  { id: 'bgl-2', mainText: 'DVK Towers, K.R. Road', secondaryText: 'Basavanagudi, Bengaluru', fullAddress: '#14 K.R. Road, Basavanagudi, Bengaluru, 560004', locality: 'Basavanagudi', pincode: '560004' },
  { id: 'bgl-3', mainText: '27th Cross Road, 6th Block', secondaryText: 'Jayanagar, Bengaluru', fullAddress: '27th Cross Road, Jayanagar 6th Block, Bengaluru, 560082', locality: 'Jayanagar', pincode: '560082' },
  { id: 'bgl-4', mainText: '11th Main Road, 4th Block', secondaryText: 'Jayanagar, Bengaluru', fullAddress: '11th Main Road, 4th Block, Jayanagar, Bengaluru, 560011', locality: 'Jayanagar', pincode: '560011' },
  { id: 'bgl-5', mainText: '100 Feet Road', secondaryText: 'Indiranagar, Bengaluru', fullAddress: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru, 560038', locality: 'Indiranagar', pincode: '560038' },
  { id: 'bgl-6', mainText: '12th Main Road', secondaryText: 'HAL 2nd Stage, Indiranagar, Bengaluru', fullAddress: '12th Main Road, Indiranagar, Bengaluru, 560038', locality: 'Indiranagar', pincode: '560038' },
  { id: 'bgl-7', mainText: '80 Feet Road, 4th Block', secondaryText: 'Koramangala, Bengaluru', fullAddress: '80 Feet Road, 4th Block, Koramangala, Bengaluru, 560034', locality: 'Koramangala', pincode: '560034' },
  { id: 'bgl-8', mainText: '27th Main Road, Sector 1', secondaryText: 'HSR Layout, Bengaluru', fullAddress: '27th Main Road, Sector 1, HSR Layout, Bengaluru, 560102', locality: 'HSR Layout', pincode: '560102' },
  { id: 'bgl-9', mainText: 'Sampige Road, 7th Cross', secondaryText: 'Malleshwaram, Bengaluru', fullAddress: 'Sampige Road, 7th Cross, Malleshwaram, Bengaluru, 560003', locality: 'Malleshwaram', pincode: '560003' },
  { id: 'bgl-10', mainText: 'Whitefield Main Road', secondaryText: 'Near ITPL, Whitefield, Bengaluru', fullAddress: 'Whitefield Main Road, Pattandur Agrahara, Whitefield, Bengaluru, 560066', locality: 'Whitefield', pincode: '560066' },
  { id: 'bgl-11', mainText: '24th Main Road, Phase 2', secondaryText: 'JP Nagar, Bengaluru', fullAddress: '24th Main Road, Phase 2, JP Nagar, Bengaluru, 560078', locality: 'JP Nagar', pincode: '560078' },
  { id: 'bgl-12', mainText: 'Dr. Rajkumar Road', secondaryText: 'Rajajinagar, Bengaluru', fullAddress: 'Dr. Rajkumar Road, 2nd Block, Rajajinagar, Bengaluru, 560010', locality: 'Rajajinagar', pincode: '560010' },
  { id: 'bgl-13', mainText: 'Electronic City Phase 1', secondaryText: 'Hosur Road, Bengaluru', fullAddress: 'Electronic City Phase 1, Bengaluru, 560100', locality: 'Electronic City', pincode: '560100' },
];

/**
 * Gets live GPS coordinates from the browser navigator.geolocation
 */
export async function getLiveDeviceLocation(): Promise<GeoLocationResult> {
  if (typeof window === 'undefined' || !navigator.geolocation) {
    throw new Error('Geolocation is not supported by your browser.');
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const result = await reverseGeocodeCoordinates(latitude, longitude);
          resolve(result);
        } catch {
          resolve({
            latitude,
            longitude,
            city: 'Bengaluru',
            locality: 'Basavanagudi',
            addressLine: `GPS Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
          });
        }
      },
      (err) => {
        reject(new Error(err.message || 'Unable to retrieve location. Please allow location permissions.'));
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  });
}

/**
 * Reverse geocodes coordinates into a readable address
 */
export async function reverseGeocodeCoordinates(lat: number, lon: number): Promise<GeoLocationResult> {
  const googleApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  if (googleApiKey) {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=${googleApiKey}`
      );
      const data = await res.json();
      if (data.status === 'OK' && data.results.length > 0) {
        const top = data.results[0];
        let locality = 'Bengaluru';
        let pincode = '';

        for (const comp of top.address_components) {
          if (comp.types.includes('sublocality') || comp.types.includes('neighborhood')) {
            locality = comp.long_name;
          }
          if (comp.types.includes('postal_code')) {
            pincode = comp.long_name;
          }
        }

        return {
          latitude: lat,
          longitude: lon,
          addressLine: top.formatted_address,
          locality,
          city: 'Bengaluru',
          pincode,
        };
      }
    } catch {
      // Fallback
    }
  }

  // Fallback to OpenStreetMap Nominatim reverse geocoding
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
      { headers: { 'User-Agent': 'RE-Thread-Fashion-Collective/1.0' } }
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const locality = addr.suburb || addr.neighbourhood || addr.city_district || 'Basavanagudi';
      return {
        latitude: lat,
        longitude: lon,
        addressLine: data.display_name?.split(',').slice(0, 3).join(',') || 'Current Location',
        locality,
        city: 'Bengaluru',
        pincode: addr.postcode || '560004',
      };
    }
  } catch {
    // Fallback silent
  }

  return {
    latitude: lat,
    longitude: lon,
    addressLine: 'Basavanagudi, Bengaluru',
    locality: 'Basavanagudi',
    city: 'Bengaluru',
    pincode: '560004',
  };
}

/**
 * Search address predictions matching query string
 */
export async function searchAddressPredictions(queryStr: string): Promise<AddressSuggestion[]> {
  const q = queryStr.toLowerCase().trim();
  if (!q || q.length < 2) return [];

  const googleApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  if (googleApiKey) {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(queryStr)}&components=country:in&key=${googleApiKey}`
      );
      const data = await res.json();
      if (data.status === 'OK' && data.predictions) {
        return data.predictions.map((p: any) => ({
          id: p.place_id,
          mainText: p.structured_formatting?.main_text || p.description,
          secondaryText: p.structured_formatting?.secondary_text || 'Bengaluru',
          fullAddress: p.description,
          locality: p.structured_formatting?.secondary_text?.split(',')[0]?.trim() || 'Bengaluru',
        }));
      }
    } catch {
      // fallback
    }
  }

  // Built-in intelligent Bengaluru places gazetteer
  return BENGALURU_PLACES.filter(
    (item) =>
      item.mainText.toLowerCase().includes(q) ||
      item.secondaryText.toLowerCase().includes(q) ||
      item.locality.toLowerCase().includes(q)
  );
}
