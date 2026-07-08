import 'dotenv/config';
import express from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import cors from 'cors'
import { clerkMiddleware, getAuth } from '@clerk/express';

const app = express()
app.use(cors())
// Apply the clerkMiddleware globally to capture authentication state
app.use(clerkMiddleware());
const port = process.env.PORT || 3000

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const designDir = path.join(__dirname, 'design');
if (!fs.existsSync(designDir)) {
    fs.mkdirSync(designDir, { recursive: true });
}

app.use('/design', express.static(designDir));
import { UpdateUser, GetUser, CreateUser } from './services/userServices.js'
import { userSchema, updateUserSchema } from './SchemaValidation/userValidation.js'
import { saveaddress } from './services/addressservice.js'
import { addressValidate } from './SchemaValidation/addressvalidation.js'
import { CreateProduct, GetProductId, GetAllProduct, GetCanvaElemet } from './services/productservice.js'
import { productValidate } from './SchemaValidation/productvalidation.js'
import { createOrder, verifyOrderPayment } from './services/ordersservice.js'
import { orderValidate } from './SchemaValidation/ordersvalidation.js'
import { StorePaymentOrder } from './services/PaymentService.js'
import { addToCart, getCart, deleteCartItem, updateCartItemQuantity, clearCart} from './services/cartservice.js'
import { cartValidate } from './SchemaValidation/cartvalidation.js'
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({
    extended: true,
    limit: '50mb'
}));

app.post('/createUser', async (req, res) => {
    try {
        //validate data
        const result = userSchema.safeParse(req.body)
        console.log(result)
        if (!result.success) {
            const formattedErrors = result.error.flatten().fieldErrors;
            console.log("Validation failed:", formattedErrors);
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: formattedErrors
            });
        }
        const { clerk_id, first_name, last_name, email, phone_number, date_of_birth, gender } = req.body;
        const user = await CreateUser(clerk_id, first_name, last_name, email, phone_number, date_of_birth, gender);
        return res.json(user)
    }
    catch (error) {
        console.error('Error in /createUser:', error);
        return res.status(500).json({ message: 'Internal server error' })
    }
})

app.put('/updateUser', async (req, res) => {
    try {
        // 1. Get clerk_id from request body (or request parameters/query if you prefer)
        const { clerk_id } = req.body;
        if (!clerk_id) {
            return res.status(400).json({
                success: false,
                message: "clerk_id is required"
            });
        }

        // 2. Validate the fields to be updated
        const result = updateUserSchema.safeParse(req.body)
        console.log(result)
        if (!result.success) {
            const formattedErrors = result.error.flatten().fieldErrors;
            console.log("Validation failed:", formattedErrors);
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: formattedErrors
            });
        }

        // 3. result.data only contains safe, validated fields (and excludes clerk_id)
        const updates = result.data;

        // 4. Pass clerk_id and the updates object to the service function
        const user = await UpdateUser(clerk_id, updates);
        return res.json(user)
    }
    catch (error) {
        console.error('Error in /updateUser:', error);
        return res.status(500).json({ message: 'Internal server error' })
    }
})

app.post('/addToCart', async (req, res) => {
    try {
        const { userId: clerk_id } = getAuth(req);
        if (!clerk_id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }
        const response = await GetUser(clerk_id);

        if (!response) {
            return res.status(404).json({
                success: false,
                message: "User not found in local database"
            });
        }
        const user_id = response.id;
        const result = cartValidate.safeParse(req.body);
        if (!result.success) {
            const formattedErrors = result.error.flatten().fieldErrors;
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: formattedErrors
            });
        }
        const { product_id, frontImage, backImage, price } = req.body
        const cart = await addToCart(user_id, product_id, frontImage, backImage, price);
        return res.status(201).json({
            success: true,
            message: "Cart updated successfully",
            cart
        });
    }
    catch (error) {
        console.error('Error in /addToCart:', error);
        return res.status(500).json({ message: error.message })
    }
})

app.get('/getCart', async (req, res) => {
    try {
        const { userId: clerk_id } = getAuth(req);
        if (!clerk_id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }
        const response = await GetUser(clerk_id);
        if (!response) {
            return res.status(404).json({
                success: false,
                message: "User not found in database"
            });
        }
        const user_id = response.id;
        const cart = await getCart(user_id);
        return res.status(200).json({
            success: true,
            message: "Cart fetched successfully",
            cart
        });
    } catch (error) {
        console.error('Error in /getCart:', error);
        return res.status(500).json({ message: error.message })
    }
})

