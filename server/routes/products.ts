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

router.post('/', authenticate, (req: any, res) => {
    const { store_id, name, price, availability = 1 } = req.body;
    const id = uuidv4();
    try {
        db.prepare('INSERT INTO products (id, store_id, name, price, availability) VALUES (?,?,?,?,?)')
            .run(id, store_id, name, price, availability);
        res.status(201).json({ id });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.delete('/:id', authenticate, (req: any, res) => {
    try {
        db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
        res.json({ message: 'Deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Search stores by product name
router.get('/search', (req: any, res) => {
    try {
        const { query } = req.query;
        if (!query) {
            return res.json([]);
        }

        // Search for products matching the query and get their store info
        const results = db.prepare(`
            SELECT 
                p.id as product_id,
                p.name as product_name,
                p.price,
                p.availability,
                s.id as store_id,
                s.name as store_name,
                s.address,
                s.contact_number,
                s.latitude,
                s.longitude,
                s.category,
                s.business_type,
                s.sale_type
            FROM products p
            JOIN stores s ON p.store_id = s.id
            WHERE LOWER(p.name) LIKE LOWER(?)
            AND p.availability = 1
            ORDER BY p.name
        `).all(`%${query}%`);

        res.json(results);
    } catch (error) {
        console.error('Product search error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});



export default router;
