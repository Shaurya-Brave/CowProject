/**
 * Restricts route to users whose role is in allowedRoles (e.g. ['admin']).
 * Use after authMiddleware so req.user is set.
 */
const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. Insufficient permissions for this action.',
    });
  }
  next();
};

module.exports = { requireRole };
