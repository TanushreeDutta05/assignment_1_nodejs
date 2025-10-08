const Category = require('../models/Category');
const Question = require('../models/Question');

exports.createCategory = async (req, res) => {
	try {
		const { name, description } = req.body;
		const cat = await Category.create({ name, description });
		return res.status(201).json(cat);
	} catch (e) {
		return res.status(500).json({ message: 'Create category failed', error: e.message });
	}
};

exports.listCategoriesWithCounts = async (_req, res) => {
	try {
		const result = await Category.aggregate([
			{
				$lookup: {
					from: Question.collection.name,
					let: { catId: '$_id' },
					pipeline: [
						{ $match: { $expr: { $in: ['$$catId', '$categories'] } } },
						{ $count: 'count' },
					],
					as: 'qCounts',
				},
			},
			{ $addFields: { totalQuestions: { $ifNull: [{ $arrayElemAt: ['$qCounts.count', 0] }, 0] } } },
			{ $project: { qCounts: 0 } },
		]);
		return res.json(result);
	} catch (e) {
		return res.status(500).json({ message: 'List categories failed', error: e.message });
	}
};


