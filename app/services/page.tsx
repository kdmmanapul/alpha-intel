'use client';

import Image from 'next/image';
import { useModal } from '@/app/components/modal/ModalProvider';
import ServiceContactModal from '@/app/components/modal/ServiceContactModal';

export default function ServicesPage() {
  const { openModal, closeModal } = useModal();
  return (
    <>
      <style jsx>{`
        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes pulse-slow {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
        .animate-header {
          animation: fadeSlideUp 0.5s ease-out forwards;
        }
        .animate-card-1 {
          animation: fadeSlideUp 0.5s ease-out forwards;
          animation-delay: 100ms;
        }
        .animate-card-2 {
          animation: fadeSlideUp 0.5s ease-out forwards;
          animation-delay: 200ms;
        }
        .grid-bg {
          background-image: radial-gradient(circle at 2px 2px, rgba(190, 242, 100, 0.05) 1px, transparent 0);
          background-size: 40px 40px;
        }
        .radial-glow {
          background: radial-gradient(circle at center, rgba(190, 242, 100, 0.15) 0%, transparent 70%);
        }
        .cta-button-glow {
          box-shadow: 0 0 20px rgba(190, 242, 100, 0.3);
          border: 1px solid rgba(190, 242, 100, 0.5);
        }
        .cta-button-glow:hover {
          box-shadow: 0 0 30px rgba(190, 242, 100, 0.5);
          background-color: #bef264;
          color: #000;
        }
        .pulse-ring-outer {
          animation: pulse-slow 4s infinite;
        }
        .pulse-ring-inner {
          animation: pulse-slow 3s infinite;
        }
      `}</style>

      <div className="bg-[#0a0a0a] text-slate-100 min-h-screen overflow-x-hidden">
        {/* Header */}
        <header className="relative pt-24 pb-16 px-6 text-center overflow-hidden">
          <div className="absolute inset-0 radial-glow pointer-events-none opacity-20" />
          <div className="max-w-4xl mx-auto animate-header" style={{ opacity: 0 }}>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
              Services
            </h1>
            <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">
              Comprehensive solutions to help your business grow and succeed in a digital-first world.
            </p>
          </div>
        </header>

        {/* Main Content */}
        <main className="grid-bg min-h-screen">
          <div className="max-w-7xl mx-auto px-6 space-y-12 pb-24">

            {/* Marketing Section */}
            <section
              className="animate-card-1 group relative overflow-hidden bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-3xl"
              style={{ opacity: 0 }}
            >
              <div className="grid lg:grid-cols-2 gap-8 lg:gap-0 items-stretch">
                {/* Content */}
                <div className="p-8 md:p-12 lg:p-16 flex flex-col justify-center order-2 lg:order-1">
                  <div className="mb-6 inline-flex p-3 bg-zinc-800 rounded-xl w-fit">
                    <svg className="text-[#bef264]" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                      <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                      <line x1="12" y1="22.08" x2="12" y2="12"/>
                    </svg>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-2">Marketing</h2>
                  <h3 className="text-[#bef264] font-semibold text-lg mb-6 uppercase tracking-wider">Strategic Marketing Solutions</h3>
                  <p className="text-zinc-400 text-lg leading-relaxed mb-8">
                    Elevate your brand with data-driven marketing strategies that deliver measurable results. From digital campaigns to brand positioning, we help you reach your target audience effectively.
                  </p>

                  {/* Features Grid */}
                  <div className="grid sm:grid-cols-2 gap-6 mb-10">
                    <div className="flex gap-4">
                      <svg className="text-[#bef264] mt-1 shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                        <polyline points="22 4 12 14.01 9 11.01"/>
                      </svg>
                      <div>
                        <h4 className="font-bold">Digital Marketing</h4>
                        <p className="text-sm text-zinc-500">SEO, SEM, social media, and content campaigns</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <svg className="text-[#bef264] mt-1 shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                        <polyline points="22 4 12 14.01 9 11.01"/>
                      </svg>
                      <div>
                        <h4 className="font-bold">Brand Strategy</h4>
                        <p className="text-sm text-zinc-500">Brand identity, positioning, and messaging</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <svg className="text-[#bef264] mt-1 shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                        <polyline points="22 4 12 14.01 9 11.01"/>
                      </svg>
                      <div>
                        <h4 className="font-bold">Growth Marketing</h4>
                        <p className="text-sm text-zinc-500">Performance marketing and conversion optimization</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <svg className="text-[#bef264] mt-1 shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                        <polyline points="22 4 12 14.01 9 11.01"/>
                      </svg>
                      <div>
                        <h4 className="font-bold">Analytics &amp; Reporting</h4>
                        <p className="text-sm text-zinc-500">Data-driven insights and ROI tracking</p>
                      </div>
                    </div>
                  </div>

                  {/* CTA */}
                  <div>
                    <button
                      onClick={() => openModal({
                        component: <ServiceContactModal onClose={closeModal} serviceType="marketing" />,
                        maxWidth: "440px",
                      })}
                      className="cta-button-glow inline-flex items-center gap-2 px-8 py-4 bg-[#bef264] text-black font-bold rounded-full transition-all duration-300 transform hover:scale-105 active:scale-95 uppercase tracking-tighter text-sm md:text-base"
                    >
                      Lets get your brand known
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"/>
                        <polyline points="12 5 19 12 12 19"/>
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Image Side */}
                <div className="relative min-h-[400px] lg:min-h-full order-1 lg:order-2 overflow-hidden">
                  <div className="absolute inset-0 radial-glow opacity-30" />
                  <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDMjEhTZ7JmcOGWAxP2Dt0npnsNYv-QgwHopEzUCnX4YsqCzzHylS-H7UPlIpIEls5AsBhOvE8Mbwt0oF5UJ2Jt2S-04cFW40VeaeGi7NzEta05s3JhyL_Iqi1wCcOlgNz4ffo8LmitAhkwS8SH2HE9ME9nGMMTiB0na1pmU5V1ew8qy17AiCGJuoeVdMjclpjdiD2CpuN5wbhpxaBpQfMaDdAig-P0T79otMaJIfE3XF4FwYx_a4tRb6a_uT9z3yOoTONN3GS06JwW"
                    alt="Digital Marketing Network Visualization"
                    fill
                    className="object-cover mix-blend-overlay opacity-60"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-l from-[#0a0a0a] via-transparent opacity-90 lg:opacity-100"
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="pulse-ring-outer w-64 h-64 border border-[#bef264]/20 rounded-full flex items-center justify-center">
                      <div className="pulse-ring-inner w-48 h-48 border border-[#bef264]/40 rounded-full flex items-center justify-center">
                        <div className="w-32 h-32 bg-[#bef264]/10 rounded-full blur-xl" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Software Section */}
            <section
              className="animate-card-2 group relative overflow-hidden bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-3xl"
              style={{ opacity: 0 }}
            >
              <div className="grid lg:grid-cols-2 gap-8 lg:gap-0 items-stretch">
                {/* Image Side */}
                <div className="relative min-h-[400px] lg:min-h-full overflow-hidden">
                  <div className="absolute inset-0 radial-glow opacity-30" />
                  <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuD_vEIp1GYQ_do4JF_e6lVVWYbUpR-eQpp7yNCxQKShdA_OzPHdzXlaEq6NJWuuBcP1PqGNDsvYqgWhVz91cgJAmEGq1j20HY51mrZYl1mwVSSFler_T9WAc21MV__b_5awpq9A7LY5sU1MBu6SvIqmCnahlkpa5sCX9ogLAjr36Q1bsm1Uxgo6NobJyXuzo_5I_oUfYkQUAMRpSNLx0A3A92jRHvzMK2p1rq26sIboj4WwxkYx6widkfhtqd9h4Mu1cYlFQdEkC6YV"
                    alt="Futuristic Code and AI Node Visualization"
                    fill
                    className="object-cover mix-blend-overlay opacity-60"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#0a0a0a] via-transparent opacity-90 lg:opacity-100"
                  />
                  <div className="absolute inset-0 flex items-center justify-center p-12 opacity-20 select-none pointer-events-none">
                    <pre className="text-[10px] text-[#bef264] font-mono leading-tight">
                      <code>{`function initializeSystem() {
    const core = new NeuralEngine();
    core.connect('cloud_node_01');
    return core.optimize();
}
// Processing complex data...
// Scaling architecture...`}</code>
                    </pre>
                  </div>
                </div>

                {/* Content */}
                <div className="p-8 md:p-12 lg:p-16 flex flex-col justify-center">
                  <div className="mb-6 inline-flex p-3 bg-zinc-800 rounded-xl w-fit">
                    <svg className="text-[#bef264]" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="16 18 22 12 16 6"/>
                      <polyline points="8 6 2 12 8 18"/>
                    </svg>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-2">Software</h2>
                  <h3 className="text-[#bef264] font-semibold text-lg mb-6 uppercase tracking-wider">Custom Software Development</h3>
                  <p className="text-zinc-400 text-lg leading-relaxed mb-8">
                    Transform your ideas into powerful software solutions. We build scalable, secure, and user-friendly applications tailored to your business needs.
                  </p>

                  {/* Features Grid */}
                  <div className="grid sm:grid-cols-2 gap-6 mb-10">
                    <div className="flex gap-4">
                      <svg className="text-[#bef264] mt-1 shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                        <polyline points="22 4 12 14.01 9 11.01"/>
                      </svg>
                      <div>
                        <h4 className="font-bold">Web Development</h4>
                        <p className="text-sm text-zinc-500">Modern web applications with cutting-edge technologies</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <svg className="text-[#bef264] mt-1 shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                        <polyline points="22 4 12 14.01 9 11.01"/>
                      </svg>
                      <div>
                        <h4 className="font-bold">Mobile Apps</h4>
                        <p className="text-sm text-zinc-500">Native and cross-platform mobile applications</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <svg className="text-[#bef264] mt-1 shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                        <polyline points="22 4 12 14.01 9 11.01"/>
                      </svg>
                      <div>
                        <h4 className="font-bold">API Development</h4>
                        <p className="text-sm text-zinc-500">Robust APIs and backend infrastructure</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <svg className="text-[#bef264] mt-1 shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                        <polyline points="22 4 12 14.01 9 11.01"/>
                      </svg>
                      <div>
                        <h4 className="font-bold">Cloud Solutions</h4>
                        <p className="text-sm text-zinc-500">Scalable cloud architecture and deployment</p>
                      </div>
                    </div>
                  </div>

                  {/* CTA */}
                  <div>
                    <button
                      onClick={() => openModal({
                        component: <ServiceContactModal onClose={closeModal} serviceType="software" />,
                        maxWidth: "440px",
                      })}
                      className="cta-button-glow inline-flex items-center gap-2 px-8 py-4 bg-[#bef264] text-black font-bold rounded-full transition-all duration-300 transform hover:scale-105 active:scale-95 uppercase tracking-tighter text-sm md:text-base"
                    >
                      Lets start building your dream
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/>
                        <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>
                        <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/>
                        <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </section>

          </div>
        </main>
      </div>
    </>
  );
}
