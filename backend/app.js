const express = require('express');
const cors = require('cors');
const filesRoutes = require('./routes/files');
const authRoutes = require('./routes/auth');


const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/files', filesRoutes);


module.exports = app;