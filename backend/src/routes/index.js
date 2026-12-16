const express = require('express');
const route = express.Router();

// route.use('/users', require('./user'));
route.use('/admin', require('./adminRoutes'));
route.use(require('./userQuizRoutes'));

module.exports = route;
