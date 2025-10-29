import mongoose from 'mongoose';

const {Schema} = mongoose;


const OrderItemSchema = new Schema({
    productId: { 
        type: Schema.Types.ObjectId, 
        ref: 'Product', 
        required: true },
    name: { 
        type: String, 
        required: true },
    price: { 
        type: Number, 
        required: true },
    quantity: { 
        type: Number, 
        required: true }
});

const OrderSchema = new Schema({
    branchId: {
        type: Schema.Types.ObjectId,
        ref: 'Branch',
        required: true
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    shoppingCartId: {
        type: Schema.Types.ObjectId,
        ref: 'Cart',
        required: true
    },
    paymentId:{
        type: Schema.Types.ObjectId,
        ref: 'PaymentTransaction',
        required: true
    },
    products: [OrderItemSchema],
    total:{
        type: Number,
        required: true,
        min: 0
    }, 
    qrCode: {
        type: String,
        required: true,
        unique: true,
    }
}, { timestamps: true }
);

OrderSchema.pre('save', function(next) {
  this.total = this.products.reduce((acc, product) => acc + product.price * product.quantity, 0);
  next();
});

export default OrderSchema;