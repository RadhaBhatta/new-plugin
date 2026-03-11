"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.TraceViewProvider = void 0;
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
/** 2. The Provider Class */
class TraceViewProvider {
    _extensionUri;
    static viewType = 'traceView';
    _view;
    constructor(_extensionUri) {
        this._extensionUri = _extensionUri;
    }
    resolveWebviewView(webviewView, _context, _token) {
        this._view = webviewView;
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };
        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);
        // Handle messages from React Functional Components
        webviewView.webview.onDidReceiveMessage(async (data) => {
            switch (data.command) {
                case 'openTrace':
                    if (data.path && data.line !== undefined) {
                        this._handleOpenTrace(data.path, data.line);
                    }
                    break;
                case 'refreshTraces':
                    this.sendTracesToWebview();
                    break;
                case 'openWorkspace':
                    this._handleOpenWorkspace();
                    break;
            }
        });
    }
    /** 3. Logic to send data TO React */
    sendTracesToWebview() {
        if (!this._view)
            return;
        // Verify a workspace is open before sending data
        if (!vscode.workspace.workspaceFolders || vscode.workspace.workspaceFolders.length === 0) {
            this._view.webview.postMessage({
                command: 'setTraces',
                data: [] // Send empty array if no workspace
            });
            return;
        }
        const sampleTraces = [
            { id: '1', label: 'Reference Error: x is not defined', file: 'src/App.tsx', line: 12 },
            { id: '2', label: 'Slow API Response (>500ms)', file: 'src/api/client.ts', line: 45 }
        ];
        this._view.webview.postMessage({
            command: 'setTraces',
            data: sampleTraces
        });
    }
    /** 4. Workspace & File Logic */
    async _handleOpenWorkspace() {
        const options = {
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false,
            openLabel: 'Select Project Folder'
        };
        const folderUri = await vscode.window.showOpenDialog(options);
        if (folderUri && folderUri[0]) {
            await vscode.commands.executeCommand('vscode.openFolder', folderUri[0]);
        }
    }
    async _handleOpenTrace(relativeFilePath, line) {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders)
            return;
        const fullPath = vscode.Uri.joinPath(workspaceFolders[0].uri, relativeFilePath);
        try {
            const document = await vscode.workspace.openTextDocument(fullPath);
            const editor = await vscode.window.showTextDocument(document);
            const position = new vscode.Position(line - 1, 0);
            editor.selection = new vscode.Selection(position, position);
            editor.revealRange(new vscode.Range(position, position), vscode.TextEditorRevealType.InCenter);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : 'Unknown error';
            vscode.window.showErrorMessage(`Failed to open file: ${msg}`);
        }
    }
    _getHtmlForWebview(webview) {
        // Point to your Vite build output
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'webview', 'dist', 'assets', 'index.js'));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'webview', 'dist', 'assets', 'index.css'));
        return `<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <link rel="stylesheet" href="${styleUri}">
            </head>
            <body>
                <div id="root"></div>
                <script type="module" src="${scriptUri}"></script>
            </body>
            </html>`;
    }
}
exports.TraceViewProvider = TraceViewProvider;
/** 5. Activation Lifecycle */
function activate(context) {
    const provider = new TraceViewProvider(context.extensionUri);
    context.subscriptions.push(vscode.window.registerWebviewViewProvider(TraceViewProvider.viewType, provider));
}
function deactivate() { }
//# sourceMappingURL=extension.js.map