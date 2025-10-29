import mongoose from 'mongoose';

const { Schema } = mongoose;

const MenuSchema = new Schema({
    branchId: String,
    product: [ProductSchema],
})

export default MenuSchema;