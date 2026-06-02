import 'dotenv/config'
import Razorpay from "razorpay";

const razorpay_order = new Razorpay({
    key_id: process.env.RAZORPAY_ID,
    key_secret: process.env.RAZORPAY_SECRET_KEY
})

export async function createRazorpayOrder(total_amount) {
    try {
        const options = {
            amount: Math.round(total_amount) * 100,
            currency: "INR",
            receipt: `receipt_${Date.now()}`
        };
        const order = await razorpay_order.orders.create(options);
        return order;
    } catch (error) {
        throw error;
    }
}
