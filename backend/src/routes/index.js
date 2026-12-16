const express = require('express');
const route = express.Router();

const { verifyToken, isAdmin } = require('../middleware/auth');

route.use('/auth', require('./authRoutes'));
route.use('/admin', verifyToken, isAdmin, require('./adminRoutes'));
route.use('/vocab-sets', require('./vocabRoutes'));
route.use(require('./userQuizRoutes'));

module.exports = route;
