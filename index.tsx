import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { runAllTests, TestResult } from './forge/src/tests';

// FIX: Moved ResultItem and Summary outside of App component to prevent re-declaration on each render.
// This is a React best practice and resolves the TypeScript error with the 'key' prop on ResultItem.
const ResultItem = ({ result }: { result: TestResult }) => (
  <li className={`result-item ${result.passed ? 'passed' : 'failed'}`}>
    <span className="status-icon">{result.passed ? '✅' : '❌'}</span>
    <div className="result-details">
      <p className="description">{result.description}</p>
      {!result.passed && <pre className="error-message">{result.error}</pre>}
    </div>
  </li>
);
  
const Summary = ({ summary }: { summary: { passed: number, failed: number, total: number } }) => (
  <div className="summary">
      <span className="summary-total">{summary.total} tests</span>
      <span className="summary-passed">{summary.passed} passed</span>
      <span className="summary-failed">{summary.failed} failed</span>
  </div>
);

const App = () => {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [summary, setSummary] = useState({ passed: 0, failed: 0, total: 0 });

  const handleRunTests = () => {
    setIsRunning(true);
    setResults([]);
    // Run tests in a non-blocking way
    setTimeout(() => {
      const testResults = runAllTests();
      setResults(testResults);
      const passed = testResults.filter(r => r.passed).length;
      const failed = testResults.length - passed;
      setSummary({ passed, failed, total: testResults.length });
      setIsRunning(false);
    }, 50);
  };

  return (
    <div className="container">
      <header>
        <h1>Forge Compiler Test Suite</h1>
        <p>Click the button to run the full test suite for the Forge framework.</p>
      </header>
      <div className="controls">
        <button onClick={handleRunTests} disabled={isRunning}>
          {isRunning ? 'Running Tests...' : 'Run All Tests'}
        </button>
      </div>
      <div className="results-container">
        {results.length > 0 && <Summary summary={summary} />}
        <ul className="results-list">
          {results.map((result, index) => (
            <ResultItem key={index} result={result} />
          ))}
        </ul>
      </div>
    </div>
  );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);

// Basic styling
const style = document.createElement('style');
style.textContent = `
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8f9fa; color: #212529; margin: 0; padding: 20px; }
  .container { max-width: 900px; margin: 0 auto; background: #fff; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); overflow: hidden; }
  header { background-color: #0d1117; color: #e6edf3; padding: 20px 30px; border-bottom: 1px solid #30363d; }
  header h1 { margin: 0; font-size: 1.8em; }
  header p { margin: 5px 0 0; color: #848d97; }
  .controls { padding: 20px 30px; border-bottom: 1px solid #dee2e6; }
  button { font-size: 1em; padding: 10px 15px; border-radius: 6px; border: 1px solid #1f6feb; background-color: #238636; color: white; cursor: pointer; transition: background-color 0.2s ease; }
  button:hover:not(:disabled) { background-color: #2ea043; }
  button:disabled { background-color: #586069; border-color: #586069; cursor: not-allowed; }
  .results-container { padding: 20px 30px; }
  .summary { margin-bottom: 20px; font-weight: bold; display: flex; gap: 20px; padding-bottom: 15px; border-bottom: 1px solid #dee2e6; }
  .summary-total { color: #586069; }
  .summary-passed { color: #2ea043; }
  .summary-failed { color: #d73a49; }
  .results-list { list-style-type: none; padding: 0; margin: 0; }
  .result-item { display: flex; align-items: flex-start; padding: 12px 0; border-bottom: 1px solid #e9ecef; }
  .result-item:last-child { border-bottom: none; }
  .status-icon { font-size: 1.2em; margin-right: 15px; margin-top: 1px; }
  .result-details { flex-grow: 1; }
  .description { margin: 0; font-weight: 500; color: #333; }
  .error-message { background-color: #fff5f5; color: #d73a49; padding: 10px; border-radius: 4px; margin-top: 8px; white-space: pre-wrap; word-wrap: break-word; font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace; font-size: 0.9em; }
  .passed .description { color: #2a2a2a; }
  .failed .description { color: #d73a49; }
`;
document.head.appendChild(style);