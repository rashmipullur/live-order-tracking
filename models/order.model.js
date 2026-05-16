import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Order must be associated with a user"],
        index: true
    },
    items: [{
        name: { type: String, required: [true, "Item name is required"] },
        qty: { type: Number, required: [true, "Item quantity is required"], min: [1, "Item quantity must be at least 1"] }
    }],
    totalAmount: {
        type: Number,
        required: [true, "Total amount is required"],
        min: [0, "Total amount cannot be negative"]
    },
    status: {
        type: String,
        enum: ["pending","dispatched", "delivered"],
        default: "pending"
    }
}, {timestamps: true});

export default mongoose.model("Order", orderSchema);