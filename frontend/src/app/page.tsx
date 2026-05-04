import Link from 'next/link';
import Navigation from '@/components/Navigation';

const HomePage = () => {
  const features = [
    {
      icon: '⚡',
      title: 'Lightweight',
      description: 'No database required, images stored in local directories with simple metadata management',
    },
    {
      icon: '🌐',
      title: 'Cross-Origin Friendly',
      description: 'Built-in CORS support, freely callable from any website or application',
    },
    {
      icon: '🎨',
      title: 'Multiple Categories',
      description: 'Support filtering by categories like landscape, portrait, nature, animals, and more',
    },
    {
      icon: '📐',
      title: 'Size & Orientation',
      description: 'Filter images by width, height, and orientation (landscape/portrait/square)',
    },
    {
      icon: '🖼️',
      title: 'Image Processing',
      description: 'Real-time resizing and format conversion (JPEG, PNG, WebP) on demand',
    },
    {
      icon: '🔄',
      title: 'JSON or Image',
      description: 'Return either direct image stream or JSON metadata with image information',
    },
  ];

  return (
    <main className="min-h-screen">
      <Navigation />
      
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center px-4 py-2 bg-purple-500/20 rounded-full mb-8">
            <span className="text-purple-300 text-sm font-medium">v1.0.0 Now Available</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Random Image
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {' '}API
            </span>
          </h1>
          
          <p className="text-xl text-slate-300 max-w-3xl mx-auto mb-10 leading-relaxed">
            Lightweight, stable, cross-domain random image API service. 
            Perfect for placeholders, backgrounds, daily random images, and categorized wallpapers.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/preview"
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg shadow-purple-500/25"
            >
              Try Live Preview
            </Link>
            <Link
              href="/docs"
              className="px-8 py-4 bg-slate-800 text-white font-semibold rounded-xl hover:bg-slate-700 transition-all duration-300 border border-slate-700"
            >
              Read Documentation
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-slate-800/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-4">
            Quick Start
          </h2>
          <p className="text-slate-400 text-center mb-12 max-w-2xl mx-auto">
            Just a simple GET request, no authentication required
          </p>
          
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-2">Random Image</h3>
              <code className="text-sm text-purple-300 bg-slate-900 px-3 py-2 rounded-lg block overflow-x-auto">
                GET /api/image/random
              </code>
            </div>
            <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-2">By Category</h3>
              <code className="text-sm text-purple-300 bg-slate-900 px-3 py-2 rounded-lg block overflow-x-auto">
                GET /api/image/random/nature
              </code>
            </div>
            <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-2">With Filters</h3>
              <code className="text-sm text-purple-300 bg-slate-900 px-3 py-2 rounded-lg block overflow-x-auto">
                GET /api/image/random?width=800&amp;height=600
              </code>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-4">
            Why Choose RandomImageAPI?
          </h2>
          <p className="text-slate-400 text-center mb-12 max-w-2xl mx-auto">
            Built for developers who need reliable image resources without the hassle
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-slate-800/30 rounded-2xl p-6 border border-slate-700/50 hover:border-purple-500/50 transition-all duration-300 hover:bg-slate-800/50"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-slate-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-slate-800/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-4">
            Supported Categories
          </h2>
          <p className="text-slate-400 text-center mb-12 max-w-2xl mx-auto">
            Organized image categories for different use cases
          </p>
          
          <div className="flex flex-wrap justify-center gap-4">
            {['landscape', 'portrait', 'city', 'nature', 'animals', 'food', 'architecture', 'abstract'].map((category) => (
              <span
                key={category}
                className="px-6 py-3 bg-slate-800 text-slate-200 rounded-full border border-slate-700 hover:border-purple-500 hover:bg-purple-500/10 transition-all duration-300 cursor-default capitalize"
              >
                {category}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-slate-400 mb-10 max-w-2xl mx-auto">
            Start using our free random image API in your projects today. 
            No sign-up, no API keys, just simple HTTP requests.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/preview"
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300"
            >
              Try It Now
            </Link>
            <Link
              href="/docs"
              className="px-8 py-4 text-purple-300 font-semibold hover:text-purple-200 transition-all duration-300"
            >
              View API Docs →
            </Link>
          </div>
        </div>
      </section>

      <footer className="py-8 px-4 border-t border-slate-800">
        <div className="max-w-7xl mx-auto text-center text-slate-500 text-sm">
          <p>RandomImageAPI - Free, lightweight random image API service</p>
          <p className="mt-2">Built with NestJS & Next.js</p>
        </div>
      </footer>
    </main>
  );
};

export default HomePage;
