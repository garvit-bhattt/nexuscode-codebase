// StackBlitz SDK Initialization Logic
const embedContainer = document.getElementById('embed-container');

// Define the project structure for the demo
const project = {
  title: 'Nexus Admin IDE Prototype',
  description: 'Standalone demonstration of the StackBlitz SDK integration',
  template: 'node', // Using the native Node.js (WebContainer) template
  files: {
    'index.js': `// Welcome to the Nexus Admin IDE Prototype
console.log('--- SYSTEM BOOT ---');
console.log('NexusCode Runtime Active');
console.log('--------------------');

const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end('<h1>Nexus Admin Live Preview</h1><p>The StackBlitz SDK is running a live Node.js server in your browser!</p>');
});

server.listen(3000, () => {
  console.log('Server running at http://localhost:3000/');
});
`,
    'package.json': `{
  "name": "nexus-admin-prototype",
  "version": "1.0.0",
  "scripts": {
    "start": "node index.js"
  },
  "dependencies": {}
}`,
    'README.md': `# Nexus Admin IDE Prototype

This is a **high-fidelity** demonstration of the StackBlitz SDK.

### Key Features Observed:
1. **Full VS Code Shell**: Explorer, Search, View management.
2. **Terminal Fidelity**: Real terminal instances running in WebContainers.
3. **Live Preview**: Integrated browser preview for web services.
4. **Tab Management**: Professional multi-file editing.
`
  },
  settings: {
    compile: {
      action: 'refresh',
      clearConsole: false
    }
  }
};

// Initializing the SDK
// Documentation: https://developer.stackblitz.com/platform/sdk/getting-started
StackBlitzSDK.embedProject(
  'embed-container',
  project,
  {
    theme: 'dark',
    height: '100%',
    width: '100%',
    openFile: 'index.js',
    terminalHeight: 40,
    hideNavigation: true, // Clean "Zen" Look
    forceEmbedLayout: true
  }
).then((vm) => {
  console.log('StackBlitz VM is ready!', vm);
}).catch((err) => {
  console.error('StackBlitz Boot Errror:', err);
});
