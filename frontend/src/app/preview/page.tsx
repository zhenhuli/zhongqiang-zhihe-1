'use client';

import { useState } from 'react';
import Navigation from '@/components/Navigation';

const PreviewPage = () => {
  const [category, setCategory] = useState<string>('');
  const [orientation, setOrientation] = useState<string>('');
  const [width, setWidth] = useState<string>('');
  const [height, setHeight] = useState<string>('');
  const [fit, setFit] = useState<string>('');
  const [format, setFormat] = useState<string>('');
  const [returnType, setReturnType] = useState<string>('image');
  
  const [imageUrl, setImageUrl] = useState<string>('');
  const [jsonResponse, setJsonResponse] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [generatedUrl, setGeneratedUrl] = useState<string>('');

  const categories = ['', 'landscape', 'portrait', 'city', 'nature', 'animals', 'food', 'architecture', 'abstract'];
  const orientations = ['', 'landscape', 'portrait', 'square'];
  const fitOptions = ['', 'cover', 'contain', 'fill', 'inside', 'outside'];
  const formatOptions = ['', 'jpeg', 'png', 'webp'];
  const returnTypeOptions = ['image', 'json'];

  const buildUrl = (): string => {
    const params = new URLSearchParams();
    
    if (category) {
      params.append('category', category);
    }
    if (orientation) {
      params.append('orientation', orientation);
    }
    if (width) {
      params.append('width', width);
    }
    if (height) {
      params.append('height', height);
    }
    if (fit) {
      params.append('fit', fit);
    }
    if (format) {
      params.append('format', format);
    }
    if (returnType) {
      params.append('returnType', returnType);
    }

    const queryString = params.toString();
    const baseUrl = '/api/image/random';
    return queryString ? `${baseUrl}?${queryString}` : baseUrl;
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    setJsonResponse(null);
    setImageUrl('');

    const url = buildUrl();
    setGeneratedUrl(url);

    try {
      if (returnType === 'json') {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setJsonResponse(data);
      } else {
        const timestamp = Date.now();
        setImageUrl(`${url}&t=${timestamp}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setCategory('');
    setOrientation('');
    setWidth('');
    setHeight('');
    setFit('');
    setFormat('');
    setReturnType('image');
    setImageUrl('');
    setJsonResponse(null);
    setError('');
    setGeneratedUrl('');
  };

  return (
    <main className="min-h-screen pb-20">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 pt-24">
        <header className="mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Live Preview
          </h1>
          <p className="text-xl text-slate-300">
            Test the Random Image API with custom parameters. Adjust the options and see the results in real-time.
          </p>
        </header>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-slate-800/30 rounded-2xl border border-slate-700 p-6 sticky top-24">
              <h2 className="text-xl font-bold text-white mb-6">Parameters</h2>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    {categories.map((cat) => (
                      <option key={cat || 'all'} value={cat}>
                        {cat || 'All Categories'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Orientation
                  </label>
                  <select
                    value={orientation}
                    onChange={(e) => setOrientation(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    {orientations.map((o) => (
                      <option key={o || 'all'} value={o}>
                        {o ? o.charAt(0).toUpperCase() + o.slice(1) : 'Any'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Width (px)
                    </label>
                    <input
                      type="number"
                      value={width}
                      onChange={(e) => setWidth(e.target.value)}
                      placeholder="e.g. 800"
                      className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Height (px)
                    </label>
                    <input
                      type="number"
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      placeholder="e.g. 600"
                      className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Resize Mode (fit)
                  </label>
                  <select
                    value={fit}
                    onChange={(e) => setFit(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    {fitOptions.map((f) => (
                      <option key={f || 'default'} value={f}>
                        {f || 'Default (cover)'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Output Format
                  </label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    {formatOptions.map((f) => (
                      <option key={f || 'original'} value={f}>
                        {f ? f.toUpperCase() : 'Original Format'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Response Type
                  </label>
                  <div className="flex gap-2">
                    {returnTypeOptions.map((type) => (
                      <button
                        key={type}
                        onClick={() => setReturnType(type)}
                        className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                          returnType === type
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-600'
                        }`}
                      >
                        {type === 'image' ? '🖼️ Image' : '📋 JSON'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 space-y-3">
                  <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Loading...
                      </span>
                    ) : (
                      'Generate Random Image'
                    )}
                  </button>
                  <button
                    onClick={resetForm}
                    className="w-full bg-slate-700 text-slate-300 font-medium py-3 px-6 rounded-xl hover:bg-slate-600 transition-all"
                  >
                    Reset All
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {generatedUrl && (
              <div className="bg-slate-800/30 rounded-2xl border border-slate-700 p-6">
                <h3 className="text-lg font-semibold text-white mb-3">Generated URL</h3>
                <div className="bg-slate-900 rounded-xl p-4">
                  <code className="text-green-300 text-sm font-mono break-all">
                    {generatedUrl}
                  </code>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-red-400 mb-2">Error</h3>
                <p className="text-red-300">{error}</p>
                <p className="text-slate-400 mt-4 text-sm">
                  Note: Make sure the backend server is running on http://localhost:3001 and you have images in the uploads directory.
                </p>
              </div>
            )}

            {returnType === 'image' && imageUrl && (
              <div className="bg-slate-800/30 rounded-2xl border border-slate-700 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Result</h3>
                <div className="relative rounded-xl overflow-hidden bg-slate-900">
                  <img
                    src={imageUrl}
                    alt="Random generated image"
                    className="w-full h-auto max-h-96 object-contain"
                    onError={(e) => {
                      setError('Failed to load image. Check if backend is running and images exist.');
                      setImageUrl('');
                    }}
                  />
                </div>
                <p className="text-slate-400 mt-4 text-sm">
                  Click "Generate Random Image" to get another random image with the same parameters.
                </p>
              </div>
            )}

            {returnType === 'json' && jsonResponse && (
              <div className="bg-slate-800/30 rounded-2xl border border-slate-700 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">JSON Response</h3>
                <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto">
                  <pre className="text-slate-300 text-sm font-mono">
                    {JSON.stringify(jsonResponse, null, 2)}
                  </pre>
                </div>
                {jsonResponse.data?.url && (
                  <div className="mt-4">
                    <h4 className="text-sm font-medium text-slate-400 mb-2">Image Preview</h4>
                    <div className="relative rounded-xl overflow-hidden bg-slate-900">
                      <img
                        src={jsonResponse.data.url}
                        alt="From JSON response"
                        className="w-full h-auto max-h-64 object-contain"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {!imageUrl && !jsonResponse && !error && (
              <div className="bg-slate-800/30 rounded-2xl border border-slate-700 p-12 text-center">
                <div className="text-6xl mb-4">🎲</div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Ready to Generate
                </h3>
                <p className="text-slate-400 max-w-md mx-auto">
                  Adjust the parameters on the left and click "Generate Random Image" 
                  to see the API in action.
                </p>
                
                <div className="mt-8 grid md:grid-cols-3 gap-4 text-left">
                  <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                    <div className="text-2xl mb-2">🖼️</div>
                    <h4 className="text-white font-medium mb-1">Image Mode</h4>
                    <p className="text-slate-400 text-sm">
                      Returns the image directly, perfect for &lt;img&gt; tags.
                    </p>
                  </div>
                  <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                    <div className="text-2xl mb-2">📋</div>
                    <h4 className="text-white font-medium mb-1">JSON Mode</h4>
                    <p className="text-slate-400 text-sm">
                      Returns metadata with image URL and dimensions.
                    </p>
                  </div>
                  <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                    <div className="text-2xl mb-2">⚙️</div>
                    <h4 className="text-white font-medium mb-1">Customizable</h4>
                    <p className="text-slate-400 text-sm">
                      Filter by category, size, orientation, and more.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-slate-800/30 rounded-2xl border border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Examples</h3>
              <div className="space-y-4">
                {[
                  {
                    title: 'Basic random image',
                    code: '<img src="/api/image/random" alt="Random" />',
                    params: {},
                  },
                  {
                    title: 'Nature category only',
                    code: '<img src="/api/image/random/nature" alt="Nature" />',
                    params: { category: 'nature' },
                  },
                  {
                    title: 'Specific dimensions',
                    code: '<img src="/api/image/random?width=400&height=300" alt="Resized" />',
                    params: { width: '400', height: '300' },
                  },
                  {
                    title: 'Portrait orientation',
                    code: '<img src="/api/image/random?orientation=portrait" alt="Portrait" />',
                    params: { orientation: 'portrait' },
                  },
                ].map((example, index) => (
                  <div 
                    key={index}
                    className="flex items-center justify-between gap-4 bg-slate-800/50 rounded-xl p-4"
                  >
                    <div>
                      <p className="text-white font-medium mb-1">{example.title}</p>
                      <code className="text-green-300 text-sm font-mono break-all">
                        {example.code}
                      </code>
                    </div>
                    <button
                      onClick={() => {
                        resetForm();
                        if (example.params.category) setCategory(example.params.category);
                        if (example.params.width) setWidth(example.params.width);
                        if (example.params.height) setHeight(example.params.height);
                        if (example.params.orientation) setOrientation(example.params.orientation);
                      }}
                      className="flex-shrink-0 px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-all"
                    >
                      Use
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default PreviewPage;
