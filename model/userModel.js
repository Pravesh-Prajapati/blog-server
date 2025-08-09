const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    name: { type: String, default: "" },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    googleId: String,
    role: {
        type: String,
        default: 'user',
        enum: ['user', 'author', 'admin']
    },
    bio: { type: String, default: "" },
    expertise: { type: String, default: "" },
    mobile: { type: String, default: "" },
    authorStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: null
    },
    appliedAt: {
        type: Date,
        default: null
    },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);

