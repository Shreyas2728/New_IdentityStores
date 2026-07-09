const fs = require('fs');
const path = 'e:/demo/collab/IdentityStores/frontend/src/component/dashboard.jsx';
let lines = fs.readFileSync(path, 'utf8').split('\n');

// Find start and end exactly
let startIdx = -1;
let endIdx = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('const renderDropsView = () => (')) {
    startIdx = i;
  }
  if (lines[i].includes('const renderEditorView = () => (')) {
    // Found the last block. Now find its end which is just before the final return statement.
    // Let's find the next "return (" after EditorView
    for (let j = i; j < lines.length; j++) {
      if (lines[j].trim() === 'return (') {
        endIdx = j - 1; // The line before return
        break;
      }
    }
    break;
  }
}

if (startIdx !== -1 && endIdx !== -1) {
  lines.splice(startIdx, endIdx - startIdx + 1);
  fs.writeFileSync(path, lines.join('\n'));
  console.log("Successfully removed the unused render functions.");
} else {
  console.log("Could not find start or end.", startIdx, endIdx);
}
