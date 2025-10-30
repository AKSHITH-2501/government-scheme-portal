const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String, // Font Awesome or Material icon class name
    default: 'fas fa-folder'
  },
  color: {
    type: String, // Hex color code for category theming
    default: '#007bff'
  },
  schemeCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  collection: 'categories'
});

// Update scheme count when schemes are added/removed
categorySchema.methods.updateSchemeCount = async function() {
  const Scheme = mongoose.model('Scheme');
  const count = await Scheme.countDocuments({ category: this.name, status: 'Active' });
  this.schemeCount = count;
  return this.save();
};

module.exports = mongoose.model('Category', categorySchema);