const mongoose = require('mongoose');

const AnswerSchema = new mongoose.Schema(
	{
		userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
		questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true, index: true },
		selectedOptionText: { type: String, required: true },
		submittedAt: { type: Date, default: Date.now },
		timezoneOffsetMin: { type: Number, default: 0 },
	},
	{ timestamps: true }
);

AnswerSchema.index({ userId: 1, questionId: 1 }, { unique: true });

module.exports = mongoose.model('Answer', AnswerSchema);


