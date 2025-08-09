require('dotenv').config();
const express = require('express');
const app = express();
const PORT = process.env.PORT || 9000;
const cors = require('cors');

const dbConnect = require('./config/dbConnect');
dbConnect();

const passport = require('./config/passport');
app.use(passport.initialize());


// app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.send("API is running...");
});

app.use('/api/auth', require('./routes/userRoutes'));
app.use('/service/blog', require('./routes/blogRoutes'));
const publishScheduledBlogs = require("./cron/publishScheduledBlogs");
publishScheduledBlogs();



app.listen(PORT, () => {
    console.log(`Server running on port http://localhost:${PORT}`);
});