import { z } from 'zod'

export const productValidate = z.object({
    name: z.string({ required_error: "Name is required" }).min(3, "Name must be of atleast length 3"),

    category: z.string({ required_error: "Category is required" }).min(3, "Category must be of atleast length 3"),

    price: z.number({ required_error: "Price is required" }).min(0, "Price must be greater than or equal to 0"),

    image_url: z.string({ required_error: "Image URL is required" }).url("Invalid URL"),

    back_image_url: z.string().url("Invalid URL").optional(),
    
    description: z.string({ required_error: "Description is required" }).min(3, "Description must be of atleast length 3"),

    canvas_elements: z.array(z.any()).optional(),
})