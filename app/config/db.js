const mongoose = require('mongoose');

let isConnected = false;

async function connectToDatabase(mongoUri) {
	if (isConnected) return mongoose.connection;
	const uri = mongoUri || process.env.MONGODB_URI;
	mongoose.set('strictQuery', true);
	await mongoose.connect(uri, {
		serverSelectionTimeoutMS: 10000,
	});
	isConnected = true;
	console.log("MongoDB connected")
	return mongoose.connection;
}

module.exports = { connectToDatabase };


