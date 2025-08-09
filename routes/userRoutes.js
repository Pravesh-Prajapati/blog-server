const express = require('express');
const User = require('../model/userModel');
const userRoutes = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const passport = require('passport');
const authMiddleware = require('../config/authMiddleware');
const { register, login, me } = require('../controller/userController');


userRoutes.post('/register', register);

userRoutes.post('/login', login);

userRoutes.get("/google", passport.authenticate("google", { scope: ["profile", "email"] })
);

userRoutes.get('/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/login` }),
    function (req, res) {
        try {
            const token = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
            res.redirect(`${process.env.FRONTEND_URL}/?token=${token}`);
        } catch (err) {
            res.redirect(`${process.env.FRONTEND_URL}/login?error=${encodeURIComponent(err.message)}`);
        }
    });

userRoutes.get('/me', authMiddleware, me)

userRoutes.post('/apply-author', authMiddleware, async (req, res) => {
    console.log(req.body);
    const { bio, expertise, mobile } = req.body;
    try {
        const userId = req.user.id;
        const updatedUser = await User.findByIdAndUpdate(userId,
            {
                bio,
                expertise,
                mobile,
                authorStatus: "pending",
                appliedAt: new Date()
            }
            , { new: true });
        if (updatedUser) {
            return res.status(200).json({ message: 'Application submitted for review', updatedUser });
        }

    }
    catch (err) {
        console.log(err);
    }

    res.json({ message: 'Application submitted for review' });
});
userRoutes.get("/pending-authors", authMiddleware, async (req, res) => {
    const pendingAuthors = await User.find({ authorStatus: "pending", role: "user" });
    if (pendingAuthors) {
        return res.status(200).json({ message: 'Pending authors found', pendingAuthors });
    }
});
userRoutes.get("/all-user", authMiddleware, async (req, res) => {
    if (req.user.role === "admin") {
        const users = await User.find({ role: { $in: ["user", "author"] } });
        if (users) {
            return res.status(200).json({ message: 'All users found', users });
        }
    }
    else {
        return res.status(401).json({ message: 'Unauthorized' });
    }

});
userRoutes.get("/all-author", authMiddleware, async (req, res) => {
    const author = await User.find({ role: "author" });
    if (author) {
        return res.status(200).json({ message: 'Author found', author });
    }
});
userRoutes.post("/approve-author", authMiddleware, async (req, res) => {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }
    const updatedUser = await User.findByIdAndUpdate(userId, { role: "author", authorStatus: "approved" }, { new: true });
    if (updatedUser) {
        return res.status(200).json({ message: 'user approved successfully', updatedUser });
    }
});
userRoutes.post("/reject-author", authMiddleware, async (req, res) => {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }
    const updatedUser = await User.findByIdAndUpdate(userId, { role: "user", authorStatus: "rejected" }, { new: true });
    if (updatedUser) {
        return res.status(200).json({ message: 'user rejected successfully', updatedUser });
    }
});

module.exports = userRoutes;