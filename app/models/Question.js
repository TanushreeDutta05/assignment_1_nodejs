const mongoose = require('mongoose');

const OptionSchema = new mongoose.Schema(
	{
		text: { type: String, required: true },
		isCorrect: { type: Boolean, default: false },
	},
	{ _id: false }
);

const QuestionSchema = new mongoose.Schema(
	{
		text: { type: String, required: true },
		categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category', index: true }],
		options: { type: [OptionSchema], validate: (v) => Array.isArray(v) && v.length >= 2 },
	},
	{ timestamps: true }
);

module.exports = mongoose.model('Question', QuestionSchema);


