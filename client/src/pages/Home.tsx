import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import {
    Search, Navigation, Phone, MapPin as MapPinIcon, X, ExternalLink, Loader2,
    Crosshair, List, Map as MapIcon, Filter, Building2, UtensilsCrossed, ShoppingCart,
    Pill, Shirt, Smartphone, Home as HomeIcon, Car, Sparkles, GraduationCap, Wrench, Dumbbell,
    BookOpen, Palette, Flower2, Package, Store, Truck
} from 'lucide-react';
import api from '../lib/api';
import { getCurrentLocation, calculateDistance, formatDistance } from '../utils/gps';
import { formatPrice } from '../utils/currency';
import { getCategoryStoreIcon } from '../utils/categoryIcons';
import Toast from '../components/Toast';
import type { ToastType } from '../components/Toast';
import LoadingScreen from '../components/LoadingScreen';


// Custom icons
const userIcon = L.divIcon({
    className: 'custom-user-marker',
    html: '<div style="background: #10B981; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(16, 185, 129, 0.6); animation: pulse 2s infinite;"></div>',
    iconSize: [22, 22],
    iconAnchor: [11, 11]
});

// Custom cluster icon - shows store pin instead of number
const createClusterCustomIcon = (cluster: any) => {
    const count = cluster.getChildCount();
    return L.divIcon({
        html: `
            <div style="
                background: white;
                border: 3px solid #10B981;
                border-radius: 50%;
                width: 45px;
                height: 45px;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
                font-weight: bold;
                color: #065F46;
                font-size: 14px;
            ">
                <span>${count}</span>
            </div>
        `,
        className: 'custom-cluster-icon',
        iconSize: L.point(45, 45, true),
        iconAnchor: L.point(22, 22)
    });
};

interface Store {
    id: string;
    name: string;
    address: string;
    contact_number: string;
    latitude: number;
    longitude: number;
    category: string;
    business_type?: string;
    sale_type?: string;
    description?: string;
    distance?: number;
}

interface UserLocation {
    lat: number;
    lng: number;
}

interface ToastState {
    show: boolean;
    message: string;
    type: ToastType;
}

type ViewMode = 'map' | 'list';
type DistanceFilter = number;

function MapController({ center }: { center: [number, number] }) {
    const map = useMap();
    useEffect(() => {
        map.setView(center, 14);
    }, [center, map]);
    return null;
}

// Recenter button component
function RecenterButton({ userLocation }: { userLocation: UserLocation }) {
    const map = useMap();

    const recenter = () => {
        map.setView([userLocation.lat, userLocation.lng], 15, { animate: true });
    };

    return (
        <button
            onClick={recenter}
            className="absolute bottom-64 right-4 z-[1000] bg-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110"
            title="Recenter on me"
        >
            <Crosshair className="text-emerald-600" size={24} />
        </button>
    );
}

// Zoom controls component
function ZoomControls() {
    const map = useMap();

    const zoomIn = () => {
        map.zoomIn();
    };

    const zoomOut = () => {
        map.zoomOut();
    };

    return (
        <div className="absolute bottom-28 right-4 z-[1000] flex flex-col gap-2">
            <button
                onClick={zoomIn}
                className="bg-white p-3 rounded-lg shadow-lg hover:shadow-xl transition-all hover:scale-110 text-gray-700 hover:text-emerald-600 font-bold text-xl"
                title="Zoom in"
            >
                +
            </button>
            <button
                onClick={zoomOut}
                className="bg-white p-3 rounded-lg shadow-lg hover:shadow-xl transition-all hover:scale-110 text-gray-700 hover:text-emerald-600 font-bold text-xl"
                title="Zoom out"
            >
                −
            </button>
        </div>
    );
}


