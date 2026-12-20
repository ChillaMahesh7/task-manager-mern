const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { validateRegister, validateLogin } = require('../utils/validators');

const userResponse = (user) => ({
  token: generateToken(user._id),
  user: { id: user._id, name: user.name, email: user.email },
});

exports.register = async (req, res, next) => {
  try {
    const errors = validateRegister(req.body);
    if (errors.length) return res.status(400).json({ message: 'Validation failed', errors });

    const { name, email, password } = req.body;
    const exists = await User.findOne({ email: email.trim().toLowerCase() });
    if (exists) return res.status(409).json({ message: 'Email is already registered' });

    const user = await User.create({ name, email, password });
    res.status(201).json(userResponse(user));
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const errors = validateLogin(req.body);
    if (errors.length) return res.status(400).json({ message: 'Validation failed', errors });

    const user = await User.findOne({ email: req.body.email.trim().toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(req.body.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json(userResponse(user));
  } catch (err) {
    next(err);
  }
};

exports.me = (req, res) => {
  const { _id, name, email } = req.user;
  res.json({ user: { id: _id, name, email } });
};
