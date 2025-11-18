
import React, { useState, useCallback } from 'react';
import type { AnalysisResult } from './types';
import { fixGcloudCommand } from './services/geminiService';
import Loader from './components/Loader';
import CodeBlock from './components/CodeBlock';

const initialCommand = `gvloud services enable \\
cloudrun.googleapis.com\\
compute.googleapis.com
artifactregistry.googleapis.com
storage.googleapis.com
aiplatform.googleapis.com
cloudfunctions.googleapis.com`;

const App: React.FC = () => {
  const [command, setCommand] = useState<string>(initialCommand);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!command.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const analysis = await fixGcloudCommand(command);
      setResult(analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [command, isLoading]);

  return (
    <div className="bg-gray-900 min-h-screen text-slate-200 font-sans p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8 md:mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-blue-500">
            GCloud Command Fixer
          </h1>
          <p className="mt-4 text-lg text-slate-400">
            Paste your broken `gcloud` command and let AI find the fix.
          </p>
        </header>

        <main>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="command-input" className="block text-sm font-medium text-slate-300 mb-2">
                Enter your command below:
              </label>
              <textarea
                id="command-input"
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                placeholder="e.g., gcloud compute instances create my-vm --zone=us-central1a"
                rows={8}
                className="w-full p-4 bg-gray-800 border-2 border-gray-700 rounded-lg text-slate-100 font-mono text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-200"
              />
            </div>
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={isLoading || !command.trim()}
                className="px-8 py-3 bg-sky-600 text-white font-bold rounded-lg hover:bg-sky-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:scale-100 flex items-center"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                  </>
                ) : (
                  'Fix Command'
                )}
              </button>
            </div>
          </form>

          <div className="mt-8 md:mt-12">
            {isLoading && <Loader />}
            {error && (
              <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
              </div>
            )}
            {result && (
              <div className="space-y-6 bg-gray-800/50 p-6 rounded-lg border border-gray-700 animate-fade-in">
                <div>
                  <h2 className="text-2xl font-semibold text-green-400 mb-2">Explanation</h2>
                  <p className="text-slate-300 whitespace-pre-wrap">{result.explanation}</p>
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-sky-400 mb-2">Corrected Command</h2>
                  <CodeBlock code={result.correctedCommand} />
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
