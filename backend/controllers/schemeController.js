const Scheme = require('../models/Scheme');
const { validationResult } = require('express-validator');

// Get all schemes with filtering and pagination
exports.getAllSchemes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filters = { status: 'Active' };
    
    if (req.query.category) {
      filters.category = req.query.category;
    }
    
    if (req.query.type) {
      filters.type = req.query.type;
    }
    
    if (req.query.state) {
      filters.state = req.query.state;
    }

    if (req.query.gender && req.query.gender !== 'All') {
      filters['eligibility.gender'] = { $in: [req.query.gender, 'All'] };
    }

    if (req.query.minAge || req.query.maxAge) {
      const ageFilter = {};
      if (req.query.minAge) ageFilter.$lte = parseInt(req.query.maxAge) || 100;
      if (req.query.maxAge) ageFilter.$gte = parseInt(req.query.minAge) || 0;
      filters['eligibility.ageRange.min'] = ageFilter;
    }

    if (req.query.maxIncome) {
      filters.$or = [
        { 'eligibility.incomeLimit': null },
        { 'eligibility.incomeLimit': { $gte: parseInt(req.query.maxIncome) } }
      ];
    }

    // Execute query
    const schemes = await Scheme.find(filters)
      .sort({ featured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-__v');

    const total = await Scheme.countDocuments(filters);

    res.json({
      success: true,
      data: schemes,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalSchemes: total,
        hasNext: skip + schemes.length < total,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Error fetching schemes:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch schemes',
      message: error.message
    });
  }
};

// Search schemes
exports.searchSchemes = async (req, res) => {
  try {
    const { q: query } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    if (!query || query.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Search query must be at least 2 characters long'
      });
    }

    // Build search filters
    const filters = { status: 'Active' };
    
    // Add category filter if provided
    if (req.query.category) {
      filters.category = req.query.category;
    }
    
    if (req.query.type) {
      filters.type = req.query.type;
    }

    // Perform text search
    const schemes = await Scheme.searchSchemes(query.trim(), filters)
      .skip(skip)
      .limit(limit)
      .select('-__v');

    // Get total count for pagination
    const searchFilters = { 
      ...filters,
      $text: { $search: query.trim() }
    };
    const total = await Scheme.countDocuments(searchFilters);

    res.json({
      success: true,
      data: schemes,
      query: query.trim(),
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalSchemes: total,
        hasNext: skip + schemes.length < total,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Error searching schemes:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search schemes',
      message: error.message
    });
  }
};

// Get scheme by ID
exports.getSchemeById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const scheme = await Scheme.findById(id).select('-__v');
    
    if (!scheme) {
      return res.status(404).json({
        success: false,
        error: 'Scheme not found'
      });
    }

    // Increment view count
    await scheme.incrementViews();

    res.json({
      success: true,
      data: scheme
    });

  } catch (error) {
    console.error('Error fetching scheme:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid scheme ID format'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to fetch scheme',
      message: error.message
    });
  }
};

// Get featured schemes
exports.getFeaturedSchemes = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 6;
    
    const schemes = await Scheme.find({ 
      status: 'Active', 
      featured: true 
    })
    .sort({ createdAt: -1 })
    .limit(limit)
  .select('title shortDescription category type state benefits.financialAssistance createdAt');

    res.json({
      success: true,
      data: schemes
    });

  } catch (error) {
    console.error('Error fetching featured schemes:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch featured schemes',
      message: error.message
    });
  }
};

// Get scheme statistics
exports.getSchemeStats = async (req, res) => {
  try {
    const totalSchemes = await Scheme.countDocuments({ status: 'Active' });
    const centralSchemes = await Scheme.countDocuments({ status: 'Active', type: 'Central' });
    const stateSchemes = await Scheme.countDocuments({ status: 'Active', type: 'State' });
    
    // Get category-wise distribution
    const categoryStats = await Scheme.aggregate([
      { $match: { status: 'Active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Get state-wise distribution (for state schemes)
    const stateStats = await Scheme.aggregate([
      { $match: { status: 'Active', type: 'State' } },
      { $group: { _id: '$state', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        total: totalSchemes,
        central: centralSchemes,
        state: stateSchemes,
        categories: categoryStats,
        states: stateStats
      }
    });

  } catch (error) {
    console.error('Error fetching scheme stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch scheme statistics',
      message: error.message
    });
  }
};

// Create a new scheme
exports.createScheme = async (req, res) => {
  try {
    const scheme = new Scheme(req.body);
    await scheme.save();
    res.status(201).json({ success: true, data: scheme });
  } catch (error) {
    console.error('Error creating scheme:', error);
    res.status(400).json({ success: false, error: 'Failed to create scheme', message: error.message });
  }
};

// Update a scheme
exports.updateScheme = async (req, res) => {
  try {
    const { id } = req.params;
    const scheme = await Scheme.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!scheme) {
      return res.status(404).json({ success: false, error: 'Scheme not found' });
    }
    res.json({ success: true, data: scheme });
  } catch (error) {
    console.error('Error updating scheme:', error);
    res.status(400).json({ success: false, error: 'Failed to update scheme', message: error.message });
  }
};

// Delete a scheme
exports.deleteScheme = async (req, res) => {
  try {
    const { id } = req.params;
    const scheme = await Scheme.findByIdAndDelete(id);
    if (!scheme) {
      return res.status(404).json({ success: false, error: 'Scheme not found' });
    }
    res.json({ success: true, message: 'Scheme deleted successfully' });
  } catch (error) {
    console.error('Error deleting scheme:', error);
    res.status(400).json({ success: false, error: 'Failed to delete scheme', message: error.message });
  }
};