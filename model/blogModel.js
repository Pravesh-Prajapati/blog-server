const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    blog: { type: mongoose.Schema.Types.ObjectId, ref: 'Blog', required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        trim: true,
    },
    category: {
        type: String,
        trim: true,
    },
    tags: {
        type: [String],
        default: [],
    },
    coverImage: {
        url: { type: String, required: true },
        public_id: { type: String },
    },
    excerpt: {
        type: String,
        trim: true,
        default: '',
    },
    content: {
        type: String,
    },
    scheduledDate: {
        type: Date,
    },
    publishedDate: {
        type: Date
    },
    status: {
        type: String,
        enum: ['published', 'draft', 'scheduled'],
        default: 'published',
    },
    readingTime: {
        type: String,
        default: '',
    },
    allowComments: {
        type: Boolean,
        default: true,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    comments: [commentSchema],
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdAt: {
        type: String,
    },
    updatedAt: {
        type: String,
    }
},
    { timestamps: true }
);

module.exports = mongoose.model('Blog', blogSchema);
