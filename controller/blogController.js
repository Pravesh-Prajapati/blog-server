const express = require('express');
const User = require('../model/userModel');
const Blog = require('../model/blogModel');
const blogRoutes = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const passport = require('passport');
const authMiddleware = require('../config/authMiddleware');
// const format = require('date-fns/format');
const { isBefore } = require('date-fns');
const { getBlog } = require('../controller/blogController');
const cloudinary = require("../utils/cloudinaryConfig");

exports.getBlog = async (req, res) => {
    try {
        const { selectedCategory, searchTerm } = req.body;

        let query = {
            status: "published",
        };
        if (selectedCategory && selectedCategory !== "All") {
            query.category = selectedCategory;
        }

        if (searchTerm && searchTerm.trim() !== "") {
            query.$or = [
                { title: { $regex: searchTerm, $options: "i" } },
                { excerpt: { $regex: searchTerm, $options: "i" } },
                { category: { $regex: searchTerm, $options: "i" } },
            ];
        }

        const rec = await Blog.find(query).populate('user').populate('comments.user');

        res.status(200).json({ message: 'Blog found successfully', rec });
    } catch (error) {
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
}

exports.addBlog = async (req, res) => {
    try {
        const { title, category, tags, coverImage, excerpt, content, publishedDate, scheduledDate, status, readingTime, allowComments } = req.body;
        const rec = await Blog.create({
            title,
            category,
            tags,
            coverImage,
            excerpt,
            content,
            user: req.user._id,
            publishedDate,
            scheduledDate,
            status,
            readingTime,
            allowComments
        })
        if (rec) {
            res.status(201).json({ message: 'Blog added successfully', rec });
        }
    } catch (error) {
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
}
exports.comment = async (req, res) => {
    try {
        const rec = await Blog.findOneAndUpdate(
            { _id: req.body.blog },
            { $push: { comments: { user: req.user._id, text: req.body.comment } } },
            { new: true }
        );
        if (rec) {
            res.status(200).json({ message: "Comment added successfully", rec });
        } else {
            res.status(404).json({ error: "Blog not found" });
        }
    } catch (error) {
        res.status(500).json({ error: error.message || "Internal server error" });
    }
}
exports.deleteComment = async (req, res) => {
    try {
        const { blog, comment } = req.body;
        const updatedBlog = await Blog.findByIdAndUpdate(blog, {
            $pull: { comments: { _id: comment } }
        }, { new: true });
        if (!updatedBlog) {
            return res.status(404).json({ message: "Blog not found" });
        }
        res.status(200).json({ message: "Comment deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message || "Internal server error" });
    }
}
exports.like = async (req, res) => {
    try {
        const { blog } = req.body
        const userId = req.user._id
        const existingBlog = await Blog.findById(blog);
        const alreadyLiked = existingBlog.likes.includes(userId);
        if (alreadyLiked) {
            existingBlog.likes.pull(userId);
        }
        else {
            existingBlog.likes.push(userId);
        }
        const updatedBlog = await Blog.findByIdAndUpdate(blog, { likes: existingBlog.likes }, { new: true });
        res.status(200).json({
            message: alreadyLiked ? "Blog unliked" : "Blog liked", rec: updatedBlog
        });

    } catch (error) {
        res.status(500).json({ error: error.message || "Internal server error" });
    }
}
exports.getUserBlogs = async (req, res) => {
    try {
        const { status } = req.body;

        const query = { user: req.user._id };
        if (status && status !== 'all') {
            query.status = status;
        }

        const blogs = await Blog.find(query).sort({ createdAt: -1 }).populate('user', 'name email').populate('comments.user', 'name email');
        res.status(200).json(blogs);
    } catch (error) {
        res.status(500).json({ error: error.message || "Internal server error" });
    }
}
exports.getEditBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id).populate('user', 'name');

        if (!blog) {
            return res.status(404).json({ error: 'Blog not found' });
        }

        res.status(200).json(blog);
    } catch (err) {
        res.status(500).json({ error: err.message || 'Internal Server Error' });
    }
}
exports.update = async (req, res) => {
    const { id } = req.params;
    const { tags, coverImage, status, ...otherUpdates } = req.body;

    try {
        const blog = await Blog.findById(id);
        if (!blog) {
            return res.status(404).json({ error: 'Blog not found' });
        }

        const cleanedTags = Array.isArray(tags) ? tags.map(tag => tag.trim()) : (typeof tags === 'string' ? tags.split(',').map(tag => tag.trim()) : blog.tags);

        if (coverImage?.public_id && coverImage.public_id !== blog.coverImage?.public_id && blog.coverImage?.public_id) {
            await cloudinary.uploader.destroy(blog.coverImage.public_id);
        }

        const publishedDate = (status === 'published' && blog.status !== 'published') ? new Date().toISOString() : blog.publishedDate;
        const scheduledDate = status === 'scheduled' ? req.body.scheduledDate : null;

        const updates = {
            ...otherUpdates,
            tags: cleanedTags,
            coverImage,
            status,
            publishedDate,
            scheduledDate,
        };

        const updatedBlog = await Blog.findByIdAndUpdate(id, updates, { new: true, runValidators: true });

        res.status(200).json({
            message: 'Blog updated successfully',
            updatedBlog,
        });

    } catch (err) {
        res.status(500).json({ error: err.message || 'Internal Server Error' });
    }
};
exports.getSingleBlog = async (req, res) => {
    try {
        const id = req.params.id;

        if (!id) {
            return res.status(400).json({ message: "Blog ID is missing in query" });
        }

        const blog = await Blog.findById(id)
            .populate("user", "name")
            .populate({
                path: "comments.user",
                select: "name",
            });

        if (!blog) {
            return res.status(404).json({ message: "Blog not found" });
        }

        res.status(200).json(blog);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch blog",
            error: error.message,
        });
    }
};
exports.getRecommendedBlogs = async (req, res) => {
    try {
        const { category } = req.query;
        const query = { status: "published", category: category };
        const blogs = await Blog.find(query).populate('user');
        res.status(200).json(blogs);
    } catch (error) {
        res.status(500).json({ error: error.message || "Internal server error" });
    }
}