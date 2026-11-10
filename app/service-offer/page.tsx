export default function ServicesPage() {
  const services = [
    {
      id: 1,
      title: 'Intelligence Reports',
      description: 'Comprehensive analysis reports on global events, market trends, and geopolitical developments. Get access to detailed intelligence briefings prepared by our expert analysts.',
      features: [
        'Weekly intelligence briefings',
        'Market trend analysis',
        'Geopolitical risk assessment',
        'Custom report requests',
      ],
      icon: '📊',
    },
    {
      id: 2,
      title: 'Real-Time News & Updates',
      description: 'Stay informed with breaking news, real-time updates, and in-depth coverage of critical events happening around the world.',
      features: [
        'Breaking news alerts',
        '24/7 news coverage',
        'Multiple category filters',
        'Trending articles',
      ],
      icon: '📰',
    },
    {
      id: 3,
      title: 'Market Analysis',
      description: 'Expert market analysis covering crypto, stocks, commodities, and global financial markets with actionable insights.',
      features: [
        'Crypto market analysis',
        'Stock market insights',
        'Commodity trends',
        'Forecasting models',
      ],
      icon: '📈',
    },
    {
      id: 4,
      title: 'Research & Analytics',
      description: 'Deep-dive research reports and analytics on various topics including technology, regulation, and emerging trends.',
      features: [
        'In-depth research reports',
        'Data visualization',
        'Trend analysis',
        'Industry insights',
      ],
      icon: '🔬',
    },
    {
      id: 5,
      title: 'Educational Content',
      description: 'Learn from our educational courses and content designed to help you understand complex topics in intelligence and analysis.',
      features: [
        'Expert-led courses',
        'Educational articles',
        'Video content',
        'Interactive learning',
      ],
      icon: '🎓',
    },
    {
      id: 6,
      title: 'Custom Intelligence Solutions',
      description: 'Tailored intelligence solutions for businesses and organizations requiring specialized analysis and reporting.',
      features: [
        'Custom analysis',
        'Dedicated support',
        'Bespoke reporting',
        'Consultation services',
      ],
      icon: '🎯',
    },
  ];

  return (
    <div 
      className="min-h-screen lg:p-[30px]"
      style={{ backgroundColor: '#141614' }}
    >
      <div className="container mx-auto max-w-7xl px-5 lg:px-0 py-8 lg:py-12">
        <h1
          className="text-white mb-2 text-3xl lg:text-4xl"
          style={{
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            fontWeight: 700,
            lineHeight: '1.2em',
          }}
        >
          Our Services
        </h1>
        <p
          className="text-[#9CA3AF] mb-8 text-sm lg:text-base max-w-3xl"
          style={{
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            fontWeight: 400,
            lineHeight: '1.5em',
          }}
        >
          Alpha Intel offers a comprehensive suite of intelligence, analysis, and insights services designed to keep you informed and ahead of the curve.
        </p>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {services.map((service) => (
            <div
              key={service.id}
              className="rounded-[10px] p-6 overflow-hidden"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(15px)',
              }}
            >
              <div className="text-4xl mb-4">{service.icon}</div>
              <h3
                className="text-white mb-3 text-xl"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 700,
                  lineHeight: '1.2em',
                }}
              >
                {service.title}
              </h3>
              <p
                className="text-[#9CA3AF] mb-4 text-sm leading-relaxed"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 400,
                  fontSize: '14px',
                  lineHeight: '1.6em',
                }}
              >
                {service.description}
              </p>
              <ul className="space-y-2">
                {service.features.map((feature, index) => (
                  <li
                    key={index}
                    className="flex items-start text-[#BED8C2] text-sm"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 400,
                      lineHeight: '1.6em',
                    }}
                  >
                    <span className="mr-2 text-[#77BC02]">•</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Call to Action Section */}
        <div
          className="mt-12 rounded-[10px] p-6 lg:p-8 text-center"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(15px)',
          }}
        >
          <h2
            className="text-white mb-4 text-2xl lg:text-3xl"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 700,
              lineHeight: '1.2em',
            }}
          >
            Need Custom Solutions?
          </h2>
          <p
            className="text-[#9CA3AF] mb-6 text-sm lg:text-base max-w-2xl mx-auto"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 400,
              lineHeight: '1.6em',
            }}
          >
            Our team can create tailored intelligence solutions to meet your specific needs. Whether you&apos;re a business, organization, or individual, we&apos;re here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/contact-us"
              className="inline-block px-6 py-3 rounded-[10px] font-semibold transition-all hover:opacity-90"
              style={{
                background: 'linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)',
                color: '#090B09',
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontSize: '16px',
                lineHeight: '1.5em',
                fontWeight: 500,
                textDecoration: 'none',
              }}
            >
              Contact Us
            </a>
            <a
              href="/about"
              className="inline-block px-6 py-3 rounded-[10px] font-semibold transition-all hover:opacity-80"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.11)',
                backdropFilter: 'blur(23px)',
                border: '1px solid',
                borderImage: 'linear-gradient(153deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 80%), linear-gradient(-34deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 17%) 1',
                color: '#F3F4F6',
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontSize: '16px',
                lineHeight: '1.5em',
                fontWeight: 500,
                textDecoration: 'none',
              }}
            >
              Learn More
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

