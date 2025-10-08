const jwt = require('jsonwebtoken');
const User = require('../models/User');

function signToken(userId) {
	return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
}

exports.signup = async (req, res) => {
	try {
		const { name, email, password } = req.body;
		if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
		const existing = await User.findOne({ email });
		if (existing) return res.status(409).json({ message: 'Email already used' });
		const passwordHash = await User.hashPassword(password);
		const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
		const user = await User.create({ name, email, passwordHash, verificationCode, isVerified: false });
		return res.status(201).json({ message: 'Signup successful. Verify email using code.', verificationCode, userId: user._id });
	} catch (e) {
		return res.status(500).json({ message: 'Signup failed', error: e.message });
	}
};

exports.verifyEmail = async (req, res) => {
	try {
		const { userId, code } = req.body;
		const user = await User.findById(userId);
		if (!user) return res.status(404).json({ message: 'User not found' });
		if (user.verificationCode !== code) return res.status(400).json({ message: 'Invalid code' });
		user.isVerified = true;
		user.verificationCode = undefined;
		await user.save();
		return res.json({ message: 'Email verified' });
	} catch (e) {
		return res.status(500).json({ message: 'Verification failed', error: e.message });
	}
};

exports.login = async (req, res) => {
	try {
		const { email, password } = req.body;
		const user = await User.findOne({ email });
		if (!user) return res.status(401).json({ message: 'Invalid credentials' });
		const ok = await user.comparePassword(password);
		if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
		if (!user.isVerified) return res.status(403).json({ message: 'Email not verified' });
		const token = signToken(user._id);
		return res.json({ token });
	} catch (e) {
		return res.status(500).json({ message: 'Login failed', error: e.message });
	}
};


