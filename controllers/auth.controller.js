import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

import User from '../models/user.model.js';
import { JWT_EXPIRES_IN, JWT_SECRET } from '../config/env.js';

export const register = async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            const error = new Error("User already exists");
            error.statusCode = 400;
            throw error;
        }

        const newUser = await User.create([{ name, email, password }], { session });
        const userResponse = newUser[0].toObject();
        delete userResponse.password;

        const token = jwt.sign({ userId: newUser[0]._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
        
        await session.commitTransaction();
        session.endSession();
        res.status(201).json({success: true, message: "User registered successfully", data: {token, user: userResponse}});
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
}

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('-password');
        if(!user){
            const error = new Error("Invalid credentials");
            error.statusCode = 401;
            throw error;
        }

        const isPasswordValid = await user.comparePassword(password);
        if(!isPasswordValid){
            const error = new Error("Invalid credentials");
            error.statusCode = 401;
            throw error;
        }

        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

        res.status(200).json({ success: true, message: "User logged in successfully", data: { token, user } });

    } catch (error) {
        next(error);
    }
}