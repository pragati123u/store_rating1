const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateRating } = require('../middleware/validation');

const router = express.Router();

// Submit or update rating for a store
router.post('/:storeId', authenticateToken, validateRating, async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    // Check if store exists
    const storeResult = await pool.query(
      'SELECT id FROM stores WHERE id = $1',
      [storeId]
    );

    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if user already rated this store
    const existingRating = await pool.query(
      'SELECT id, rating FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    if (existingRating.rows.length > 0) {
      // Update existing rating
      await pool.query(
        'UPDATE ratings SET rating = $1 WHERE user_id = $2 AND store_id = $3',
        [rating, userId, storeId]
      );

      res.json({ 
        message: 'Rating updated successfully',
        rating: rating
      });
    } else {
      // Create new rating
      await pool.query(
        'INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)',
        [userId, storeId, rating]
      );

      res.status(201).json({ 
        message: 'Rating submitted successfully',
        rating: rating
      });
    }
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user's rating for a specific store
router.get('/:storeId', authenticateToken, async (req, res) => {
  try {
    const { storeId } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      'SELECT rating FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    if (result.rows.length === 0) {
      return res.json({ rating: null });
    }

    res.json({ rating: result.rows[0].rating });
  } catch (error) {
    console.error('Get rating error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete rating
router.delete('/:storeId', authenticateToken, async (req, res) => {
  try {
    const { storeId } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      'DELETE FROM ratings WHERE user_id = $1 AND store_id = $2 RETURNING id',
      [userId, storeId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    res.json({ message: 'Rating deleted successfully' });
  } catch (error) {
    console.error('Delete rating error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get ratings for a store (store owner and admin)
router.get('/store/:storeId', authenticateToken, requireRole(['admin', 'store_owner']), async (req, res) => {
  try {
    const { storeId } = req.params;
    const userId = req.user.id;

    // If user is store owner, check if they own this store
    if (req.user.role === 'store_owner') {
      const storeResult = await pool.query(
        'SELECT owner_id FROM stores WHERE id = $1',
        [storeId]
      );

      if (storeResult.rows.length === 0) {
        return res.status(404).json({ message: 'Store not found' });
      }

      if (storeResult.rows[0].owner_id !== userId) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const { sortBy = 'created_at', sortOrder = 'desc' } = req.query;

    const result = await pool.query(`
      SELECT 
        r.id,
        r.rating,
        r.created_at,
        r.updated_at,
        u.name as user_name,
        u.email as user_email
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

module.exports = router;
