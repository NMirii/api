const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const buildTokenPayload = (user) => ({
  id: user._id,
  username: user.username,
});

const signToken = (user) =>
  jwt.sign(buildTokenPayload(user), process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email artıq mövcuddur" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, password: hashed });

    res
      .status(201)
      .json({ message: "Qeydiyyat ugurlu oldu", userId: user._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "İstifadəçi tapılmadı" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Şifrə yanlışdır" });

    if (!user.password) {
      return res.status(400).json({
        message: "Bu hesab Google ile yaradilib. Google login istifade edin.",
      });
    }

    const token = signToken(user);

    res.json({
      token,
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createOAuthResponse = (user) => ({
  token: signToken(user),
  user: { id: user._id, username: user.username, email: user.email },
});
