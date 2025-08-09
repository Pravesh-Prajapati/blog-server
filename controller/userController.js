const express = require('express');
const User = require('../model/userModel');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

exports.register = async (req, res) => {
    try {
        const existingUser = await User.findOne({ email: req.body.email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        const rec = await User.create({ ...req.body, role: 'user', password: hashedPassword });
        if (rec) {
            res.status(201).json({ message: 'User registered successfully' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
}
exports.login = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (!user) {
            return res.status(401).json({ message: 'Email not found' });
        }
        if (!await bcrypt.compare(req.body.password, user.password)) {
            return res.status(401).json({ message: 'Invalid password' });
        }
        const token = await jwt.sign({ id: user._id }, process.env.JWT_SECRET);
        // res.cookie('token', token, { httpOnly: true });
        res.status(200).json({ message: 'Login successful', token , user });
    } catch (error) {
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
}
exports.me = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json({ message: 'User found', user });
    } catch (error) {
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
}