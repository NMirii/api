const router = require("express").Router();
const {
  register,
  login,
  createOAuthResponse,
} = require("../controllers/auth.controller");
const { passport, hasGoogleEnv } = require("../config/passport");

router.post("/register", register);
router.post("/login", login);

router.get("/google", (req, res, next) => {
  if (!hasGoogleEnv) {
    return res.status(501).json({ message: "Google OAuth is not configured" });
  }
  return passport.authenticate("google", { scope: ["profile", "email"] })(
    req,
    res,
    next
  );
});

router.get("/google/callback", (req, res, next) => {
  if (!hasGoogleEnv) {
    return res.status(501).json({ message: "Google OAuth is not configured" });
  }
  return passport.authenticate("google", { session: false }, (err, user) => {
    if (err || !user) {
      return res.status(401).json({ message: "Google authentication failed" });
    }
    return res.json(createOAuthResponse(user));
  })(req, res, next);
});

module.exports = router;
