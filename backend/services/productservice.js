import {query} from '../database.js'

async function CreateProduct(name,category,price,image_url,description,back_image_url = null,canvas_elements=null){
    try {
        const result = await query(
            `INSERT INTO products (name,category,price,image_url,description,back_image_url,canvas_elements) 
             VALUES ($1, $2, $3, $4, $5, $6,$7) 
             RETURNING *`,
            [name,category,price,image_url,description,back_image_url,JSON.stringify(canvas_elements)]
        )
        return result.rows[0]
    } catch (error) {
        throw error
    }
}

async function GetProductId(id)
{
    try{
        const record= await query(
            'SELECT * FROM products WHERE id=$1',
            [id]
        )
        if(record.rows.length ===0)throw new Error('Product not found')
        return record.rows[0]
    }
    catch(error)
    {
        console.error("error in getting product",error)
        throw error
    }
}

async function GetAllProduct()
{
    try{
        const record= await query(
            `SELECT id,name,price,image_url,back_image_url FROM products order by created_at desc`
        )
        return record.rows
    }
    catch(error)
    {
        console.error("error in getting product",error)
        throw error
    }
}

async function GetCanvaElemet(id)
{
    try {
        const result= await query(
            'SELECT canvas_elements FROM products WHERE id=$1',
            [id]
        )
        if(result.rows.length ===0)throw new Error('Product not found')
        return result.rows[0]
    } catch (error) {
        console.error("error in getting product",error.message)
        throw error
    }
}
export { CreateProduct, GetProductId, GetAllProduct,GetCanvaElemet }