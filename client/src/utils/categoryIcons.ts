import L from 'leaflet';

// Function to get category-specific icon with colored SVG
export const getCategoryStoreIcon = (category: string) => {
    // Map categories to colors
    const getCategoryColor = (cat: string): string => {
        const colors: Record<string, string> = {
            'food': '#EF4444',       // Red
            'grocery': '#10B981',    // Green
            'pharmacy': '#3B82F6',   // Blue
            'fashion': '#EC4899',    // Pink
            'electronics': '#8B5CF6',// Purple
            'home': '#F59E0B',       // Amber
            'automotive': '#6366F1', // Indigo
            'beauty': '#EC4899',     // Pink
            'education': '#3B82F6',  // Blue
            'repair': '#64748B',     // Slate
            'fitness': '#EF4444',    // Red
            'books': '#8B5CF6',      // Purple
            'art': '#EC4899',        // Pink
            'flowers': '#10B981',    // Green
            'other': '#6366F1'       // Indigo
        };
        return colors[cat] || '#4F46E5';
    };

    // Get category-specific SVG icon
    const getCategoryIcon = (cat: string): string => {
        const icons: Record<string, string> = {
            'all': '<path d="M3 21h18M5 21V7l8-4v18M19 21V10l-6-3"/><path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01"/>',
            'food': '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>',
            'grocery': '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
            'pharmacy': '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
            'fashion': '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4 .18 6.8L19 12v7"/><path d="M2 20c5.7 0 9.91-8.84 12-11"/><line x1="5" x2="11" y1="11" y2="17"/>',
            'electronics': '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
            'home': '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
            'automotive': '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
            'beauty': '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
            'education': '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
            'repair': '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
            'fitness': '<path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/>',
            'books': '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
            'art': '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
            'flowers': '<path d="M12 7.5a4.5 4.5 0 1 1 4.5 4.5M12 7.5A4.5 4.5 0 1 0 7.5 12M12 7.5V9m-4.5 3a4.5 4.5 0 1 0 4.5 4.5M7.5 12H9m7.5 0a4.5 4.5 0 1 1-4.5 4.5m4.5-4.5H15m-3 4.5V15"/><circle cx="12" cy="12" r="3"/><path d="m8 16 1.5-1.5"/><path d="M14.5 9.5 16 8"/><path d="m8 8 1.5 1.5"/><path d="M14.5 14.5 16 16"/>',
            'other': '<path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/>'
        };
        return icons[cat] || icons['other'];
    };

    const color = getCategoryColor(category);
    const iconPath = getCategoryIcon(category);

    // Category-specific icon SVG with outline style
    // Category-specific icon SVG with outline style
    // White Pin with Category-Colored Ring and Icon
    return L.divIcon({
        className: 'custom-store-marker',
        html: `
            <div style="filter: drop-shadow(0 3px 6px rgba(0,0,0,0.4)); transform-origin: bottom center;">
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="48" viewBox="0 0 32 40">
                    <!-- Pin Shape (White Body) -->
                    <path d="M16 0C7.2 0 0 7.2 0 16c0 10 16 24 16 24s16-14 16-24C32 7.2 24.8 0 16 0z" fill="white"/>
                    
                    <!-- Inner Circle (Filled with Category Color) -->
                    <circle cx="16" cy="16" r="11" fill="${color}" />
                    
                    <!-- Icon (White) -->
                    <g transform="translate(8, 8)">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            ${iconPath}
                        </svg>
                    </g>
                </svg>
            </div>
        `,
        iconSize: [40, 48],
        iconAnchor: [20, 48], // Bottom tip of the pin
        popupAnchor: [0, -48]
    });
};
