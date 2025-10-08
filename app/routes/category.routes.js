const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const CategoryController = require('../controllers/category.controller');

/**
 * @openapi
 * /api/categories:
 *   post:
 *     summary: Create a new category
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Geography"
 *               description:
 *                 type: string
 *                 example: "Questions related to world geography"
 *     responses:
 *       201:
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                   example: "66c6f0b9e1d2f5041b7fd123"
 *                 name:
 *                   type: string
 *                   example: "Geography"
 *                 description:
 *                   type: string
 *                   example: "Questions related to world geography"
 */
router.post('/', auth(true), CategoryController.createCategory);

/**
 * @openapi
 * /api/categories/with-counts:
 *   get:
 *     summary: List categories with total question counts (aggregation)
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     example: "66c6f0b9e1d2f5041b7fd456"
 *                   name:
 *                     type: string
 *                     example: "Science"
 *                   description:
 *                     type: string
 *                     example: "General science questions"
 *                   totalQuestions:
 *                     type: integer
 *                     example: 12
 */
router.get('/with-counts', CategoryController.listCategoriesWithCounts);

module.exports = router;


