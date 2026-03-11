Trace to Code Navigator
A VS Code extension that provides a dedicated sidebar to navigate through error traces and logs. Built with React, Vite, and TypeScript.

🚀 Features
Interactive Sidebar: View a list of error traces directly in the VS Code activity bar.

Jump to Code: Click on any trace to automatically open the file and jump to the specific line number.

Real-time Development: Integrated with Vite for Hot Module Replacement (HMR) inside the webview.

🛠️ Project Structure
Plaintext
.
├── src/                    # Extension Source (TypeScript)
│   └── extension.ts        # Sidebar Provider & VS Code API logic
├── webview/                # Frontend Source (React + Vite)
│   ├── src/
│   │   └── App.tsx         # React UI and Handshake logic
│   └── vite.config.ts      # Dev server & CORS configuration
├── dist/                   # Compiled Extension
└── package.json            # Extension manifest
🏃 Getting Started
1. Install Dependencies
Run this in the root folder AND the webview folder:

Bash
npm install
cd webview && npm install
2. Start the Development Environment
To get the best experience (Live Reload), you need to run two things:

Start Vite:

Bash
cd webview
npm run dev
Launch Extension:
Press F5 in VS Code. This will open the [Extension Development Host].

3. Build for Production
When you are ready to package the extension:

Bash
cd webview
npm run build
cd ..
npm run compile
⚙️ How it Works
The Handshake
The webview and extension communicate via a secure message bridge. Because webviews load asynchronously, this project uses a "Handshake" pattern:

Webview mounts and sends webviewReady.

Extension receives signal and sends setTraces data.

Security (CSP)
This extension uses a strict Content Security Policy. In development mode, it explicitly allows:

script-src: http://localhost:5173

connect-src: ws://localhost:5173 (for Vite HMR)

📝 Configuration (package.json)
Ensure your package.json contains the following contribution points:

viewsContainers: Defines the icon in the Activity Bar.

views: Registers the traceView ID.

activationEvents: Set to onView:traceView.

🛠️Troubleshooting
If your "Trace Navigator" isn't behaving as expected, check these common scenarios:

1. Webview shows "No traces received yet"
This usually means the Handshake failed.

The Cause: The extension sent data before the React app was ready, or the React app never sent the webviewReady message.

The Fix: 1. Open the Toggle Developer Tools (Help > Toggle Developer Tools) in the Extension Host.
2. Look for errors in the Console.
3. Ensure vscode.postMessage({ command: 'webviewReady' }); is inside a useEffect with an empty dependency array [] in App.tsx.

2. CORS or CSP Errors in Console
The Error: Refused to connect to 'ws://localhost:5173/'...

The Cause: The Content Security Policy (CSP) is too strict and is blocking Vite's hot-reload connection.

The Fix: Verify your extension.ts includes ws://localhost:5173 in the connect-src section of the HTML string.

3. "File not found" when clicking a trace
The Cause: The path sent from React doesn't exist on your machine, or the path is absolute but the extension is expecting a relative path.

The Fix:

In extension.ts, check if vscode.Uri.joinPath is correctly combining your workspace root with the incoming path.

Check if your line numbers are off by one (Remember: VS Code uses 0-based indexing for lines).

4. Sidebar Icon is missing
The Cause: The viewsContainers or views ID in package.json does not match the viewType in your TraceViewProvider class.

The Fix: Ensure all three match:

package.json -> views -> id

extension.ts -> viewType

package.json -> activationEvents -> onView:id
