import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// Get ALL stores owned by current owner (main stores + branches)
router.get('/my', authenticate, (req: any, res) => {
    console.log('[/my endpoint hit] User:', req.user);
    if (req.user.role !== 'owner') return res.status(403).json({ error: 'Forbidden' });
    try {
        // Get all stores owned by this user
        const stores = db.prepare('SELECT * FROM stores WHERE owner_id = ? ORDER BY is_branch ASC, created_at ASC').all(req.user.id) as any[];
        console.log('[/my endpoint] Stores found:', stores.length);

        if (stores.length === 0) {
            return res.status(404).json({ error: 'No store found' });
        }

        // Get products for each store
        const storesWithProducts = stores.map((store: any) => {
            const products = db.prepare('SELECT * FROM products WHERE store_id = ?').all(store.id);
            return { ...store, products };
        });

        // Return first store for backward compatibility, but include all stores
        const mainStore = storesWithProducts.find((s: any) => !s.is_branch) || storesWithProducts[0];
        res.json({
            ...mainStore,
            allStores: storesWithProducts,
            branches: storesWithProducts.filter((s: any) => s.is_branch)
        });
    } catch (error) {
        console.error('[/my endpoint] Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get nearby stores within radius
router.get('/nearby', (req, res) => {
    const { lat, lng, radius = 2 } = req.query;

    if (!lat || !lng) {
        return res.status(400).json({ error: 'Latitude and longitude required' });
    }

    try {
        // Get all stores with complete profiles only (including branches)
        const stores = db.prepare('SELECT * FROM stores WHERE category IS NOT NULL AND business_type IS NOT NULL AND description IS NOT NULL').all() as any[];

        // Filter by radius using Haversine formula
        const nearbyStores = stores.filter(store => {
            const distance = calculateHaversineDistance(
                parseFloat(lat as string),
                parseFloat(lng as string),
                store.latitude,
                store.longitude
            );
            return distance <= parseFloat(radius as string);
        });

        res.json(nearbyStores);
    } catch (error) {
        console.error('Error fetching nearby stores:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Haversine formula to calculate distance
function calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

router.get('/search', (req, res) => {
    const { product, lat, lng, radius = 50 } = req.query;
    try {
        let query = `
      SELECT DISTINCT s.*, p.price as product_price
      FROM stores s
      JOIN products p ON s.id = p.store_id
      WHERE p.availability = 1
    `;
        const params: any[] = [];
        if (product) {
            query += ` AND p.name LIKE ?`;
            params.push(`%${product}%`);
        }
        const stores = db.prepare(query).all(...params) as any[];
        res.json(stores);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get branches of a specific store
router.get('/:id/branches', (req, res) => {
    try {
        const branches = db.prepare('SELECT * FROM stores WHERE parent_store_id = ?').all(req.params.id) as any[];
        res.json(branches);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.get('/:id', (req, res) => {
    const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(req.params.id) as any;
    if (!store) return res.status(404).json({ error: 'Store not found' });
    const products = db.prepare('SELECT * FROM products WHERE store_id = ?').all(req.params.id);

    // Get branches if this is a main store
    const branches = db.prepare('SELECT * FROM stores WHERE parent_store_id = ?').all(req.params.id);

    res.json({ ...store, products, branches });
});

// Create or update main store
router.post('/', authenticate, (req: any, res) => {
    console.log('[POST /stores] User:', req.user);
    console.log('[POST /stores] Body:', req.body);

    if (req.user.role !== 'owner') {
        console.log('[POST /stores] Forbidden - user role is:', req.user.role);
        return res.status(403).json({ error: 'Forbidden' });
    }

    const { name, latitude, longitude, contact_number, address, category, business_type, sale_type, description, storeId } = req.body;

    try {
        // If storeId provided, update that specific store
        if (storeId) {
            const existingStore = db.prepare('SELECT * FROM stores WHERE id = ? AND owner_id = ?').get(storeId, req.user.id) as any;
            if (!existingStore) {
                return res.status(404).json({ error: 'Store not found' });
            }
            db.prepare('UPDATE stores SET name=?, latitude=?, longitude=?, contact_number=?, address=?, category=?, business_type=?, sale_type=?, description=? WHERE id=?')
                .run(name, latitude, longitude, contact_number, address, category, business_type, sale_type, description, storeId);
            return res.json({ id: storeId });
        }

        // Check if user has a main store (non-branch)
        const existingMainStore = db.prepare('SELECT id FROM stores WHERE owner_id = ? AND is_branch = 0').get(req.user.id) as any;

        if (existingMainStore) {
            console.log('[POST /stores] Updating existing main store:', existingMainStore.id);
            db.prepare('UPDATE stores SET name=?, latitude=?, longitude=?, contact_number=?, address=?, category=?, business_type=?, sale_type=?, description=? WHERE id=?')
                .run(name, latitude, longitude, contact_number, address, category, business_type, sale_type, description, existingMainStore.id);
            res.json({ id: existingMainStore.id });
        } else {
            console.log('[POST /stores] Creating new main store');
            const id = uuidv4();
            db.prepare('INSERT INTO stores (id, owner_id, name, latitude, longitude, contact_number, address, category, business_type, sale_type, description, is_branch) VALUES (?,?,?,?,?,?,?,?,?,?,?,0)')
                .run(id, req.user.id, name, latitude, longitude, contact_number, address, category, business_type, sale_type, description);
            res.status(201).json({ id });
        }
    } catch (error) {
        console.error('[POST /stores] Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create a new branch
router.post('/branches', authenticate, (req: any, res) => {
    console.log('[POST /stores/branches] User:', req.user);
    console.log('[POST /stores/branches] Body:', req.body);

    if (req.user.role !== 'owner') {
        return res.status(403).json({ error: 'Forbidden' });
    }

    const { parent_store_id, name, latitude, longitude, contact_number, address, category, business_type, sale_type, description } = req.body;

    try {
        // Verify parent store belongs to this owner
        const parentStore = db.prepare('SELECT * FROM stores WHERE id = ? AND owner_id = ?').get(parent_store_id, req.user.id) as any;
        if (!parentStore) {
            return res.status(404).json({ error: 'Parent store not found' });
        }

        const id = uuidv4();
        db.prepare('INSERT INTO stores (id, owner_id, parent_store_id, name, latitude, longitude, contact_number, address, category, business_type, sale_type, description, is_branch) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)')
            .run(id, req.user.id, parent_store_id, name, latitude, longitude, contact_number, address, category, business_type, sale_type, description);

        console.log('[POST /stores/branches] Created branch:', id);
        res.status(201).json({ id });
    } catch (error) {
        console.error('[POST /stores/branches] Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Delete a branch
router.delete('/branches/:id', authenticate, (req: any, res) => {
    if (req.user.role !== 'owner') {
        return res.status(403).json({ error: 'Forbidden' });
    }

    try {
        // Verify branch belongs to this owner and is actually a branch
        const branch = db.prepare('SELECT * FROM stores WHERE id = ? AND owner_id = ? AND is_branch = 1').get(req.params.id, req.user.id) as any;
        if (!branch) {
            return res.status(404).json({ error: 'Branch not found' });
        }

        // Delete branch products first
        db.prepare('DELETE FROM products WHERE store_id = ?').run(req.params.id);
        // Delete branch
        db.prepare('DELETE FROM stores WHERE id = ?').run(req.params.id);

        res.json({ success: true });
    } catch (error) {
        console.error('[DELETE /stores/branches] Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update a branch
router.put('/branches/:id', authenticate, (req: any, res) => {
    if (req.user.role !== 'owner') {
        return res.status(403).json({ error: 'Forbidden' });
    }

    const { name, latitude, longitude, contact_number, address, category, business_type, sale_type, description } = req.body;

    try {
        // Verify branch belongs to this owner and is actually a branch
        const branch = db.prepare('SELECT * FROM stores WHERE id = ? AND owner_id = ? AND is_branch = 1').get(req.params.id, req.user.id) as any;
        if (!branch) {
            return res.status(404).json({ error: 'Branch not found' });
        }

        db.prepare('UPDATE stores SET name=?, latitude=?, longitude=?, contact_number=?, address=?, category=?, business_type=?, sale_type=?, description=? WHERE id=?')
            .run(name, latitude, longitude, contact_number, address, category, business_type, sale_type, description, req.params.id);

        console.log('[PUT /stores/branches] Updated branch:', req.params.id);
        res.json({ id: req.params.id });
    } catch (error) {
        console.error('[PUT /stores/branches] Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
