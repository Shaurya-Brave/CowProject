const mongoose = require('mongoose');

/**
 * Feeding event for a cow.
 */
const feedingLogSchema = new mongoose.Schema(
  {
    cow: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cow',
      required: [true, 'Cow reference is required'],
    },
    foodType: {
      type: String,
      required: [true, 'Food type is required'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: 0,
    },
    feedingTime: {
      type: Date,
      required: [true, 'Feeding time is required'],
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FeedingLog', feedingLogSchema);
