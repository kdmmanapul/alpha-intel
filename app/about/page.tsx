export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 px-6">
      <div className="container mx-auto max-w-4xl">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-6">
          About Alpha Intel
        </h1>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-8 space-y-4 text-gray-700 dark:text-gray-300">
          <p className="text-lg leading-relaxed">
            Alpha Intel is your trusted source for intelligence, analysis, and insights.
            We provide comprehensive coverage of global events, market trends, and
            geopolitical developments.
          </p>
          <p className="text-lg leading-relaxed">
            Our team of expert analysts and intelligence professionals work around
            the clock to bring you the most accurate and timely information.
          </p>
        </div>
      </div>
    </div>
  );
}

