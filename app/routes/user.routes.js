const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const UserController = require('../controllers/user.controller');

/**
 * @openapi
 * /api/users/me:
 *   get:
 *     summary: Get current user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                   example: "66c6f0b9e1d2f5041b7fdabc"
 *                 name:
 *                   type: string
 *                   example: "Alice"
 *                 email:
 *                   type: string
 *                   example: "alice@example.com"
 *                 avatarPath:
 *                   type: string
 *                   nullable: true
 *                   example: "uploads/avatars/alice.png"
 */
router.get('/me', auth(true), UserController.getProfile);

/**
 * @openapi
 * /api/users/me:
 *   put:
 *     summary: Update current user profile (name, avatar)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Alice Updated"
 *               avatar:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                 name:
 *                   type: string
 *                 email:
 *                   type: string
 *                 avatarPath:
 *                   type: string
 *                   nullable: true
 */
router.put('/me', auth(true), upload.single('avatar'), UserController.updateProfile);

module.exports = router;


