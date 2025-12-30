const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const usersRouter = require('./routes/users');

dotenv.config();

const app = express();
app.use(express.json());

connectDB();

app.use('/api/users', usersRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
