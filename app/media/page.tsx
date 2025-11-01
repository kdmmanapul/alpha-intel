import Link from 'next/link';

// Mock data - replace with actual data source
const mediaItems = [
  {
    id: 1,
    title: 'Global Economic Outlook 2024',
    excerpt: 'An in-depth analysis of the global economic trends and predictions for 2024...',
    author: 'John Smith',
    date: '2024-01-15',
    category: 'Economics',
    image: '📈',
  },
  {
    id: 2,
    title: 'Technology Sector Analysis',
    excerpt: 'Exploring the latest developments in the technology sector and their implications...',
    author: 'Sarah Johnson',
    date: '2024-01-14',
    category: 'Technology',
    image: '💻',
  },
  {
    id: 3,
    title: 'Geopolitical Intelligence Report',
    excerpt: 'Comprehensive report on current geopolitical tensions and their global impact...',
    author: 'Michael Chen',
    date: '2024-01-13',
    category: 'Geopolitics',
    image: '🌍',
  },
  {
    id: 4,
    title: 'Market Trends and Predictions',
    excerpt: 'Understanding current market dynamics and forecasting future trends...',
    author: 'Emily Davis',
    date: '2024-01-12',
    category: 'Finance',
    image: '📊',
  },
  {
    id: 5,
    title: 'Cybersecurity Threats Landscape',
    excerpt: 'An overview of emerging cybersecurity threats and best practices...',
    author: 'Robert Wilson',
    date: '2024-01-11',
    category: 'Security',
    image: '🔒',
  },
  {
    id: 6,
    title: 'Climate Intelligence Insights',
    excerpt: 'Analyzing climate data and its impact on global policies and economies...',
    author: 'Lisa Anderson',
    date: '2024-01-10',
    category: 'Environment',
    image: '🌱',
  },
];

export default function MediaPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 px-6">
      <div className="container mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Media & Blogs
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Stay informed with our latest articles, reports, and insights
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
            All
          </button>
          <button className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-700">
            Economics
          </button>
          <button className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-700">
            Technology
          </button>
          <button className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-700">
            Geopolitics
          </button>
          <button className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-700">
            Finance
          </button>
        </div>

        {/* Media Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mediaItems.map((item) => (
            <Link
              key={item.id}
              href={`/media/${item.id}`}
              className="bg-white dark:bg-gray-900 rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden"
            >
              <div className="p-6">
                <div className="text-5xl mb-4">{item.image}</div>
                <div className="mb-2">
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                    {item.category}
                  </span>
                </div>
                <h2 className="text-xl font-bold mb-2 text-gray-900 dark:text-white line-clamp-2">
                  {item.title}
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                  {item.excerpt}
                </p>
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-500">
                  <span>{item.author}</span>
                  <span>{new Date(item.date).toLocaleDateString()}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Load More */}
        <div className="mt-8 text-center">
          <button className="px-6 py-3 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors">
            Load More
          </button>
        </div>
      </div>
    </div>
  );
}

