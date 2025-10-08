const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema(
	{
		name: { type: String, trim: true },
		email: { type: String, required: true, unique: true, lowercase: true },
		passwordHash: { type: String, required: true },
		avatarPath: { type: String },
		isVerified: { type: Boolean, default: false },
		verificationCode: { type: String },
	},
	{ timestamps: true }
);

UserSchema.methods.comparePassword = async function (plain) {
	return bcrypt.compare(plain, this.passwordHash);
};

UserSchema.statics.hashPassword = async function (plain) {
	const salt = await bcrypt.genSalt(10);
	return bcrypt.hash(plain, salt);
};

module.exports = mongoose.model('User', UserSchema);


