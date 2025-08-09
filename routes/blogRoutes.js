const express = require('express');
const User = require('../model/userModel');
const Blog = require('../model/blogModel');
const blogRoutes = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const passport = require('passport');
const authMiddleware = require('../config/authMiddleware');
const { isBefore } = require('date-fns');
const { getBlog, addBlog, comment, deleteComment, like, getUserBlogs, getEditBlog, update, getSingleBlog, getRecommendedBlogs } = require('../controller/blogController');
const cloudinary = require('../utils/cloudinaryConfig');

blogRoutes.post('/getBlog', getBlog);

blogRoutes.post('/addBlog', authMiddleware, addBlog);
blogRoutes.post("/comment", authMiddleware, comment);
blogRoutes.post("/deleteComment", authMiddleware, deleteComment)
blogRoutes.post("/like", authMiddleware, like);
blogRoutes.post("/getUserBlogs", authMiddleware, getUserBlogs);

blogRoutes.get('/getEditBlog/:id', authMiddleware, getEditBlog);

blogRoutes.put('/update/:id', authMiddleware, update);
blogRoutes.post('/deleteBlog', authMiddleware, async (req, res) => {
    try {
        const { blogId } = req.body;
        const blog = await Blog.findById(blogId);
        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }
        if (blog.coverImage?.public_id) {
            await cloudinary.uploader.destroy(blog.coverImage.public_id);
        }
        const rec = await Blog.findByIdAndDelete(blogId);

        res.status(200).json({ message: 'Blog deleted successfully', rec });
    } catch (err) {
        res.status(500).json({ error: err.message || 'Internal Server Error' });
    }
});
blogRoutes.get("/getSingleBlog/:id", getSingleBlog);
blogRoutes.get("/getRecommendedBlogs", getRecommendedBlogs);


module.exports = blogRoutes;