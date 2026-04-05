const Cow = require('../models/Cow');

/**
 * GET /api/cows — list all cows (admin & viewer)
 */
exports.getCows = async (req, res, next) => {
  try {
    const cows = await Cow.find().sort({ createdAt: -1 });
    res.json({ success: true, count: cows.length, data: cows });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/cows/:id — single cow
 */
exports.getCowById = async (req, res, next) => {
  try {
    const cow = await Cow.findById(req.params.id);
    if (!cow) {
      return res.status(404).json({ success: false, message: 'Cow not found.' });
    }
    res.json({ success: true, data: cow });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/cows — admin only
 */
exports.createCow = async (req, res, next) => {
  try {
    const cow = await Cow.create(req.body);
    res.status(201).json({ success: true, message: 'Cow created.', data: cow });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/cows/:id — admin only
 */
exports.updateCow = async (req, res, next) => {
  try {
    const cow = await Cow.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!cow) {
      return res.status(404).json({ success: false, message: 'Cow not found.' });
    }
    res.json({ success: true, message: 'Cow updated.', data: cow });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/cows/:id — admin only
 */
exports.deleteCow = async (req, res, next) => {
  try {
    const cow = await Cow.findByIdAndDelete(req.params.id);
    if (!cow) {
      return res.status(404).json({ success: false, message: 'Cow not found.' });
    }
    res.json({ success: true, message: 'Cow deleted.', data: cow });
  } catch (err) {
    next(err);
  }
};