app.delete('/deleteCartItem/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { userId: clerk_id } = getAuth(req);
        if (!clerk_id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }
        const response = await GetUser(clerk_id);
        if (!response) {
            return res.status(404).json({
                success: false,
                message: "User not found in database"
            });
        }
        const user_id = response.id;
        const deletedItem = await deleteCartItem(id, user_id);
        if (!deletedItem) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found or does not belong to user"
            });
        }
        return res.status(200).json({
            success: true,
            message: "Cart item deleted successfully",
            deletedItem
        });
    } catch (error) {
        console.error('Error in /deleteCartItem:', error);
        return res.status(500).json({ message: error.message });
    }
});

app.put('/updateCartQuantity/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;
        if (typeof quantity !== 'number' || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Valid quantity is required"
            });
        }
        const { userId: clerk_id } = getAuth(req);
        if (!clerk_id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            }); 
        }
        const response = await GetUser(clerk_id);
        if (!response) {
            return res.status(404).json({
                success: false,
                message: "User not found in database"
            });
        }
        const user_id = response.id;
        const updatedItem = await updateCartItemQuantity(id, user_id, quantity);
        if (!updatedItem) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found or does not belong to user"
            });
        }
        return res.status(200).json({
            success: true,
            message: "Cart item quantity updated successfully",
            updatedItem
        });
    } catch (error) {
        console.error('Error in /updateCartQuantity:', error);
        return res.status(500).json({ message: error.message });
    }
});

app.delete('/clearCart',async(req,res)=>{
    try {
        const {userId:clerk_id} = getAuth(req);
        if(!clerk_id){
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }
        const response = await GetUser(clerk_id);
        if(!response){
            return res.status(404).json({
                success: false,
                message: "User not found in database"
            })
        }
        const user_id = response.id;
        console.log("Clerk ID",clerk_id);
        const result = await clearCart(user_id);

        return res.status(200).json({
            success: true,
            message: "cart cleared successfully",
            result
        });
    } catch (error) {
        console.error('Error in /clearCart:', error);
        return res.status(500).json({ message: error.message });
    }
})

app.post('/saveAddress', async (req, res) => {
    try {

        // Validate incoming address data
        const result = addressValidate.safeParse(req.body)
        if (!result.success) {
            const formattedErrors = result.error.flatten().fieldErrors;
            console.log("Validation failed:", formattedErrors);
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: formattedErrors
            });
        }

        const { user_id, recipient_name, recipient_phone, address_line1, address_line2, city, state, postal_code, country, address_type, is_default_shipping, is_default_billing } = req.body;

        const newAddress = await saveaddress(
            user_id,
            recipient_name,
            recipient_phone,
            address_line1,
            address_line2,
            city,
            state,
            postal_code,
            country,
            address_type,
            is_default_shipping,
            is_default_billing
        );

        return res.status(201).json({
            success: true,
            message: "Address saved successfully",
            address: newAddress
        });
    }
    catch (error) {
        console.error('Error in /saveAddress:', error);
        return res.status(500).json({ message: 'Internal server error' })
    }
})

