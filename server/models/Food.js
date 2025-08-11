// server/models/Food.js

const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  category: { type: String, default: 'Uncategorized' },
  description: { type: String, default: '' },
  is_indian_food: { type: Boolean, default: true },
  calories_per_100g: { type: Number, required: true },

  measures: [
    {
      unit_name: { type: String, required: true },
      approx_weight_g: { type: Number, required: true }
    }
  ]
}, { timestamps: true });

const Food = mongoose.model('Food', foodSchema);

module.exports = Food;