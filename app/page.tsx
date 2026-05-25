'use client';

import { useState } from 'react';

export default function Home() {
  const [jobTitle, setJobTitle] = useState('Customer Success Manager');
  const [questions, setQuestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  setError('');
  setQuestions([]);

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ jobTitle }),
    });

    // 1. Check if the server returned an error code FIRST
    if (!res.ok) {
      // Get the raw text (HTML or error string) instead of crashing on .json()
      const errorText = await res.text();
      throw new Error(`Server Error (${res.status}): ${errorText || 'Unknown backend failure'}`);
    }

    // 2. If OK, it's safe to parse as JSON
    const data = await res.json();
    setQuestions(data.questions);
  } catch (err: any) {
    // If it's a massive HTML error page, let's keep the UI clean
    if (err.message.includes('<!DOCTYPE') || err.message.includes('<html')) {
      setError(`Server crashed (500). Check your terminal console for the full stack trace!`);
    } else {
      setError(err.message);
    }
  } finally {
    setLoading(false);
  }
};

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Interview Question Generator
        </h1>
        <p className="text-gray-500 mb-8">
          Enter a job title to generate thoughtful interview questions.
        </p>

        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g., Senior Software Engineer"
              className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[140px]"
            >
              {loading ? 'Generating...' : 'Generate'}
            </button>
          </div>
        </form>

        {error && (
          <div className="p-4 mb-6 bg-red-50 text-red-700 rounded-lg border border-red-200">
            {error}
          </div>
        )}

        {questions.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">
              Questions for {jobTitle}
            </h2>
            <ul className="space-y-4">
              {questions.map((q, index) => (
                <li key={index} className="flex gap-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-semibold">
                    {index + 1}
                  </span>
                  <p className="text-gray-700 pt-1 leading-relaxed">{q}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}