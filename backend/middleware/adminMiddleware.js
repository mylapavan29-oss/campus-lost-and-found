
const adminMiddleware = (req, res, next) => {
  // Check whether user is logged in
  if (!req.user) {
    return res.status(401).json({
      message: "Please login first"
    });
  }

  // Check whether logged-in user is an admin
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin access required"
    });
  }

  next();
};

module.exports = adminMiddleware;
