import {query} from '../database.js'
export async function StorePaymentOrder(razorpay_order_id,razorpay_payment_id,amount,user_id,order_id,payment_status){
    try{
        const result=await query(
            `INSERT INTO payments (razorpay_order_id,razorpay_payment_id,amount,user_id,order_id,status) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,[razorpay_order_id,razorpay_payment_id,amount,user_id,order_id,payment_status])
        console.log("Succesfully stored the payment details");
        return result.rows[0]
    }catch(error){
        console.error(error)
    }
    
}