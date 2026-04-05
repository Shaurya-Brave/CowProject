const mongoose = require('mongoose');

/**
 * Individual cow / cattle record for the Gaushala.
 */
const cowSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Cow name is required'],
      trim: true,
    },
    breed: {
      type: String,
      trim: true,
      default: '',
    },
    age: {
      type: Number,
      min: 0,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'unknown'],
      default: 'unknown',
    },
    dateOfArrival: {
      type: Date,
    },
    healthStatus: {
      type: String,
      trim: true,
      default: 'healthy',
    },
    milkProduction: {
      type: Number,
      min: 0,
      default: 0,
    },
    vaccinationStatus: {
      type: String,
      trim: true,
      default: '',
    },
    lastCheckupDate: {
      type: Date,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Cow', cowSchema);
