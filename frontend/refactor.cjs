const fs = require('fs');
const path = 'e:/demo/collab/IdentityStores/frontend/src/component/dashboard.jsx';
let content = fs.readFileSync(path, 'utf8');

const imports = `import DropsView from './dashboard-views/DropsView';
import CartView from './dashboard-views/CartView';
import OrdersView from './dashboard-views/OrdersView';
import SettingsView from './dashboard-views/SettingsView';
import ProfileView from './dashboard-views/ProfileView';
import EditorView from './dashboard-views/EditorView';
`;

content = content.replace("import HomeView from './dashboard-views/HomeView';", "import HomeView from './dashboard-views/HomeView';\n" + imports);

const start = content.indexOf('  const renderDropsView = () => (');
const end = content.indexOf('  return (\n    <div className={`flex');
if (start !== -1 && end !== -1) {
  content = content.slice(0, start) + content.slice(end);
} else {
  console.log("Could not find start or end index for deletion block");
}

content = content.replace("{currentView === 'drops' && renderDropsView()}", "{currentView === 'drops' && <DropsView setCurrentView={setCurrentView} setPreviewImage={setPreviewImage} savedDrops={savedDrops} />}");

content = content.replace("{currentView === 'cart' && renderCartView()}", "{currentView === 'cart' && <CartView setCurrentView={setCurrentView} cartItems={cartItems} setCartItems={setCartItems} isCheckoutActive={isCheckoutActive} setIsCheckoutActive={setIsCheckoutActive} checkoutStep={checkoutStep} setCheckoutStep={setCheckoutStep} setOrderTab={setOrderTab} checkoutSubmitError={checkoutSubmitError} handleProfileSubmit={handleProfileSubmit} profileForm={profileForm} setProfileForm={setProfileForm} checkoutErrors={checkoutErrors} isCheckoutSubmitting={isCheckoutSubmitting} handleAddressSubmit={handleAddressSubmit} addressForm={addressForm} setAddressForm={setAddressForm} orderNumber={orderNumber} />}");

content = content.replace("{currentView === 'orders' && renderOrdersView()}", "{currentView === 'orders' && <OrdersView setCurrentView={setCurrentView} orderTab={orderTab} setOrderTab={setOrderTab} />}");

content = content.replace("{currentView === 'settings' && renderSettingsView()}", "{currentView === 'settings' && <SettingsView setCurrentView={setCurrentView} theme={theme} setTheme={setTheme} />}");

content = content.replace("{currentView === 'profile' && renderProfileView()}", "{currentView === 'profile' && <ProfileView setCurrentView={setCurrentView} />}");

content = content.replace("{currentView === 'editor' && renderEditorView()}", "{currentView === 'editor' && <EditorView setCurrentView={setCurrentView} garmentPhotos={garmentPhotos} garmentStyle={garmentStyle} garmentView={garmentView} garmentColor={garmentColor} designPos={designPos} designScale={designScale} designRotate={designRotate} designOpacity={designOpacity} uploadedDesign={uploadedDesign} customText={customText} textColor={textColor} textSize={textSize} textFont={textFont} textInputVal={textInputVal} setTextInputVal={setTextInputVal} handleDragStart={handleDragStart} handleDragMove={handleDragMove} handleDragEnd={handleDragEnd} setGarmentView={setGarmentView} setGarmentStyle={setGarmentStyle} setGarmentSize={setGarmentSize} garmentSize={garmentSize} setGarmentColor={setGarmentColor} setDesignScale={setDesignScale} setDesignRotate={setDesignRotate} setDesignOpacity={setDesignOpacity} setTextColor={setTextColor} setTextSize={setTextSize} setTextFont={setTextFont} setCustomText={setCustomText} handleSaveDesign={handleSaveDesign} />}");

fs.writeFileSync(path, content);
console.log("Refactoring complete");
