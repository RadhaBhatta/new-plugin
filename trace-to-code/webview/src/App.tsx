import { useState, useEffect, useMemo } from 'react';
import './App.css';

/** * 1. Define the interface to satisfy strict ESLint rules.
 * Using 'unknown' instead of 'any' for better type safety.
 */
interface VsCodeApi {
  postMessage(message: unknown): void;
  getState(): unknown;
  setState(state: unknown): void;
}

/** * 2. Augment the global Window interface so TypeScript 
 * recognizes the injected VS Code function.
 */
declare global {
  interface Window {
    acquireVsCodeApi(): VsCodeApi;
  }
}

interface Trace {
  id: string;
  label: string;
  file: string;
  line: number;
}

const App = () => {
  // 3. Memoize the API acquisition to prevent re-renders from re-triggering it
  const vscode = useMemo(() => {
    if (typeof window.acquireVsCodeApi === 'function') {
      return window.acquireVsCodeApi();
    }
    // Mock for browser testing
    return {
      postMessage: (msg: unknown) => console.log('Mock PostMessage:', msg),
      getState: () => undefined,
      setState: () => {},
    } as VsCodeApi;
  }, []);

  const [traces, setTraces] = useState<Trace[]>([]);

  // 4. Set up the message listener
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const message = event.data;
      if (message.command === 'setTraces') {
        setTraces(message.data as Trace[]);
      }
    };

    window.addEventListener('message', handleMessage);

    // Initial request for data once the component mounts
    vscode.postMessage({ command: 'refreshTraces' });

    return () => window.removeEventListener('message', handleMessage);
  }, [vscode]);

  // 5. Action handlers
  const handleTraceClick = (file: string, line: number) => {
    vscode.postMessage({
      command: 'openTrace',
      path: file,
      line: line,
    });
  };

  const handleOpenWorkspace = () => {
    vscode.postMessage({ command: 'openWorkspace' });
  };

  return (
    <div className="container">
      <header>
        <h3>Trace Navigator</h3>
      </header>

      <main>
        {traces.length > 0 ? (
          <div className="trace-list">
            {traces.map((trace) => (
              <div
                key={trace.id}
                className="trace-item"
                onClick={() => handleTraceClick(trace.file, trace.line)}
              >
                <div className="trace-content">
                  <span className="trace-label">{trace.label}</span>
                  <span className="trace-path">
                    {trace.file}:{trace.line}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No traces found or no workspace open.</p>
            <button className="primary-button" onClick={handleOpenWorkspace}>
              Open Workspace Folder
            </button>
          </div>
        )}
      </main>

      <footer>
        <button 
          className="secondary-button" 
          onClick={() => vscode.postMessage({ command: 'refreshTraces' })}
        >
          Refresh List
        </button>
      </footer>
    </div>
  );
};

export default App;