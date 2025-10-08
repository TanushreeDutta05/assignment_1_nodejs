const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const { connectToDatabase } = require('./app/config/db');

const app = express();

// core middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// static for uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Swagger setup
const swaggerSpec = swaggerJsdoc({
	definition: {
		openapi: '3.0.0',
		info: { title: 'Assignment 1 API', version: '1.0.0', description: 'A comprehensive MongoDB API for Quiz App ' },
		servers: [
			{
				url: `http://localhost:${process.env.PORT || 4001}`,
				description: 'Development server'
			}
		],
		components: {
			securitySchemes: {
				bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
			},
		},
		security: [{ bearerAuth: [] }],
	},
	apis: [path.join(__dirname, 'app', 'routes', '*.js')],
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
	customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Assignment 1 API Documentation'
}));

// routes
const authRoutes = require('./app/routes/auth.routes');
const userRoutes = require('./app/routes/user.routes');
const categoryRoutes = require('./app/routes/category.routes');
const questionRoutes = require('./app/routes/question.routes');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/questions', questionRoutes);

// health
app.get('/health', (_req, res) => res.json({ ok: true }));

// start
const PORT = process.env.PORT || 4001;
connectToDatabase()
	.then(() => {
		app.listen(PORT, () => {
			console.log(`Server is running on port ${PORT}`);
			console.log(`Swagger Documentation: http://localhost:${PORT}/api-docs`);
			console.log(`Health Check: http://localhost:${PORT}/health`);
		});
	})
	.catch((err) => {
		console.error('Failed to connect DB', err);
		process.exit(1);
	});

module.exports = app;


