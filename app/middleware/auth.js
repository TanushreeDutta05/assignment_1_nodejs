const jwt = require('jsonwebtoken');

function auth(required = true) {
	return function (req, res, next) {
		const header = req.headers.authorization || '';
		const token = header.startsWith('Bearer ') ? header.slice(7) : null;
		if (!token) {
			if (required) return res.status(401).json({ message: 'Unauthorized' });
			return next();
		}
		try {
			const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret');
			req.user = { id: payload.id };
			return next();
		} catch (e) {
			return res.status(401).json({ message: 'Invalid token' });
		}
	};
}

module.exports = auth;


