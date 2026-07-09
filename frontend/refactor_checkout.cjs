const fs = require('fs');

// 1. Modify Dashboard.jsx
const dashboardPath = 'e:/demo/collab/IdentityStores/frontend/src/component/dashboard.jsx';
let dashboardContent = fs.readFileSync(dashboardPath, 'utf8');

if (!dashboardContent.includes('import CheckoutFlow from')) {
    dashboardContent = dashboardContent.replace(
        "import EditorView from './dashboard-views/EditorView';",
        "import EditorView from './dashboard-views/EditorView';\nimport CheckoutFlow from './dashboard-views/CheckoutFlow';"
    );
}

if (!dashboardContent.includes('<Route path="/checkout"')) {
    dashboardContent = dashboardContent.replace(
        '<Route path="/cart"',
        '<Route path="/checkout" element={<CheckoutFlow cartItems={cartItems} />} />\n            <Route path="/cart"'
    );
}

fs.writeFileSync(dashboardPath, dashboardContent);

// 2. Modify CartView.jsx
const cartViewPath = 'e:/demo/collab/IdentityStores/frontend/src/component/dashboard-views/CartView.jsx';
let cartViewContent = fs.readFileSync(cartViewPath, 'utf8');

if (!cartViewContent.includes('import { Link }')) {
    cartViewContent = cartViewContent.replace(
        "import React from 'react';",
        "import React from 'react';\nimport { Link } from 'react-router-dom';"
    );
}

// Replace handleCheckoutClick button
cartViewContent = cartViewContent.replace(
    '<button onClick={handleCheckoutClick} className="mt-4 w-full bg-red-700 hover:bg-red-800 text-white py-2 rounded-lg font-medium transition-colors cursor-pointer">Proceed to Checkout</button>',
    '<Link to="/dashboard/checkout" className="mt-4 w-full block text-center bg-red-700 hover:bg-red-800 text-white py-2 rounded-lg font-medium transition-colors cursor-pointer">Proceed to Checkout</Link>'
);

fs.writeFileSync(cartViewPath, cartViewContent);

console.log("Checkout route and links added.");
