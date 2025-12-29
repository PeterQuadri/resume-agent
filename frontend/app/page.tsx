'use client';

import { useState } from 'react';
import { UploadForm } from '@/components/upload-form';
import { ResultsDisplay } from '@/components/results-display';
import type { AnalysisResponse } from '@/lib/types';

export default function Home() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);

  const handleAnalysisComplete = (result: AnalysisResponse) => {
    setAnalysisResult(result);
  };

  const handleReset = () => {
    setAnalysisResult(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-900 dark:text-white md:text-5xl">
            Career Coach AI
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Analyze your resume against job descriptions and get personalized learning recommendations
          </p>
        </div>

        {/* Main Content */}
        <div className="mx-auto max-w-4xl">
          {!analysisResult ? (
            <div className="rounded-lg bg-white p-8 shadow-lg dark:bg-gray-800">
              <UploadForm onAnalysisComplete={handleAnalysisComplete} />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  Analysis Results
                </h2>
                <button
                  onClick={handleReset}
                  className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white underline"
                >
                  Analyze Another Resume
                </button>
              </div>
              <ResultsDisplay result={analysisResult} />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-16 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>Powered by AI • Built with Next.js and FastAPI</p>
        </div>
      </div>
    </div>
  );
}
