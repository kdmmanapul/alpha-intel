export default function TeamPage() {
  const teamMembers = [
    {
      id: 1,
      name: 'Alex Johnson',
      role: 'Chief Intelligence Officer',
      bio: 'With over 15 years of experience in intelligence analysis and strategic planning, Alex leads our team of expert analysts.',
      image: '/images/carousel/featured-article-1.png', // Placeholder - replace with actual team photos
    },
    {
      id: 2,
      name: 'Sarah Chen',
      role: 'Senior Research Analyst',
      bio: 'Specializing in geopolitical analysis and market intelligence, Sarah brings deep expertise in global trends and forecasting.',
      image: '/images/carousel/featured-article-2.png',
    },
    {
      id: 3,
      name: 'Michael Rodriguez',
      role: 'Technology Intelligence Lead',
      bio: 'Michael focuses on emerging technologies, cybersecurity threats, and their impact on global markets and security.',
      image: '/images/carousel/featured-article-3.png',
    },
    {
      id: 4,
      name: 'Emily Watson',
      role: 'Financial Intelligence Analyst',
      bio: 'Emily provides comprehensive analysis of financial markets, economic trends, and investment intelligence.',
      image: '/images/carousel/featured-article-1.png',
    },
    {
      id: 5,
      name: 'David Kim',
      role: 'Data Science Director',
      bio: 'David leverages advanced data analytics and machine learning to uncover insights from complex datasets.',
      image: '/images/carousel/featured-article-2.png',
    },
    {
      id: 6,
      name: 'Lisa Anderson',
      role: 'Content Strategy Lead',
      bio: 'Lisa oversees our content strategy, ensuring that complex intelligence is communicated clearly and effectively.',
      image: '/images/carousel/featured-article-3.png',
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
          Meet The Team
        </h1>
        <p
          className="text-[#9CA3AF] mb-8 text-sm lg:text-base max-w-3xl"
          style={{
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            fontWeight: 400,
            lineHeight: '1.5em',
          }}
        >
          Our team of expert analysts and intelligence professionals work around the clock to bring you the most accurate and timely information. Get to know the people behind Alpha Intel.
        </p>

        {/* Team Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {teamMembers.map((member) => (
            <div
              key={member.id}
              className="rounded-[10px] p-6 overflow-hidden"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(15px)',
              }}
            >
              <div
                className="rounded-[10px] mb-4 overflow-hidden h-[200px] w-full"
                style={{
                  backgroundColor: '#2D2D2D',
                  position: 'relative',
                }}
              >
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3
                className="text-white mb-1 text-xl"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 700,
                  lineHeight: '1.2em',
                }}
              >
                {member.name}
              </h3>
              <p
                className="text-[#BED8C2] mb-3 text-sm"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 500,
                  lineHeight: '1.43em',
                  textShadow: '0px 1px 3px 1px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)',
                }}
              >
                {member.role}
              </p>
              <p
                className="text-[#9CA3AF] text-sm leading-relaxed"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 400,
                  fontSize: '14px',
                  lineHeight: '1.6em',
                }}
              >
                {member.bio}
              </p>
            </div>
          ))}
        </div>

        {/* Join Our Team Section */}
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
            Interested in Joining Our Team?
          </h2>
          <p
            className="text-[#9CA3AF] mb-6 text-sm lg:text-base max-w-2xl mx-auto"
            style={{
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 400,
              lineHeight: '1.6em',
            }}
          >
            We&apos;re always looking for talented individuals passionate about intelligence, analysis, and delivering actionable insights. If you&apos;re interested in joining our team, please reach out to us.
          </p>
          <a
            href="/contact"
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
        </div>
      </div>
    </div>
  );
}

