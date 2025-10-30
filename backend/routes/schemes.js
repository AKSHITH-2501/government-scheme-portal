const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

const schemeController = require('../controllers/schemeController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// GET /api/schemes - Get all schemes with filtering
router.get('/', schemeController.getAllSchemes);

// GET /api/schemes/search - Search schemes
router.get('/search', schemeController.searchSchemes);

// GET /api/schemes/featured - Get featured schemes
router.get('/featured', schemeController.getFeaturedSchemes);

// GET /api/schemes/stats - Get scheme statistics
router.get('/stats', schemeController.getSchemeStats);

// GET /api/schemes/:id - Get scheme by ID
router.get('/:id', schemeController.getSchemeById);


// POST /api/schemes - Create a new scheme (admin only)
router.post('/', authenticateToken, requireAdmin, schemeController.createScheme);

// PUT /api/schemes/:id - Update a scheme (admin only)
router.put('/:id', authenticateToken, requireAdmin, schemeController.updateScheme);

// DELETE /api/schemes/:id - Delete a scheme (admin only)
router.delete('/:id', authenticateToken, requireAdmin, schemeController.deleteScheme);

module.exports = router;