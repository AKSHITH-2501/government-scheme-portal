const express = require('express');
const router = express.Router();

// Indian states and union territories
const states = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim',
  'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Lakshadweep', 'Puducherry',
  'Andaman and Nicobar Islands'
];

// GET /api/states - Get all states
router.get('/', async (req, res) => {
  try {
    const Scheme = require('../models/Scheme');
    
    // Get states that have active schemes
    const statesWithSchemes = await Scheme.distinct('state', { 
      status: 'Active', 
      type: 'State' 
    });

    // Create response with state info
    const stateData = states.map(state => ({
      name: state,
      hasSchemes: statesWithSchemes.includes(state),
      code: state.replace(/\s+/g, '_').toUpperCase()
    })).sort((a, b) => a.name.localeCompare(b.name));

    res.json({
      success: true,
      data: stateData
    });

  } catch (error) {
    console.error('Error fetching states:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch states',
      message: error.message
    });
  }
});

// GET /api/states/:state/schemes - Get schemes for a specific state
router.get('/:state/schemes', async (req, res) => {
  try {
    const { state } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const Scheme = require('../models/Scheme');
    
    const schemes = await Scheme.find({ 
      state: state, 
      status: 'Active' 
    })
    .sort({ featured: -1, createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .select('-__v');

    const total = await Scheme.countDocuments({ state: state, status: 'Active' });

    res.json({
      success: true,
      data: schemes,
      state: state,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalSchemes: total,
        hasNext: skip + schemes.length < total,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Error fetching state schemes:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch state schemes',
      message: error.message
    });
  }
});

module.exports = router;