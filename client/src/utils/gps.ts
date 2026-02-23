// GPS and Geolocation Utilities

export interface Coordinates {
    latitude: number;
    longitude: number;
}

export interface GeoLocationResult {
    success: boolean;
    coordinates?: Coordinates;
    error?: string;
}

/**
 * Get current GPS location using browser's geolocation API
 */
const getPosition = (options: PositionOptions): Promise<GeolocationPosition> => {
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });
};

export const getCurrentLocation = async (): Promise<GeoLocationResult> => {
    if (!navigator.geolocation) {
        return {
            success: false,
            error: 'Geolocation is not supported by your browser'
        };
    }

    try {
        // Attempt 1: High Accuracy (GPS) with 5s timeout
        // Fast enough for good UX, but tries to be accurate
        const position = await getPosition({
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 30000
        });

        return {
            success: true,
            coordinates: {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            }
        };
    } catch (error: any) {
        // If High Accuracy fails (timeout or error), try Low Accuracy (Network/IP)
        // This is much faster and works indoors
        try {
            console.warn('High accuracy GPS failed, falling back to network location...');
            const position = await getPosition({
                enableHighAccuracy: false,
                timeout: 5000,
                maximumAge: 30000
            });

            return {
                success: true,
                coordinates: {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                }
            };
        } catch (fallbackError: any) {
            let errorMessage = 'Failed to get location';

            switch (fallbackError.code) {
                case fallbackError.PERMISSION_DENIED:
                    errorMessage = 'Location permission denied. Please enable location access in your browser.';
                    break;
                case fallbackError.POSITION_UNAVAILABLE:
                    errorMessage = 'Location information unavailable.';
                    break;
                case fallbackError.TIMEOUT:
                    errorMessage = 'Location request timed out.';
                    break;
            }

            return {
                success: false,
                error: errorMessage
            };
        }
    }
};

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export const calculateDistance = (
    coord1: Coordinates,
    coord2: Coordinates
): number => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = toRad(coord2.latitude - coord1.latitude);
    const dLon = toRad(coord2.longitude - coord1.longitude);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(coord1.latitude)) *
        Math.cos(toRad(coord2.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return Math.round(distance * 10) / 10; // Round to 1 decimal place
};

/**
 * Format distance for display
 */
export const formatDistance = (km: number): string => {
    if (km < 1) {
        return `${Math.round(km * 1000)}m`;
    }
    return `${km}km`;
};

/**
 * Convert degrees to radians
 */
const toRad = (degrees: number): number => {
    return degrees * (Math.PI / 180);
};

/**
 * Sort stores by distance from a given location
 */
export const sortByDistance = <T extends { latitude: number; longitude: number }>(
    items: T[],
    fromLocation: Coordinates
): (T & { distance: number })[] => {
    return items
        .map(item => ({
            ...item,
            distance: calculateDistance(fromLocation, {
                latitude: item.latitude,
                longitude: item.longitude
            })
        }))
        .sort((a, b) => a.distance - b.distance);
};
