import z from 'zod'

export const cartValidate = z.object({
    
    product_id: z.string({ required_error: "product_id is required" }),
    frontImage: z.string({ required_error: "frontImage is required" }),
    backImage: z.string({ required_error: "backImage is required" }),
    price: z.number({ required_error: "price is required" }),
    quantity: z.number().optional(),
    size: z.string().optional(),
})