// Routing component for turn-by-turn directions
function RoutingMachine({ start, end }: { start: [number, number]; end: [number, number] }) {
    const map = useMap();

    useEffect(() => {
        if (!map) return;

        // Create destination marker icon
        const destinationIcon = L.divIcon({
            className: 'destination-marker',
            html: `
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#EF4444" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                    <circle cx="12" cy="10" r="3" fill="white" stroke="#EF4444"/>
                </svg>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32]
        });

        const routingControl = (L as any).Routing.control({
            waypoints: [
                L.latLng(start[0], start[1]),
                L.latLng(end[0], end[1])
            ],
            router: (L as any).Routing.osrmv1({
                serviceUrl: 'https://router.project-osrm.org/route/v1'
            }),
            lineOptions: {
                styles: [{ color: '#059669', weight: 4, opacity: 0.7 }]
            },
            show: false, // Hide turn-by-turn instructions panel
            addWaypoints: false,
            routeWhileDragging: false,
            draggableWaypoints: false,
            fitSelectedRoutes: false,
            showAlternatives: false,
            createMarker: (i: number, waypoint: any, n: number) => {
                // Only show marker at destination (index 1), hide start marker
                if (i === n - 1) {
                    return L.marker(waypoint.latLng, { icon: destinationIcon });
                }
                return null;
            }
        }).addTo(map);

        return () => {
            map.removeControl(routingControl);
        };
    }, [map, start, end]);

    return null;
}

// Loading skeleton for store list
const StoreListSkeleton: React.FC = () => (
    <div className="space-y-3">
        {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="bg-white rounded-xl p-4 animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            </div>
        ))}
    </div>
);

const Home: React.FC = () => {
    const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
    const [stores, setStores] = useState<Store[]>([]);
    const [filteredStores, setFilteredStores] = useState<Store[]>([]);
    const [selectedStore, setSelectedStore] = useState<Store | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [locationLoading, setLocationLoading] = useState(true);
    const [distanceFilter, setDistanceFilter] = useState<DistanceFilter>(5); // Default 5km
    const [showFilterMenu, setShowFilterMenu] = useState(false);
    const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
    const [showDirections, setShowDirections] = useState(false);
    const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });

    // State for cluster modal
    const [clusteredStores, setClusteredStores] = useState<Store[]>([]);
    const [showClusterModal, setShowClusterModal] = useState(false);

    // State for product search results
    const [productResults, setProductResults] = useState<any[]>([]);

    // State for category filter
    const [categoryFilter, setCategoryFilter] = useState<string>('all');

    const navigate = useNavigate();

    const showToast = (message: string, type: ToastType = 'success') => {
        setToast({ show: true, message, type });
    };

    // Check backend health on mount to verify mobile connectivity
    useEffect(() => {
        const checkHealth = async () => {
            try {
                await api.get('/health', { timeout: 2000 }); // Short timeout for check
            } catch (err: any) {
                console.error('Backend health check failed:', err);
                const backendUrl = api.defaults.baseURL?.replace('/api', '');
                showToast(`Cannot connect to server at ${backendUrl}. Check Firewall/Network.`, 'error');
            }
        };
        checkHealth();
    }, []);

    // Get user's live location with periodic updates
    useEffect(() => {
        const getUserLocation = async () => {
            setLocationLoading(true);
            const result = await getCurrentLocation();

            if (result.success && result.coordinates) {
                setUserLocation({
                    lat: result.coordinates.latitude,
                    lng: result.coordinates.longitude
                });
            } else {
                setUserLocation(null);
                showToast(result.error || 'Enable location in browser settings', 'error');
            }
            setLocationLoading(false);
        };

        getUserLocation();

        // Update location every 30 seconds
        const interval = setInterval(getUserLocation, 30000);
        return () => clearInterval(interval);
    }, []);

    // Fetch nearby stores based on distance filter
    useEffect(() => {
        if (!userLocation) return;

        const fetchStores = async () => {
            setLoading(true);
            try {
                const res = await api.get('/stores/nearby', {
                    params: {
                        lat: userLocation.lat,
                        lng: userLocation.lng,
                        radius: distanceFilter
                    }
                });

                const storesWithDistance = res.data.map((store: Store) => ({
                    ...store,
                    distance: calculateDistance(
                        { latitude: userLocation.lat, longitude: userLocation.lng },
                        { latitude: store.latitude, longitude: store.longitude }
                    )
                })).sort((a: Store, b: Store) => (a.distance || 0) - (b.distance || 0));

                setStores(storesWithDistance);
                setFilteredStores(storesWithDistance);
            } catch (err) {
                console.error('Failed to fetch stores:', err);
                showToast('Failed to load nearby stores', 'error');
                setStores([]);
                setFilteredStores([]);
            } finally {
                setLoading(false);
            }
        };

        fetchStores();
    }, [userLocation, distanceFilter]);

    // Handle search and category filter
    useEffect(() => {
        let baseStores = stores;

        // Apply category filter first
        if (categoryFilter !== 'all') {
            baseStores = stores.filter(store => store.category === categoryFilter);
        }

        // Then apply search query
        if (!searchQuery) {
            setFilteredStores(baseStores);
            setProductResults([]);
            return;
        }

        const searchStores = async () => {
            const query = searchQuery.toLowerCase();

            // Search by store name and address from category-filtered stores
            const storeMatches = baseStores.filter(store =>
                store.name.toLowerCase().includes(query) ||
                store.address.toLowerCase().includes(query)
            );

            // Search by product name
            try {
                const res = await api.get('/products/search', {
                    params: { query }
                });


                // Store product results for display
                setProductResults(res.data || []);

                const productStoreIds = new Set(res.data.map((p: any) => p.store_id));

                // Merge results: stores matching by name/address OR by product (filtered by category)
                const combinedMatches = baseStores.filter(store =>
                    storeMatches.some(s => s.id === store.id) ||
                    productStoreIds.has(store.id)
                );

                setFilteredStores(combinedMatches);
            } catch (error) {
                console.error('Product search error:', error);
                // Fallback to just store matches if product search fails
                setFilteredStores(storeMatches);
                setProductResults([]);
            }
        };

        searchStores();
    }, [searchQuery, stores, categoryFilter]);

    const handleStoreClick = (store: Store) => {
        setSelectedStore(store);
        setShowDirections(false);
    };

    const handleGetDirections = () => {
        if (!selectedStore) return;
        setShowDirections(true);
    };

    const openInGoogleMaps = () => {
        if (!selectedStore || !userLocation) return;
        const url = `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${selectedStore.latitude},${selectedStore.longitude}`;
        window.open(url, '_blank');
    };

    if (locationLoading || (loading && stores.length === 0)) {
        return <LoadingScreen />;
    }

    if (!userLocation) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50">
                <div className="text-center max-w-md p-8">
                    <MapPinIcon size={64} className="text-emerald-500 mx-auto mb-4 animate-bounce" />
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Location Access Needed</h2>
                    <p className="text-gray-600 mb-6">
                        Findbuy needs your location to show nearby stores and products.
                    </p>
                    <div className="bg-white/80 backdrop-blur rounded-xl p-4 text-left text-sm text-gray-700 mb-6 shadow-sm border border-emerald-100">
                        <p className="font-bold mb-2 text-emerald-800">How to enable:</p>
                        <ul className="space-y-2">
                            <li className="flex items-center gap-2">
                                <span className="bg-emerald-100 text-emerald-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">1</span>
                                <span>Click the 🔒 lock icon in URL bar</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="bg-emerald-100 text-emerald-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">2</span>
                                <span>Set Location to <span className="font-semibold text-emerald-700">Allow</span></span>
                            </li>
                        </ul>
                    </div>
                    <button
                        onClick={() => window.location.reload()}
                        className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
                    >
                        Retry Location Access
                    </button>
                </div>
            </div>
        );
    }



    const distanceOptions: DistanceFilter[] = [0.5, 1, 2, 5];

    return (
        <>
            {toast.show && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast({ ...toast, show: false })}
                />
            )}

            <div className="relative w-full bg-gray-50" style={{
                height: 'calc(100vh - 80px)', // Fixed height matching Navbar (h-20 = 80px)
                maxWidth: '100vw',
                overflowY: viewMode === 'list' ? 'auto' : 'hidden', // Scroll list, clip map
                overflowX: 'hidden'
            }}>
                {/* Search Bar */}
                <div className="absolute top-4 left-4 right-4 lg:left-1/2 lg:right-auto lg:transform lg:-translate-x-1/2 z-[1000] lg:w-full lg:max-w-2xl lg:px-4">
                    <div className="relative group">
                        <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 group-hover:text-emerald-500 transition-colors z-10" size={20} />
                        <input
                            type="text"
                            placeholder="Search stores or products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-14 pr-4 py-5 rounded-3xl shadow-2xl border-2 border-white/50 backdrop-blur-xl bg-white/98 focus:outline-none focus:ring-4 focus:ring-emerald-500/30 focus:border-emerald-400 text-gray-800 placeholder-gray-400 font-medium transition-all duration-300 hover:shadow-emerald-200/50"
                        />
                        {searchQuery && (
                            <button onClick={() => setSearchQuery('')} className="text-gray-400 hover:text-gray-600">
                                <X size={20} />
                            </button>
                        )}
                    </div>

                    {searchQuery && (productResults.length > 0 || filteredStores.length > 0) && (
                        <div className="mt-2 bg-white rounded-2xl shadow-2xl overflow-hidden max-h-96 overflow-y-auto border-2 border-emerald-100">
                            <div className="bg-gradient-to-r from-emerald-50 to-purple-50 px-4 py-2 border-b border-gray-200">
                                <span className="text-sm font-bold text-gray-700">
                                    {productResults.length > 0
                                        ? `Found ${productResults.length} ${productResults.length === 1 ? 'product' : 'products'}`
                                        : `Found ${filteredStores.length} ${filteredStores.length === 1 ? 'store' : 'stores'}`}
                                </span>
                            </div>
                            <div className="divide-y divide-gray-100">
                                {productResults.length > 0 ? (
                                    // Show products when product search has results
                                    productResults.slice(0, 5).map((product: any) => (
                                        <div
                                            key={product.product_id}
                                            onClick={() => {
                                                // Find the store and select it
                                                const store = stores.find(s => s.id === product.store_id);
                                                if (store) {
                                                    handleStoreClick(store);
                                                }
                                                setSearchQuery('');
                                            }}
                                            className="p-4 hover:bg-emerald-50 cursor-pointer transition-all group"
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h4 className="font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">
                                                            {product.product_name}
                                                        </h4>
                                                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                                                            {formatPrice(product.price)}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                                                        <Store size={14} className="text-gray-400" />
                                                        {product.store_name}
                                                    </p>
                                                    <p className="text-sm text-gray-500 mb-1 flex items-center gap-1">
                                                        <MapPinIcon size={12} />
                                                        {product.address}
                                                    </p>
                                                    <p className="text-sm font-semibold text-green-600 flex items-center gap-1">
                                                        <Navigation size={12} />
                                                        {(() => {
                                                            const store = stores.find(s => s.id === product.store_id);
                                                            return store ? formatDistance(store.distance || 0) : 'N/A';
                                                        })()} away
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        navigate(`/store/${product.store_id}`);
                                                    }}
                                                    className="ml-2 text-emerald-600 hover:text-emerald-800 text-xs font-medium hover:underline flex items-center gap-1"
                                                >
                                                    Store →
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    // Show stores when only store name/address matches
                                    filteredStores.slice(0, 5).map((store) => (
                                        <div
                                            key={store.id}
                                            onClick={() => {
                                                handleStoreClick(store);
                                                setSearchQuery('');
                                            }}
                                            className="p-4 hover:bg-emerald-50 cursor-pointer transition-all group"
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h4 className="font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">
                                                            {store.name}
                                                        </h4>
                                                        {store.business_type === 'product' && store.sale_type && (
                                                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 ${store.sale_type === 'retail' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                                                {store.sale_type === 'retail' ? <Store size={12} /> : <Truck size={12} />}
                                                                {store.sale_type === 'retail' ? 'Retail' : 'Wholesale'}
                                                            </span>
                                                        )}
                                                        {store.business_type === 'service' && (
                                                            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 flex items-center gap-1">
                                                                <Wrench size={12} />
                                                                Service
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                                                        <MapPinIcon size={12} />
                                                        {store.address}
                                                    </p>
                                                    <p className="text-sm font-semibold text-green-600 flex items-center gap-1">
                                                        <Navigation size={12} />
                                                        {formatDistance(store.distance || 0)} away
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        navigate(`/store/${store.id}`);
                                                    }}
                                                    className="ml-2 text-emerald-600 hover:text-emerald-800 text-xs font-medium hover:underline flex items-center gap-1"
                                                >
                                                    Details →
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                                {(productResults.length > 5 || (productResults.length === 0 && filteredStores.length > 5)) && (
                                    <div className="p-3 text-center text-sm text-gray-500 bg-gray-50">
                                        +{productResults.length > 0 ? productResults.length - 5 : filteredStores.length - 5} more. Refine your search to see more.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    {searchQuery && productResults.length === 0 && filteredStores.length === 0 && (
                        <div className="mt-2 bg-white rounded-xl shadow-lg p-4 text-center">
                            <p className="text-sm text-gray-600">No results found for "{searchQuery}"</p>
                        </div>
                    )}
                </div>

                {/* Filter and View Controls - Top Right */}
                <div className="absolute top-24 lg:top-4 right-4 z-[1000] flex gap-3">
                    <button
                        onClick={() => setShowFilterMenu(!showFilterMenu)}
                        className="bg-gradient-to-br from-white/98 to-white/95 backdrop-blur-xl p-4 rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 border-2 border-emerald-100 hover:border-emerald-300 flex items-center gap-3 group"
                    >
                        <Filter size={20} className="text-emerald-600 group-hover:rotate-180 transition-transform duration-500" />
                        <span className="text-sm font-bold text-gray-800 bg-emerald-100 px-3 py-1 rounded-full">{distanceFilter}km</span>
                    </button>

                    <button
                        onClick={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}
                        className="bg-gradient-to-br from-white/98 to-white/95 backdrop-blur-xl p-4 rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 border-2 border-emerald-100 hover:border-emerald-300 group"
                    >
                        {viewMode === 'map' ?
                            <List size={20} className="text-emerald-600 group-hover:scale-110 transition-transform" /> :
                            <MapIcon size={20} className="text-emerald-600 group-hover:scale-110 transition-transform" />
                        }
                    </button>
                </div>

                {/* Distance Filter Dropdown with Slider */}
                {showFilterMenu && (
                    <div className="absolute top-40 lg:top-16 right-4 z-[1001] bg-gradient-to-br from-white to-emerald-50 rounded-2xl shadow-2xl border-2 border-emerald-200 backdrop-blur-xl animate-in slide-in-from-top-5 duration-300 w-80 max-h-[calc(100vh-280px)] lg:max-h-[80vh] flex flex-col">

                        <div className="p-6 overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-emerald-400 scrollbar-track-emerald-100 hover:scrollbar-thumb-emerald-500 scrollbar-thumb-rounded-full scrollbar-track-rounded-full">
                            <div className="flex justify-between items-center mb-4">
                                <p className="text-sm font-bold text-gray-800 flex items-center gap-2">
                                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                                    Search Radius
                                </p>
                                <span className="text-2xl font-black text-emerald-600">{distanceFilter < 1 ? `${distanceFilter * 1000}m` : `${distanceFilter}km`}</span>
                            </div>

                            <div className="mb-4">
                                <input
                                    type="range"
                                    min="0.5"
                                    max="25"
                                    step="0.5"
                                    value={distanceFilter}
                                    onChange={(e) => setDistanceFilter(parseFloat(e.target.value))}
                                    className="w-full h-3 bg-gradient-to-r from-emerald-200 to-teal-200 rounded-full appearance-none cursor-pointer
                                        [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 
                                        [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-to-br 
                                        [&::-webkit-slider-thumb]:from-emerald-600 [&::-webkit-slider-thumb]:to-teal-600 
                                        [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:cursor-pointer
                                        [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white
                                        [&::-webkit-slider-thumb]:hover:scale-110 [&::-webkit-slider-thumb]:transition-transform
                                        [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:h-6 
                                        [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-gradient-to-br 
                                        [&::-moz-range-thumb]:from-emerald-600 [&::-moz-range-thumb]:to-teal-600 
                                        [&::-moz-range-thumb]:shadow-lg [&::-moz-range-thumb]:cursor-pointer
                                        [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white
                                        [&::-moz-range-thumb]:hover:scale-110 [&::-moz-range-thumb]:transition-transform"
                                />
                                <div className="flex justify-between text-xs text-gray-500 mt-2 px-1">
                                    <span>500m</span>
                                    <span>25km</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 gap-2 mb-4">
                                {[1, 2, 5, 10].map(km => (
                                    <button
                                        key={km}
                                        onClick={() => setDistanceFilter(km)}
                                        className={`px-3 py-2 rounded-lg text-xs font-bold transition-all duration-300 hover:scale-105 active:scale-95 ${distanceFilter === km
                                            ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg'
                                            : 'bg-white text-gray-700 hover:bg-emerald-50 border border-gray-200'
                                            }`}
                                    >
                                        {km}km
                                    </button>
                                ))}
                            </div>

                            {/* Category Filter Section */}
                            <div className="mb-6 border-t border-emerald-200 pt-4">
                                <p className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                                    Category Filter
                                </p>
                                <div className="grid grid-cols-3 gap-2">
                                    {[
                                        { value: 'all', label: 'All', icon: Building2 },
                                        { value: 'food', label: 'Food', icon: UtensilsCrossed },
                                        { value: 'grocery', label: 'Grocery', icon: ShoppingCart },
                                        { value: 'pharmacy', label: 'Pharmacy', icon: Pill },
                                        { value: 'fashion', label: 'Fashion', icon: Shirt },
                                        { value: 'electronics', label: 'Electronics', icon: Smartphone },
                                        { value: 'home', label: 'Home', icon: HomeIcon },
                                        { value: 'automotive', label: 'Auto', icon: Car },
                                        { value: 'beauty', label: 'Beauty', icon: Sparkles },
                                        { value: 'education', label: 'Education', icon: GraduationCap },
                                        { value: 'repair', label: 'Repair', icon: Wrench },
                                        { value: 'fitness', label: 'Fitness', icon: Dumbbell },
                                        { value: 'books', label: 'Books', icon: BookOpen },
                                        { value: 'art', label: 'Art', icon: Palette },
                                        { value: 'flowers', label: 'Flowers', icon: Flower2 },
                                        { value: 'other', label: 'Other', icon: Package }
                                    ].map(cat => {
                                        const IconComponent = cat.icon;
                                        return (
                                            <button
                                                key={cat.value}
                                                onClick={() => setCategoryFilter(cat.value)}
                                                className={`px-2 py-2 rounded-lg text-xs font-bold transition-all duration-300 hover:scale-105 active:scale-95 ${categoryFilter === cat.value
                                                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg'
                                                    : 'bg-white text-gray-700 hover:bg-emerald-50 border border-gray-200'
                                                    }`}
                                            >
                                                <div className="flex flex-col items-center gap-1">
                                                    <IconComponent size={18} />
                                                    <span className="text-[10px]">{cat.label}</span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-t border-emerald-100 bg-white/50 backdrop-blur rounded-b-2xl">
                            <button
                                onClick={() => setShowFilterMenu(false)}
                                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3 rounded-xl font-bold hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                            >
                                Apply Filters
                            </button>
                        </div>
                    </div>
                )}

                {/* Map View */}
                {viewMode === 'map' && (
                    <MapContainer
                        center={[userLocation.lat, userLocation.lng]}
                        zoom={14}
                        className="w-full h-full"
                        zoomControl={false}
                    >
                        <TileLayer
                            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                            attribution='&copy; OpenStreetMap &copy; CARTO'
                        />

                        <MapController center={[userLocation.lat, userLocation.lng]} />
                        <ZoomControls />
                        <RecenterButton userLocation={userLocation} />

                        {/* User Location Marker */}
                        <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
                            <Popup>
                                <div className="text-center font-semibold text-emerald-600">You are here</div>
                            </Popup>
                        </Marker>

                        {/* Distance Circle */}
                        <Circle
                            center={[userLocation.lat, userLocation.lng]}
                            radius={distanceFilter * 1000}
                            pathOptions={{ color: '#10B981', fillColor: '#10B981', fillOpacity: 0, weight: 2 }}
                        />

                        {/* Store Markers with Clustering */}
                        <MarkerClusterGroup
                            iconCreateFunction={createClusterCustomIcon}
                            onClick={(e: any) => {
                                const markers = e.layer.getAllChildMarkers();
                                console.log('Cluster clicked, markers:', markers.length);
                                console.log('filteredStores:', filteredStores);

                                const seenIds = new Set<string>();
                                const seenCoords = new Set<string>();
                                const clusterStoreList: Store[] = [];

                                markers.forEach((m: any, index: number) => {
                                    const pos = m.getLatLng();
                                    const coordKey = `${pos.lat.toFixed(6)},${pos.lng.toFixed(6)}`;
                                    console.log(`Marker ${index}: lat=${pos.lat}, lng=${pos.lng}`);

                                    // Skip if we already processed stores at this coordinate
                                    if (seenCoords.has(coordKey)) {
                                        console.log(`  -> Already processed this coordinate`);
                                        return;
                                    }
                                    seenCoords.add(coordKey);

                                    // Find ALL stores at this coordinate (not just first)
                                    const storesAtCoord = filteredStores.filter(s => {
                                        const latMatch = Math.abs(s.latitude - pos.lat) < 0.001;
                                        const lngMatch = Math.abs(s.longitude - pos.lng) < 0.001;
                                        return latMatch && lngMatch;
                                    });

                                    console.log(`  -> Found ${storesAtCoord.length} stores:`, storesAtCoord.map(s => s.name));

                                    // Add all stores at this location
                                    storesAtCoord.forEach(store => {
                                        if (!seenIds.has(store.id)) {
                                            console.log(`    -> Adding: ${store.name}`);
                                            seenIds.add(store.id);
                                            clusterStoreList.push(store);
                                        }
                                    });
                                });

                                console.log('Final cluster stores:', clusterStoreList);
                                setClusteredStores(clusterStoreList);
                                setShowClusterModal(true);
                            }}
                            spiderfyOnMaxZoom={false}
                            showCoverageOnHover={false}
                            zoomToBoundsOnClick={false}
                        >
                            {filteredStores
                                .filter(store => !(showDirections && selectedStore && store.id === selectedStore.id))
                                .map((store) => (
                                    <Marker
                                        key={store.id}
                                        position={[store.latitude, store.longitude]}
                                        icon={getCategoryStoreIcon(store.category)}
                                        eventHandlers={{
                                            click: () => handleStoreClick(store)
                                        }}
                                    >
                                        <Popup>
                                            <div className="min-w-[200px]">
                                                <h3 className="font-bold text-lg mb-1">{store.name}</h3>
                                                <p className="text-sm text-gray-600 mb-2">
                                                    {formatDistance(store.distance || 0)} away
                                                </p>
                                            </div>
                                        </Popup>
                                    </Marker>
                                ))}
                        </MarkerClusterGroup>

                        {/* Directions Route */}
                        {showDirections && selectedStore && (
                            <RoutingMachine
                                start={[userLocation.lat, userLocation.lng]}
                                end={[selectedStore.latitude, selectedStore.longitude]}
                            />
                        )}
                    </MapContainer>
                )}

                {/* List View */}
                {viewMode === 'list' && (
                    <div className="w-full h-full overflow-y-auto p-4 pt-44">
                        {loading ? (
                            <StoreListSkeleton />
                        ) : filteredStores.length === 0 ? (
                            <div className="text-center py-12">
                                <MapPinIcon size={64} className="text-gray-300 mx-auto mb-4" />
                                <p className="text-xl font-semibold text-gray-600">No stores found</p>
                                <p className="text-gray-500 mt-2">Try adjusting the distance filter</p>
                            </div>
                        ) : (
                            <div className="space-y-3 max-w-2xl mx-auto">
                                {filteredStores.map((store) => (
                                    <div
                                        key={store.id}
                                        onClick={() => handleStoreClick(store)}
                                        className="bg-gradient-to-br from-white to-gray-50/50 rounded-2xl p-5 shadow-lg hover:shadow-2xl hover:shadow-emerald-200/50 transition-all duration-300 cursor-pointer border-2 border-gray-100 hover:border-emerald-400 hover:scale-[1.02] active:scale-[0.98] group"
                                    >
                                        <div className="flex items-center gap-2 mb-2">
                                            <h3 className="font-bold text-lg text-gray-900">{store.name}</h3>
                                            {store.business_type === 'product' && store.sale_type && (
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${store.sale_type === 'retail' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                                    {store.sale_type === 'retail' ? '🏪 Retail' : '📦 Wholesale'}
                                                </span>
                                            )}
                                            {store.business_type === 'service' && (
                                                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700">
                                                    🛠️ Service
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-600 text-sm mb-1">
                                            <MapPinIcon size={14} />
                                            <span className="truncate">{store.address}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-600 text-sm mb-2">
                                            <Phone size={14} />
                                            <span>{store.contact_number}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-green-600 font-semibold flex items-center gap-1">
                                                <Navigation size={14} />
                                                {formatDistance(store.distance || 0)} away
                                            </span>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate(`/store/${store.id}`);
                                                }}
                                                className="text-emerald-600 font-medium text-sm hover:underline"
                                            >
                                                View Details →
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Store Info Card */}
                {selectedStore && (
                    <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl p-6 z-[1000] max-h-[50vh] overflow-y-auto">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <h2 className="text-2xl font-bold text-gray-900">{selectedStore.name}</h2>
                                    {selectedStore.business_type === 'product' && selectedStore.sale_type && (
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${selectedStore.sale_type === 'retail' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                            {selectedStore.sale_type === 'retail' ? '🏪 Retail' : '📦 Wholesale'}
                                        </span>
                                    )}
                                    {selectedStore.business_type === 'service' && (
                                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                                            🛠️ Service
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 text-gray-600 mb-2">
                                    <MapPinIcon size={16} />
                                    <span className="text-sm">{selectedStore.address}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600 mb-2">
                                    <Phone size={16} />
                                    <span className="text-sm">{selectedStore.contact_number}</span>
                                </div>
                                <div className="flex items-center gap-2 text-green-600 font-semibold">
                                    <Navigation size={16} />
                                    <span>{formatDistance(selectedStore.distance || 0)} away</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedStore(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={handleGetDirections}
                                className="flex-1 bg-gradient-to-r from-blue-600 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-emerald-700 transition-all flex items-center justify-center gap-2"
                            >
                                <Navigation size={18} />
                                {showDirections ? 'Hide Route' : 'Show Route'}
                            </button>
                            <button
                                onClick={openInGoogleMaps}
                                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all flex items-center justify-center gap-2"
                            >
                                <ExternalLink size={18} />
                                Open in Maps
                            </button>
                        </div>

                        <button
                            onClick={() => navigate(`/store/${selectedStore.id}`)}
                            className="w-full mt-3 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-all"
                        >
                            View Store Details
                        </button>
                    </div>
                )}

                {/* Cluster Modal - Grid view of stores in cluster */}
                {showClusterModal && clusteredStores.length > 0 && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[2000] p-4">
                        <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-hidden">
                            <div className="p-4 border-b flex justify-between items-center bg-gradient-to-r from-emerald-600 to-purple-600 text-white">
                                <h2 className="text-xl font-bold">{clusteredStores.length} Stores Nearby</h2>
                                <button
                                    onClick={() => setShowClusterModal(false)}
                                    className="hover:bg-white/20 p-2 rounded-full transition-all"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                            <div className="p-4 overflow-y-auto max-h-[60vh] grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {clusteredStores.map((store) => (
                                    <div
                                        key={store.id}
                                        onClick={() => {
                                            setShowClusterModal(false);
                                            handleStoreClick(store);
                                        }}
                                        className="bg-gray-50 rounded-xl p-4 hover:bg-emerald-50 cursor-pointer transition-all border-2 border-transparent hover:border-emerald-300"
                                    >
                                        <h3 className="font-bold text-gray-900 mb-1 truncate">{store.name}</h3>
                                        <p className="text-xs text-gray-500 mb-2 truncate">{store.address}</p>
                                        <div className="flex items-center gap-1 text-green-600 text-sm font-semibold">
                                            <Navigation size={12} />
                                            <span>{formatDistance(store.distance || 0)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default Home;