// creating the product
app.post('/createproduct', async (req, res) => {
    try {
        const result = productValidate.safeParse(req.body)
        console.log(result);
        console.log(result.canvas_elements)
        if (!result.success) {
            const formattedErrors = result.error.flatten().fieldErrors;
            console.log("Validation failed:", formattedErrors);
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: formattedErrors
            });
        }
        let { name, category, price, image_url, back_image_url, description, design_base64, design_base64_back, canvas_elements } = req.body;

        // If design_base64 was sent by frontend, decode and save to local 'design' folder
        if (design_base64) {
            try {
                const base64Data = design_base64.replace(/^data:image\/\w+;base64,/, "");
                const fileName = `design_${Date.now()}.png`;
                const filePath = path.join(designDir, fileName);

                fs.writeFileSync(filePath, base64Data, 'base64');
                image_url = `http://localhost:${port}/design/${fileName}`;
                console.log(`Successfully saved design to disk: ${image_url}`);
            } catch (err) {
                console.error("Error saving design image to disk:", err);
            }
        }

        // If design_base64_back was sent by frontend, decode and save to local 'design' folder
        if (design_base64_back) {
            try {
                const base64Data = design_base64_back.replace(/^data:image\/\w+;base64,/, "");
                const fileName = `design_back_${Date.now()}.png`;
                const filePath = path.join(designDir, fileName);

                fs.writeFileSync(filePath, base64Data, 'base64');
                back_image_url = `http://localhost:${port}/design/${fileName}`;
                console.log(`Successfully saved back design to disk: ${back_image_url}`);
            } catch (err) {
                console.error("Error saving back design image to disk:", err);
            }
        }

        // Process and decode individual canvas images if sent by frontend
        if (canvas_elements && Array.isArray(canvas_elements)) {
            for (let i = 0; i < canvas_elements.length; i++) {
                const element = canvas_elements[i];
                if (element.type === 'image' && element.imageUrl && element.imageUrl.startsWith('data:image/')) {
                    try {
                        const base64Data = element.imageUrl.replace(/^data:image\/\w+;base64,/, "");
                        const mimeMatch = element.imageUrl.match(/^data:image\/(\w+);base64,/);
                        const extension = mimeMatch ? mimeMatch[1] : 'png';
                        const fileName = `element_${Date.now()}_${i}.${extension}`;
                        const filePath = path.join(designDir, fileName);

                        fs.writeFileSync(filePath, base64Data, 'base64');
                        element.imageUrl = `http://localhost:${port}/design/${fileName}`;
                        console.log(`Successfully saved individual canvas image to disk: ${element.imageUrl}`);
                    } catch (err) {
                        console.error("Error saving individual canvas image to disk:", err);
                    }
                }
            }
            console.log("Decoded canvas elements for manufacturing:", canvas_elements);
        }

        const newProduct = await CreateProduct(name, category, price, image_url, description, back_image_url, canvas_elements);
        return res.status(201).json({
            success: true,
            message: "Product created successfully",
            product: {
                ...newProduct,
                canvas_elements
            }
        });

    }
    catch (error) {
        console.error('Error in /createproduct:', error);
        return res.status(500).json({ message: 'Internal server error' })
    }
})


app.get('/GetProductId/:id', async (req, res) => {
    try {
        const id = req.params.id
        const result = await GetProductId(id)
        return res.status(200).json({
            success: true,
            message: "Product found successfully",
            product: result
        })
    }
    catch (error) {
        console.error("Error in /GetProductId/:id:", error);
        return res.status(500).json({
            message: error.message || "Internal server error"
        })
    }
})

app.get('/GetAllProduct', async (req, res) => {
    try {
        const result = await GetAllProduct()
        return res.status(200).json({
            success: true,
            message: "Products found successfully",
            product: result
        })
    }
    catch (error) {
        console.error("Error in /GetAllProduct:", error);
        return res.status(500).json({
            message: error.message || "Internal server error"
        })
    }
})

app.get('/GetCanavaElements/:id', async (req, res) => {
    try {
        const id = req.params.id
        const result = await GetCanvaElemet(id)
        return res.status(200).json({
            success: true,
            message: "Canva elements found successfully",
            canva_elements: result
        })
    }
    catch (error) {
        console.error("Error in /GetCanavaElements/:id:", error);
        return res.status(500).json({
            message: error.message || "Internal server error"
        })
    }
})

app.post('/saveorders', async (req, res) => {
    try {
        console.log("Reciving the API call");
        const result = orderValidate.safeParse(req.body)
        if (!result.success) {
            const formattedErrors = result.error.flatten().fieldErrors;
            console.log("Validation failed:", formattedErrors);
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: formattedErrors
            });
        }

        const { user_id, items, address_id } = req.body;
        const newOrder = await createOrder(user_id, items, address_id);


        return res.status(201).json({
            success: true,
            message: "Order created successfully",
            order: newOrder
        });
    }
    catch (error) {
        console.error('Error in /saveorders:', error);
        return res.status(500).json({ message: 'Internal server error' })
    }
})
app.post('/verify-payment', async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id, user_id, amount } = req.body;
        console.log(amount);
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: "Missing payment verification parameters"
            });
        }

        const crypto = await import('crypto');
        const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_SECRET_KEY);
        hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
        const generated_signature = hmac.digest('hex');

        if (generated_signature !== razorpay_signature) {
            console.log("Signature verification failed. Generated:", generated_signature, "Received:", razorpay_signature);
            return res.status(400).json({
                success: false,
                message: "Invalid signature"
            });
        }
        //Store the payment details in the database
        const payment = await StorePaymentOrder(
            razorpay_order_id,
            razorpay_payment_id,
            amount,
            user_id,
            order_id,
            "PAID"
        )
        // Signature is valid. Update order status in DB
        const updatedOrder = await verifyOrderPayment(razorpay_order_id);

        return res.json({
            success: true,
            message: "Payment verified successfully",
            order: updatedOrder
        });
    } catch (error) {
        console.error('Error in /verify-payment:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})