const path = require('path');
const User = require('../models/User');

exports.getProfile = async (req, res) => {
	try {
		const user = await User.findById(req.user.id).lean();
		if (!user) return res.status(404).json({ message: 'Not found' });
		delete user.passwordHash;
		delete user.verificationCode;
		return res.json(user);
	} catch (e) {
		return res.status(500).json({ message: 'Failed to get profile', error: e.message });
	}
};

exports.updateProfile = async (req, res) => {
	try {
		const update = {};
		if (req.body.name) update.name = req.body.name;
		if (req.file) update.avatarPath = path.join('uploads', 'avatars', path.basename(req.file.path));
		const user = await User.findByIdAndUpdate(req.user.id, update, { new: true }).lean();
		if (!user) return res.status(404).json({ message: 'Not found' });
		delete user.passwordHash;
		delete user.verificationCode;
		return res.json(user);
	} catch (e) {
		return res.status(500).json({ message: 'Failed to update profile', error: e.message });
	}
};


