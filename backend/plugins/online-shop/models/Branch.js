import mongoose from 'mongoose';

const {Schema} = mongoose;

const BranchSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    adress: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true,
    },
    isActible: {
        type: Boolean,
        default: false
    },
    customMenu: {
        type: Schema.Types.ObjectId,
        ref: 'Menu',
        required: true
    }
});

export default BranchSchema;