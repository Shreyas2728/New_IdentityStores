import pool from '../database.js'

export async function addToCart(user_id, product_id, frontImage, backImage, price, quantity, size){
    try{
        const result = await pool.query(
            `INSERT INTO cart (user_id, product_id, frontImage, backImage, price, quantity, size) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`, 
            [user_id, product_id, frontImage, backImage, price, quantity || 1, size || 'M']
        )
        return result.rows[0]
    }catch(error){
        throw error
    }
}

export async function getCart(user_id){
    try {
        const result = await pool.query(
            `SELECT c.id,
            c.user_id,
            c.product_id,
            c.frontImage AS frontImage,
            c.backImage AS backImage,
            c.price,
            c.quantity,
            c.size,
            p.name AS product_name 
             FROM cart c 
             LEFT JOIN products p ON c.product_id = p.id 
             WHERE c.user_id = $1`, 
            [user_id]
        )
        return result.rows
    } catch (error) {
        throw error
    }
}

export async function deleteCartItem(id, user_id){
    try {
        const result = await pool.query(
            `DELETE FROM cart WHERE id = $1 AND user_id = $2 RETURNING *`, 
            [id, user_id]
        )
        return result.rows[0]
    } catch (error) {
        throw error
    }
}

export async function updateCartItemQuantity(id, user_id, quantity){
    try {
        const result = await pool.query(
            `UPDATE cart SET quantity = $1 WHERE id = $2 AND user_id = $3 RETURNING *`, 
            [quantity, id, user_id]
        )
        return result.rows[0]
    } catch (error) {
        throw error
    }
}

export async function clearCart(user_id)
{
    try {
        const result=await pool.query(
            'DELETE FROM cart WHERE user_id=$1 RETURNING *',
            [user_id]
        )
        return result.rows[0]
    } catch (error) {
        throw error
    }
}