require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const route = require('./src/routes/index');

const app = express();
const PORT = process.env.PORT || 9999;

// Middlewares
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', route);

app.get('/', (req, res) => {
    res.send('Hello World!');
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || 'Server Error' });
});

// Connect DB first, then start server
connectDB().then(() => {
    app.listen(PORT, () => console.log(`Server is running at http://localhost:${PORT}`));
});
