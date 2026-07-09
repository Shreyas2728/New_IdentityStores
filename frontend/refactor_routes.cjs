const fs = require('fs');

const dashboardPath = 'e:/demo/collab/IdentityStores/frontend/src/component/dashboard.jsx';
let dashboardContent = fs.readFileSync(dashboardPath, 'utf8');

// 1. Update imports
dashboardContent = dashboardContent.replace(
  "import { useNavigate } from 'react-router-dom';",
  "import { useNavigate, Routes, Route } from 'react-router-dom';"
);

// 2. Update state to function
dashboardContent = dashboardContent.replace(
  "const [currentView, setCurrentView] = useState('home'); // home, drops, cart, orders, settings, editor, profile",
  "const setCurrentView = (view) => { if (view === 'home') navigate('/dashboard'); else navigate(`/dashboard/${view}`); };"
);
// Fallback if the comment wasn't there exactly
if (!dashboardContent.includes("const setCurrentView = (view) => {")) {
  dashboardContent = dashboardContent.replace(
    "const [currentView, setCurrentView] = useState('home');",
    "const setCurrentView = (view) => { if (view === 'home') navigate('/dashboard'); else navigate(`/dashboard/${view}`); };"
  );
}

// 3. Remove props from Sidebar and Header
dashboardContent = dashboardContent.replace(
  "<Sidebar isMobileSidebarOpen={isMobileSidebarOpen} setIsMobileSidebarOpen={setIsMobileSidebarOpen} currentView={currentView} setCurrentView={setCurrentView} />",
  "<Sidebar isMobileSidebarOpen={isMobileSidebarOpen} setIsMobileSidebarOpen={setIsMobileSidebarOpen} />"
);

dashboardContent = dashboardContent.replace(
  "<Header setIsMobileSidebarOpen={setIsMobileSidebarOpen} isNotificationOpen={isNotificationOpen} setIsNotificationOpen={setIsNotificationOpen} notificationRef={notificationRef} setCurrentView={setCurrentView} />",
  "<Header setIsMobileSidebarOpen={setIsMobileSidebarOpen} isNotificationOpen={isNotificationOpen} setIsNotificationOpen={setIsNotificationOpen} notificationRef={notificationRef} />"
);

// 4. Wrap with Routes
const mainStart = dashboardContent.indexOf('<main className="flex-grow relative flex justify-center items-center overflow-hidden">');
const mainEnd = dashboardContent.indexOf('</main>', mainStart);
let mainBlock = dashboardContent.substring(mainStart, mainEnd);

mainBlock = mainBlock.replace(/{currentView === 'home' && (.*?)}/, '<Routes>\n            <Route path="/" element={$1} />');
mainBlock = mainBlock.replace(/{currentView === 'drops' && (.*?)}/, '<Route path="/drops" element={$1} />');
mainBlock = mainBlock.replace(/{currentView === 'cart' && (.*?)}/, '<Route path="/cart" element={$1} />');
mainBlock = mainBlock.replace(/{currentView === 'orders' && (.*?)}/, '<Route path="/orders" element={$1} />');
mainBlock = mainBlock.replace(/{currentView === 'settings' && (.*?)}/, '<Route path="/settings" element={$1} />');
mainBlock = mainBlock.replace(/{currentView === 'profile' && (.*?)}/, '<Route path="/profile" element={$1} />');
mainBlock = mainBlock.replace(/{currentView === 'editor' && (.*?)}/, '<Route path="/editor" element={$1} />\n          </Routes>');

dashboardContent = dashboardContent.substring(0, mainStart) + mainBlock + dashboardContent.substring(mainEnd);

fs.writeFileSync(dashboardPath, dashboardContent);


const appPath = 'e:/demo/collab/IdentityStores/frontend/src/App.jsx';
let appContent = fs.readFileSync(appPath, 'utf8');
appContent = appContent.replace('<Route path="/dashboard" element={<Dashboard />} />', '<Route path="/dashboard/*" element={<Dashboard />} />');
fs.writeFileSync(appPath, appContent);

console.log("Routing refactor complete.");
