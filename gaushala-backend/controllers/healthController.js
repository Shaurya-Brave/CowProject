const mongoose = require('mongoose');
const HealthRecord = require('../models/HealthRecord');
const Cow = require('../models/Cow');

/**
 * POST /api/health — admin only
 */
exports.createHealthRecord = async (req, res, next) => {
  try {
    const { cow, diagnosis, treatment, doctorName, date } = req.body;
    if (!cow || !diagnosis) {
      return res.status(400).json({
        success: false,
        message: 'cow (id) and diagnosis are required.',
      });
    }
    if (!mongoose.Types.ObjectId.isValid(cow)) {
      return res.status(400).json({ success: false, message: 'Invalid cow id.' });
    }

    const exists = await Cow.findById(cow);
    if (!exists) {
      return res.status(404).json({ success: false, message: 'Cow not found.' });
    }

    const record = await HealthRecord.create({
      cow,
      diagnosis,
      treatment,
      doctorName,
      date: date || new Date(),
    });

    const populated = await HealthRecord.findById(record._id).populate('cow');
    res.status(201).json({ success: true, message: 'Health record created.', data: populated });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/health/:cowId — records for one cow (admin & viewer)
 */
exports.getHealthByCowId = async (req, res, next) => {
  try {
    const { cowId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(cowId)) {
      return res.status(400).json({ success: false, message: 'Invalid cow id.' });
    }

    const cow = await Cow.findById(cowId);
    if (!cow) {
      return res.status(404).json({ success: false, message: 'Cow not found.' });
    }

    const records = await HealthRecord.find({ cow: cowId })
      .populate('cow')
      .sort({ date: -1 });

    res.json({ success: true, count: records.length, data: records });
  } catch (err) {
    next(err);
  }
};
