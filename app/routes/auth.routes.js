const express = require('express');
const router = express.Router();

const AuthController = require('../controllers/auth.controller');

/**
 * @openapi
 * /api/auth/signup:
 *   post:
 *     summary: User signup with email verification code
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Created
 */
router.post('/signup', AuthController.signup);

/**
 * @openapi
 * /api/auth/verify:
 *   post:
 *     summary: Verify email using code
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               code:
 *                 type: string
 *     responses:
 *       200:
 *         description: Verified
 */
router.post('/verify', AuthController.verifyEmail);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: User login to get JWT
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: OK
 */
router.post('/login', AuthController.login);

module.exports = router;


