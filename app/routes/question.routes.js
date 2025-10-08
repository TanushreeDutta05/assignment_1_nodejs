const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const QuestionController = require('../controllers/question.controller');

/**
 * @openapi
 * /api/questions:
 *   post:
 *     summary: Create a question with multiple categories and options
 *     tags: [Questions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - text
 *               - categories
 *               - options
 *             properties:
 *               text:
 *                 type: string
 *                 example: "What is the capital of France?"
 *               categories:
 *                 type: array
 *                 items:
 *                   type: string
 *                   description: MongoDB ObjectId of a category
 *                 example: ["66c6f0b9e1d2f5041b7fdabc", "66c6f0b9e1d2f5041b7fddef"]
 *               options:
 *                 type: array
 *                 minItems: 2
 *                 items:
 *                   type: object
 *                   required:
 *                     - text
 *                   properties:
 *                     text:
 *                       type: string
 *                       example: "Paris"
 *                     isCorrect:
 *                       type: boolean
 *                       default: false
 *                       example: true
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
 *                 text:
 *                   type: string
 *                 categories:
 *                   type: array
 *                   items:
 *                     type: string
 *                 options:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       text:
 *                         type: string
 *                       isCorrect:
 *                         type: boolean
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 */
router.post('/', auth(true), QuestionController.createQuestion);

/**
 * @openapi
 * /api/questions/by-category/{categoryId}:
 *   get:
 *     summary: List questions for a category (only text and options)
 *     tags: [Questions]
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *           description: MongoDB ObjectId of category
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
 *                   text:
 *                     type: string
 *                   options:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         text:
 *                           type: string
 */
router.get('/by-category/:categoryId', QuestionController.listQuestionsByCategory);

/**
 * @openapi
 * /api/questions/search:
 *   get:
 *     summary: Search questions and include a specific user's answer (if any)
 *     tags: [Questions]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: false
 *         schema:
 *           type: string
 *           description: Text search in question
 *       - in: query
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           description: MongoDB ObjectId of the user
 *       - in: query
 *         name: tzOffsetMin
 *         required: false
 *         schema:
 *           type: integer
 *           description: Timezone offset in minutes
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
 *                   text:
 *                     type: string
 *                   userAnswer:
 *                     type: object
 *                     nullable: true
 *                     properties:
 *                       selectedOptionText:
 *                         type: string
 *                       submittedAt:
 *                         type: string
 *                         format: date-time
 *                       timezoneOffsetMin:
 *                         type: integer
 *                   submittedLocalTime:
 *                     type: string
 *                     nullable: true
 *                     description: Local time string based on tzOffsetMin
 */
router.get('/search', QuestionController.searchByQuestionWithUserAnswer);

/**
 * @openapi
 * /api/questions/answers:
 *   post:
 *     summary: Submit or update an answer for a question
 *     tags: [Answers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - questionId
 *               - selectedOptionText
 *             properties:
 *               questionId:
 *                 type: string
 *                 description: MongoDB ObjectId of the question
 *               selectedOptionText:
 *                 type: string
 *                 description: The option text chosen by the user
 *               timezoneOffsetMin:
 *                 type: integer
 *                 description: Client timezone offset in minutes
 *                 example: -330
 *     responses:
 *       201:
 *         description: Answer submitted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 correct:
 *                   type: boolean
 *                 answerId:
 *                   type: string
 */
// Keep original path for compatibility
router.post('/answers', auth(true), QuestionController.submitAnswer);

module.exports = router;


