import Navigation from '@/components/Navigation';

const DocsPage = () => {
  const apiEndpoints = [
    {
      method: 'GET',
      path: '/api/image/random',
      description: 'Get a random image from the entire library',
      parameters: [
        { name: 'category', type: 'string', description: 'Filter by category (e.g., nature, landscape)' },
        { name: 'orientation', type: 'string', description: 'Filter by orientation: landscape, portrait, square' },
        { name: 'width', type: 'number', description: 'Minimum width in pixels' },
        { name: 'height', type: 'number', description: 'Minimum height in pixels' },
        { name: 'fit', type: 'string', description: 'Resize mode: cover, contain, fill, inside, outside' },
        { name: 'returnType', type: 'string', description: 'Response type: image (default) or json' },
        { name: 'format', type: 'string', description: 'Output format: jpeg, png, webp' },
      ],
      examples: [
        { title: 'Basic random image', code: 'GET /api/image/random' },
        { title: 'With category filter', code: 'GET /api/image/random?category=nature' },
        { title: 'With dimensions', code: 'GET /api/image/random?width=800&height=600' },
        { title: 'Return JSON instead of image', code: 'GET /api/image/random?returnType=json' },
      ],
    },
    {
      method: 'GET',
      path: '/api/image/random/:category',
      description: 'Get a random image from a specific category',
      parameters: [
        { name: 'category (path)', type: 'string', description: 'Category name: landscape, portrait, city, nature, animals, food, architecture, abstract' },
        { name: 'orientation', type: 'string', description: 'Filter by orientation: landscape, portrait, square' },
        { name: 'width', type: 'number', description: 'Minimum width in pixels' },
        { name: 'height', type: 'number', description: 'Minimum height in pixels' },
        { name: 'fit', type: 'string', description: 'Resize mode: cover, contain, fill, inside, outside' },
        { name: 'returnType', type: 'string', description: 'Response type: image (default) or json' },
        { name: 'format', type: 'string', description: 'Output format: jpeg, png, webp' },
      ],
      examples: [
        { title: 'Random nature image', code: 'GET /api/image/random/nature' },
        { title: 'Portrait orientation only', code: 'GET /api/image/random/landscape?orientation=portrait' },
        { title: 'Resize to specific dimensions', code: 'GET /api/image/random/city?width=1920&height=1080&fit=cover' },
      ],
    },
    {
      method: 'GET',
      path: '/api/image/list',
      description: 'List all images with metadata information',
      parameters: [
        { name: 'category', type: 'string', description: 'Filter by category' },
        { name: 'orientation', type: 'string', description: 'Filter by orientation' },
        { name: 'width', type: 'number', description: 'Minimum width' },
        { name: 'height', type: 'number', description: 'Minimum height' },
      ],
      examples: [
        { title: 'List all images', code: 'GET /api/image/list' },
        { title: 'List by category', code: 'GET /api/image/list?category=animals' },
      ],
    },
    {
      method: 'GET',
      path: '/api/image/categories',
      description: 'Get all available categories',
      parameters: [],
      examples: [
        { title: 'Get categories', code: 'GET /api/image/categories' },
      ],
    },
    {
      method: 'GET',
      path: '/api/image/refresh/metadata',
      description: 'Refresh image metadata (scan directories and update metadata)',
      parameters: [],
      examples: [
        { title: 'Refresh metadata', code: 'GET /api/image/refresh/metadata' },
      ],
    },
  ];

  const responseExamples = {
    json: `{
  "success": true,
  "data": {
    "id": "nature-image1.jpg",
    "filename": "image1.jpg",
    "category": "nature",
    "width": 1920,
    "height": 1080,
    "orientation": "landscape",
    "mimeType": "image/jpeg",
    "url": "/uploads/nature/image1.jpg",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}`,
    categories: `{
  "success": true,
  "data": [
    "landscape",
    "portrait", 
    "city",
    "nature",
    "animals",
    "food",
    "architecture",
    "abstract"
  ]
}`,
    list: `{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": "nature-image1.jpg",
      "filename": "image1.jpg",
      "category": "nature",
      "width": 1920,
      "height": 1080,
      "orientation": "landscape",
      "mimeType": "image/jpeg",
      "url": "/uploads/nature/image1.jpg",
      "createdAt": "2024-01-15T10:30:00Z"
    },
    {
      "id": "city-image2.jpg",
      "filename": "image2.jpg",
      "category": "city",
      "width": 1080,
      "height": 1920,
      "orientation": "portrait",
      "mimeType": "image/png",
      "url": "/uploads/city/image2.png",
      "createdAt": "2024-01-16T14:20:00Z"
    }
  ]
}`,
  };

  return (
    <main className="min-h-screen pb-20">
      <Navigation />
      
      <div className="max-w-5xl mx-auto px-4 pt-24">
        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            API Documentation
          </h1>
          <p className="text-xl text-slate-300">
            Complete reference for the Random Image API. All endpoints are free to use without authentication.
          </p>
        </header>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">Base URL</h2>
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
            <code className="text-purple-300 text-lg">
              http://localhost:3001
            </code>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">Authentication</h2>
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
            <p className="text-green-300 text-lg">
              No authentication required! All API endpoints are publicly accessible and CORS-enabled.
            </p>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">Response Formats</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">1. Image Stream (Default)</h3>
              <p className="text-slate-300 mb-4">
                By default, the API returns the image directly as a binary stream. 
                Perfect for use in img tags, CSS backgrounds, etc.
              </p>
              <div className="bg-slate-800 rounded-xl p-4">
                <pre className="text-slate-300 text-sm overflow-x-auto">
{`// HTML
<img src="http://localhost:3001/api/image/random" alt="Random Image" />

// CSS
.hero {
  background-image: url('http://localhost:3001/api/image/random/nature');
}`}
                </pre>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white mb-3">2. JSON Response</h3>
              <p className="text-slate-300 mb-4">
                Add <code className="bg-slate-700 px-2 py-1 rounded text-purple-300">returnType=json</code> to get 
                metadata information instead of the image directly.
              </p>
              <div className="bg-slate-800 rounded-xl p-4">
                <pre className="text-slate-300 text-sm overflow-x-auto">
                  {responseExamples.json}
                </pre>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">API Endpoints</h2>
          
          <div className="space-y-10">
            {apiEndpoints.map((endpoint, index) => (
              <div 
                key={index} 
                className="bg-slate-800/30 rounded-2xl border border-slate-700 overflow-hidden"
              >
                <div className="flex flex-wrap items-center gap-3 p-6 bg-slate-800/50 border-b border-slate-700">
                  <span className={`px-4 py-2 rounded-lg font-bold text-sm ${
                    endpoint.method === 'GET' ? 'bg-green-500/20 text-green-400' :
                    'bg-blue-500/20 text-blue-400'
                  }`}>
                    {endpoint.method}
                  </span>
                  <code className="text-xl text-purple-300 font-mono">
                    {endpoint.path}
                  </code>
                </div>

                <div className="p-6">
                  <p className="text-slate-300 mb-6">{endpoint.description}</p>

                  {endpoint.parameters.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-lg font-semibold text-white mb-4">Parameters</h4>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="border-b border-slate-700">
                              <th className="pb-3 text-slate-400 font-medium">Name</th>
                              <th className="pb-3 text-slate-400 font-medium">Type</th>
                              <th className="pb-3 text-slate-400 font-medium">Description</th>
                            </tr>
                          </thead>
                          <tbody>
                            {endpoint.parameters.map((param, pIndex) => (
                              <tr key={pIndex} className="border-b border-slate-700/50">
                                <td className="py-3 text-purple-300 font-mono text-sm">{param.name}</td>
                                <td className="py-3 text-slate-400 text-sm">{param.type}</td>
                                <td className="py-3 text-slate-300 text-sm">{param.description}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 className="text-lg font-semibold text-white mb-4">Examples</h4>
                    <div className="space-y-3">
                      {endpoint.examples.map((example, eIndex) => (
                        <div key={eIndex} className="bg-slate-900/50 rounded-xl p-4">
                          <p className="text-slate-400 text-sm mb-2">{example.title}</p>
                          <code className="text-green-300 text-sm font-mono break-all">
                            {example.code}
                          </code>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">Categories</h2>
          <div className="bg-slate-800/30 rounded-2xl border border-slate-700 p-6">
            <p className="text-slate-300 mb-6">
              The API supports the following categories. Add your own images to the corresponding 
              folders in the uploads directory.
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              {['landscape', 'portrait', 'city', 'nature', 'animals', 'food', 'architecture', 'abstract'].map((cat) => (
                <span 
                  key={cat}
                  className="px-4 py-2 bg-slate-700/50 text-slate-200 rounded-lg capitalize"
                >
                  {cat}
                </span>
              ))}
            </div>
            <div className="bg-slate-800 rounded-xl p-4">
              <pre className="text-slate-300 text-sm overflow-x-auto">
                {responseExamples.categories}
              </pre>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">Resize Modes</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { name: 'cover', desc: 'Crop to cover the dimensions (default)' },
              { name: 'contain', desc: 'Fit within dimensions without cropping' },
              { name: 'fill', desc: 'Stretch to exact dimensions' },
              { name: 'inside', desc: 'Resize to be no larger than specified' },
              { name: 'outside', desc: 'Resize to be no smaller than specified' },
            ].map((mode, index) => (
              <div key={index} className="bg-slate-800/30 rounded-xl p-4 border border-slate-700">
                <code className="text-purple-300 font-mono">{mode.name}</code>
                <p className="text-slate-400 text-sm mt-1">{mode.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">Response Headers</h2>
          <div className="bg-slate-800/30 rounded-2xl border border-slate-700 p-6">
            <p className="text-slate-300 mb-4">
              When returning images, the API includes helpful response headers:
            </p>
            <div className="space-y-3">
              <div className="bg-slate-800 rounded-lg p-3">
                <code className="text-purple-300">X-Image-Id</code>
                <span className="text-slate-400 ml-3">Unique identifier for the image</span>
              </div>
              <div className="bg-slate-800 rounded-lg p-3">
                <code className="text-purple-300">X-Image-Category</code>
                <span className="text-slate-400 ml-3">Category of the image</span>
              </div>
              <div className="bg-slate-800 rounded-lg p-3">
                <code className="text-purple-300">X-Image-Orientation</code>
                <span className="text-slate-400 ml-3">landscape, portrait, or square</span>
              </div>
              <div className="bg-slate-800 rounded-lg p-3">
                <code className="text-purple-300">Cache-Control</code>
                <span className="text-slate-400 ml-3">public, max-age=31536000 (1 year)</span>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-6">Adding Your Own Images</h2>
          <div className="bg-slate-800/30 rounded-2xl border border-slate-700 p-6">
            <p className="text-slate-300 mb-4">
              Simply add images to the category folders under <code className="bg-slate-700 px-2 py-1 rounded text-purple-300">uploads/</code>.
              The directory structure should look like this:
            </p>
            <div className="bg-slate-800 rounded-xl p-4 mb-6">
              <pre className="text-slate-300 text-sm">
{`uploads/
├── landscape/
│   ├── image1.jpg
│   ├── image2.png
│   └── ...
├── portrait/
│   └── ...
├── nature/
│   └── ...
├── animals/
│   └── ...
└── ...`}
              </pre>
            </div>
            <p className="text-slate-300">
              After adding images, call <code className="bg-slate-700 px-2 py-1 rounded text-green-300">GET /api/image/refresh/metadata</code> to 
              update the metadata cache. Supported formats: JPG, PNG, GIF, WebP.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default DocsPage;
