
import React, { useState, useCallback } from 'react';
import { extractRawData, transformData } from './services/geminiService';
import { Review } from './types';
import ETLColumn from './components/ETLColumn';
import DataTable from './components/DataTable';
import { DownloadIcon, ArrowRightIcon, DatabaseIcon, SparklesIcon } from './components/Icons';

type EtlStage = 'idle' | 'extracting' | 'transforming' | 'loading' | 'done' | 'error';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('customer reviews for a new gaming laptop');
  const [rawData, setRawData] = useState<string>('');
  const [transformedData, setTransformedData] = useState<Review[]>([]);
  const [stage, setStage] = useState<EtlStage>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleStartETL = useCallback(async () => {
    if (!prompt) {
      setError('Please enter a topic for data generation.');
      return;
    }
    setStage('extracting');
    setError(null);
    setRawData('');
    setTransformedData([]);

    try {
      const extracted = await extractRawData(prompt);
      setRawData(extracted);
      setStage('transforming');

      const transformed = await transformData(extracted);
      setTransformedData(transformed);
      setStage('loading');

      // Simulate loading into data warehouse
      setTimeout(() => {
        setStage('done');
      }, 1000);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during the ETL process.');
      setStage('error');
    }
  }, [prompt]);

  const isLoading = stage === 'extracting' || stage === 'transforming' || stage === 'loading';

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-500 mb-2">
            ETL Data Warehouse Simulator
          </h1>
          <p className="text-lg text-gray-400">
            Generate, clean, and structure data with AI before loading it into a simulated warehouse.
          </p>
        </header>

        <main>
          <div className="bg-gray-800/50 rounded-lg shadow-lg p-6 mb-8 border border-gray-700">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <label htmlFor="prompt-input" className="font-semibold text-lg whitespace-nowrap">
                Generate Data About:
              </label>
              <input
                id="prompt-input"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., reviews for a new smartphone"
                className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                disabled={isLoading}
              />
              <button
                onClick={handleStartETL}
                disabled={isLoading}
                className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-md transition-all duration-300 flex items-center justify-center gap-2"
              >
                {isLoading ? 'Processing...' : 'Start ETL Process'}
                <ArrowRightIcon className="w-5 h-5" />
              </button>
            </div>
            {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <ETLColumn
              title="Extract"
              icon={<DownloadIcon />}
              description="Raw, unstructured data is generated from a source (Gemini API)."
              isLoading={stage === 'extracting'}
              isDone={stage !== 'idle' && stage !== 'extracting'}
            >
              <div className="prose prose-invert prose-sm bg-gray-800 rounded-md p-4 max-h-96 overflow-y-auto border border-gray-700">
                <pre className="whitespace-pre-wrap break-words text-gray-300">{rawData || 'Awaiting data generation...'}</pre>
              </div>
            </ETLColumn>

            <ETLColumn
              title="Transform"
              icon={<SparklesIcon />}
              description="AI cleans, validates, and structures the raw data into a usable format (JSON)."
              isLoading={stage === 'transforming'}
              isDone={stage === 'loading' || stage === 'done'}
            >
               <div className="prose prose-invert prose-sm bg-gray-800 rounded-md p-4 max-h-96 overflow-y-auto border border-gray-700">
                <pre className="whitespace-pre-wrap break-words text-gray-300">
                  {transformedData.length > 0 ? JSON.stringify(transformedData, null, 2) : 'Awaiting transformation...'}
                </pre>
              </div>
            </ETLColumn>

            <ETLColumn
              title="Load"
              icon={<DatabaseIcon />}
              description="The structured data is loaded into the data warehouse for analysis."
              isLoading={stage === 'loading'}
              isDone={stage === 'done'}
            >
              <DataTable data={transformedData} />
            </ETLColumn>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
