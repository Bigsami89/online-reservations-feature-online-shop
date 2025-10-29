import mongoose from 'mongoose';

const { Schema } = mongoose;

const IngredientSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        available: {
            type: Boolean,
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
            min: 0,
        },
        pricePerUnit: {
            type: Number,
            required: true,
            min: 0,
        }
    },
);

const ProductSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            default: "",
            // required: true,
        },
        price: {
            type: Number,
            required: true,
        },
        images: [{
            type: String
        }],
        available: {
            type: Boolean,
            required: true,
        },
        ingredients: [IngredientSchema],
    },
    {
        timestamps: true,
    }
);

export default mongoose.model(ProductSchema) ;