const mongoose = require('mongoose');
const Question = require('../models/Question');
const Category = require('../models/Category');
const Answer = require('../models/Answer');

exports.createQuestion = async (req, res) => {
	try {
		const { text, categories, options } = req.body;
		if (!Array.isArray(categories) || categories.length === 0) {
			return res.status(400).json({ message: 'At least one category required' });
		}
		const categoryIds = categories.map((id) => new mongoose.Types.ObjectId(id));
		const exists = await Category.countDocuments({ _id: { $in: categoryIds } });
		if (exists !== categoryIds.length) return res.status(400).json({ message: 'Invalid category Ids' });
		if (!Array.isArray(options) || options.length < 2) return res.status(400).json({ message: 'At least 2 options' });
		const question = await Question.create({ text, categories: categoryIds, options });
		return res.status(201).json(question);
	} catch (e) {
		return res.status(500).json({ message: 'Create question failed', error: e.message });
	}
};

exports.listQuestionsByCategory = async (req, res) => {
	try {
		const { categoryId } = req.params;
		const catObj = new mongoose.Types.ObjectId(categoryId);
		const questions = await Question.aggregate([
			{ $match: { categories: catObj } },
			{ $project: { text: 1, options: { text: 1 } } },
		]);
		return res.json(questions);
	} catch (e) {
		return res.status(500).json({ message: 'List questions failed', error: e.message });
	}
};

exports.submitAnswer = async (req, res) => {
	try {
		const { questionId, selectedOptionText, timezoneOffsetMin } = req.body;
		const question = await Question.findById(questionId).lean();
		if (!question) return res.status(404).json({ message: 'Question not found' });
		const option = (question.options || []).find((o) => o.text === selectedOptionText);
		if (!option) return res.status(400).json({ message: 'Invalid option' });
		const answer = await Answer.findOneAndUpdate(
			{ userId: req.user.id, questionId },
			{ selectedOptionText, timezoneOffsetMin: timezoneOffsetMin || 0, submittedAt: new Date() },
			{ new: true, upsert: true }
		);
		return res.status(201).json({ correct: !!option.isCorrect, answerId: answer._id });
	} catch (e) {
		return res.status(500).json({ message: 'Submit answer failed', error: e.message });
	}
};

exports.searchByQuestionWithUserAnswer = async (req, res) => {
	try {
		const { q, userId, tzOffsetMin } = req.query;
		const match = q ? { text: { $regex: q, $options: 'i' } } : {};
		const pipeline = [
			{ $match: match },
			{
				$lookup: {
					from: Answer.collection.name,
					let: { qid: '$_id' },
					pipeline: [
						{ $match: { $expr: { $and: [{ $eq: ['$questionId', '$$qid'] }, { $eq: ['$userId', new mongoose.Types.ObjectId(userId)] }] } } },
						{ $project: { selectedOptionText: 1, submittedAt: 1, timezoneOffsetMin: 1 } },
					],
					as: 'userAnswer',
				},
			},
			{ $addFields: { userAnswer: { $arrayElemAt: ['$userAnswer', 0] } } },
			{
				$addFields: {
					submittedLocalTime: {
						$cond: [
							{ $ifNull: ['$userAnswer', false] },
							{
								$dateToString: {
									date: '$userAnswer.submittedAt',
									timezone: {
										$concat: [
											'UTC',
											{
												$cond: [
													{ $gte: [tzOffsetMin ? Number(tzOffsetMin) : 0, 0] },
													'',
												],
											},
											{
												$toString: { $divide: [tzOffsetMin ? Number(tzOffsetMin) : 0, 60] },
											},
										]
									},
									format: '%Y-%m-%d %H:%M:%S',
								},
							},
							null,
						],
					},
				},
			},
			{ $project: { options: 0 } },
		];
		const results = await Question.aggregate(pipeline);
		return res.json(results);
	} catch (e) {
		return res.status(500).json({ message: 'Search failed', error: e.message });
	}
};


