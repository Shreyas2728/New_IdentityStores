const fs = require('fs');
const path = 'e:/demo/collab/IdentityStores/frontend/src/component/dashboard.jsx';
let lines = fs.readFileSync(path, 'utf8').split('\n');

// 1. Add imports
const imports = `import Sidebar from './Sidebar';\nimport Header from './Header';`;
// Find a good place for imports
const homeViewImportIndex = lines.findIndex(line => line.includes("import HomeView"));
if (homeViewImportIndex !== -1) {
    lines.splice(homeViewImportIndex, 0, imports);
}

// 2. Remove renderSidebar and renderHeader
let startIdx = -1;
let endIdx = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('const renderSidebar = () => (')) {
    startIdx = i;
  }
  if (lines[i].includes('const renderHeader = () => (')) {
    // Find the next return ( after renderHeader which is the main return
    for (let j = i; j < lines.length; j++) {
      if (lines[j].trim() === 'return (') {
        endIdx = j - 1; // Line right before 'return ('
        break;
      }
    }
    break;
  }
}

if (startIdx !== -1 && endIdx !== -1) {
  lines.splice(startIdx, endIdx - startIdx + 1);
}

// 3. Replace calls
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('{renderSidebar()}')) {
    lines[i] = lines[i].replace('{renderSidebar()}', '<Sidebar isMobileSidebarOpen={isMobileSidebarOpen} setIsMobileSidebarOpen={setIsMobileSidebarOpen} currentView={currentView} setCurrentView={setCurrentView} />');
  }
  if (lines[i].includes('{renderHeader()}')) {
    lines[i] = lines[i].replace('{renderHeader()}', '<Header setIsMobileSidebarOpen={setIsMobileSidebarOpen} isNotificationOpen={isNotificationOpen} setIsNotificationOpen={setIsNotificationOpen} notificationRef={notificationRef} setCurrentView={setCurrentView} />');
  }
}

fs.writeFileSync(path, lines.join('\n'));
console.log("Header and Sidebar successfully extracted.");
