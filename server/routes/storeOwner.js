const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get store owner's dashboard
router.get('/dashboard', authenticateToken, requireRole(['store_owner']), async (req, res) => {
  try {
    const userId = req.user.id;

    // Get store owned by this user
    const storeResult = await pool.query(
      'SELECT id, name FROM stores WHERE owner_id = $1',
      [userId]
    );

    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'No store found for this user' });
    }

    const store = storeResult.rows[0];

    // Get store statistics
    const statsResult = await pool.query(`
      SELECT 
        COUNT(r.id) as total_ratings,
        COALESCE(AVG(r.rating), 0) as average_rating
      FROM ratings r
      WHERE r.store_id = $1
    `, [store.id]);

    const stats = statsResult.rows[0];

    res.json({
      store: {
        id: store.id,
        name: store.name
      },
      totalRatings: parseInt(stats.total_ratings),
      averageRating: parseFloat(stats.average_rating).toFixed(1)
    });
  } catch (error) {
    console.error('Store owner dashboard error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get users who rated the store
router.get('/ratings', authenticateToken, requireRole(['store_owner']), async (req, res) => {
  try {
    const userId = req.user.id;
    const { sortBy = 'created_at', sortOrder = 'desc' } = req.query;

    // Get store owned by this user
    const storeResult = await pool.query(
      'SELECT id FROM stores WHERE owner_id = $1',
      [userId]
    );

    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'No store found for this user' });
    }

    const storeId = storeResult.rows[0].id;

    // Get ratings for this store
    const result = await pool.query(`
      SELECT 
        r.id,
        r.rating,
        r.created_at,
        r.updated_at,
        u.name as user_name,
        u.email as user_email,
        u.address as user_address
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = $1
      ORDER BY ${sortBy} ${sortOrder.toUpperCase()}
    `, [storeId]);

    res.json({
      ratings: result.rows
    });
  } catch (error) {
    console.error('Get store ratings error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get store details
router.get('/store', authenticateToken, requireRole(['store_owner']), async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(`
      SELECT 
        s.id,
        s.name,
        s.email,
        s.address,
        s.created_at,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.owner_id = $1
      GROUP BY s.id, s.name, s.email, s.address, s.created_at
    `, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'No store found for this user' });
    }

    const store = result.rows[0];
    res.json({
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating: parseFloat(store.average_rating).toFixed(1),
        totalRatings: parseInt(store.total_ratings),
        createdAt: store.created_at
      }
    });
  } catch (error) {
    console.error('Get store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
