import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white py-20 px-6">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Welcome to Alpha Intel
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-100">
            Your trusted source for intelligence, analysis, and insights
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/media"
              className="px-6 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Explore Media
            </Link>
            <Link
              href="/register"
              className="px-6 py-3 border-2 border-white text-white rounded-lg font-semibold hover:bg-white/10 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-6">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900 dark:text-white">
            What We Offer
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-md">
              <div className="text-4xl mb-4">📰</div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                Latest Media
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Stay updated with the latest news, articles, and media coverage from around the world.
              </p>
            </div>
            <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-md">
              <div className="text-4xl mb-4">✍️</div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                Expert Blogs
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                In-depth analysis and insights from industry experts and intelligence professionals.
              </p>
            </div>
            <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-md">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                Intelligence Reports
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Comprehensive reports and analysis to help you make informed decisions.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
