const mongoose = require('mongoose');
const FeedingLog = require('../models/FeedingLog');
const Cow = require('../models/Cow');

/**
 * POST /api/feeding — admin only
 */
exports.createFeedingLog = async (req, res, next) => {
  try {
    const { cow, foodType, quantity, feedingTime } = req.body;
    if (!cow || foodType == null || quantity == null) {
      return res.status(400).json({
        success: false,
        message: 'cow (id), foodType, and quantity are required.',
      });
    }
    if (!mongoose.Types.ObjectId.isValid(cow)) {
      return res.status(400).json({ success: false, message: 'Invalid cow id.' });
    }

    const exists = await Cow.findById(cow);
    if (!exists) {
      return res.status(404).json({ success: false, message: 'Cow not found.' });
    }

    const log = await FeedingLog.create({
      cow,
      foodType,
      quantity,
      feedingTime: feedingTime || new Date(),
    });

    const populated = await FeedingLog.findById(log._id).populate('cow');
    res.status(201).json({ success: true, message: 'Feeding log created.', data: populated });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/feeding/:cowId — logs for one cow
 */
exports.getFeedingByCowId = async (req, res, next) => {
  try {
    const { cowId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(cowId)) {
      return res.status(400).json({ success: false, message: 'Invalid cow id.' });
    }

    const cow = await Cow.findById(cowId);
    if (!cow) {
      return res.status(404).json({ success: false, message: 'Cow not found.' });
    }

    const logs = await FeedingLog.find({ cow: cowId })
      .populate('cow')
      .sort({ feedingTime: -1 });

    res.json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    next(err);
  }
};
