import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'chat mmust associate with a user']
    },
    messages: [{
        role: {
            type: String,
            enum: ['user', 'assistant'],
            required: true
        },
        content: {
            type: String,
            required: [ true, 'message content is required']
        },
        timestamp: {
            type: Date,
            default: Date.now
        }
    }],
    topic: {
        type: String,
        default: 'General',
        trim: true
    }
},{ timestamps: true });

export default mongoose.model('Chat', chatSchema);