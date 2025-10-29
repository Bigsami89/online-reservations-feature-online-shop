import mongoose from 'mongoose';

const { Schema } = mongoose;

const MovementHistory = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    Orders: [orderSchema],
},{timestamps: true});

export default MovementHistory;