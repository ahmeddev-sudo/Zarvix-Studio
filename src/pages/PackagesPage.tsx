import React, { useEffect } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  usePublicPackages,
  usePublicServices,
  useSiteSettings,
  useStudio,
} from '../context/StudioContext';
import { ServiceIcon } from '../components/ServiceIcon';

export const PackagesPage: React.FC = () => {
  const { navigate } = useStudio();
  const settings = useSiteSettings();
  const packages = usePublicPackages();
  const services = usePublicServices();

  useEffect(() => {
    document.title = `Packages & Services | ${settings?.agencyName || 'ZARVIX STUDIO'}`;
  }, [settings?.agencyName]);

  return (
    <main className="relative z-10">
      {/* Dark Header Band */}
      <section className="border-b border-white/10 bg-[#020305]/85 py-14 text-white backdrop-blur-sm sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#009DFF]">
              PACKAGES & PRICING
            </p>
            <h1 className="text-balance font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Packages Designed to Launch & Scale Your Brand
            </h1>
            <p className="text-sm leading-relaxed text-[#DCE5EF]/80 sm:text-base">
              Pick a curated ZARVIX STUDIO package or request a custom scope built around your exact goals.
            </p>
          </div>
        </div>
      </section>

      {/* Light Band: Packages Grid (2 per row on mobile) */}
      <section className="bg-[#F4F8FC] py-14 text-[#0A1322] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-2.5 sm:gap-6 lg:grid-cols-4">
            {packages.map((pkg) => (
              <article
                key={pkg.id}
                className={`flex flex-col justify-between rounded-2xl border p-3 transition-all duration-200 sm:p-6 ${
                  pkg.popular
                    ? 'border-[#008CFF] bg-white shadow-[0_12px_36px_rgba(0,140,255,0.14)] ring-1 ring-[#008CFF]/30'
                    : 'border-slate-200 bg-white shadow-sm hover:border-[#008CFF]/60'
                }`}
              >
                <div className="space-y-2.5 sm:space-y-4">
                  <div className="flex items-start justify-between gap-1">
                    <h2 className="font-display text-sm font-semibold text-[#0A1322] sm:text-xl">
                      {pkg.name}
                    </h2>
                    {pkg.popular && (
                      <span className="shrink-0 text-[10px] font-semibold text-[#008CFF] sm:text-xs">
                        Popular
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="font-display text-xl font-bold text-[#0A1322] tabular-nums sm:text-3xl">
                      {pkg.priceLabel}
                    </div>
                    {pkg.billingNote && (
                      <p className="text-[10px] text-slate-500 sm:text-xs">{pkg.billingNote}</p>
                    )}
                  </div>

                  <p className="text-[11px] leading-snug text-slate-600 sm:text-sm">
                    {pkg.subtitle}
                  </p>

                  <ul className="space-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-700 sm:text-xs">
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-1.5">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#008CFF]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/contact?service=${encodeURIComponent(pkg.name)}`)}
                  className={`mt-4 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:mt-6 sm:min-h-[44px] sm:text-sm ${
                    pkg.popular
                      ? 'bg-[#008CFF] text-white hover:bg-[#009DFF]'
                      : 'bg-[#0A1322] text-white hover:bg-[#008CFF]'
                  }`}
                >
                  <span>{pkg.ctaText || 'Select Package'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Band: All Individual Services (2 per row on mobile) */}
      <section className="border-t border-white/10 bg-[#05080D]/90 py-14 text-white backdrop-blur-sm sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#009DFF]">CAPABILITIES</p>
            <h2 className="font-display text-2xl font-semibold text-white sm:text-4xl">
              {settings?.servicesHeading || 'Core Studio Services'}
            </h2>
            <p className="text-sm text-[#DCE5EF]/80 sm:text-base">
              {settings?.servicesSubtitle ||
                'Digital solutions designed to make your brand impossible to ignore.'}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-6 lg:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#020305] p-3 transition-colors hover:border-[#008CFF]/60 sm:p-6"
              >
                <div className="space-y-2.5 sm:space-y-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#008CFF]/35 bg-[#071426] sm:h-11 sm:w-11">
                    <ServiceIcon name={service.iconName} />
                  </div>
                  <h3 className="font-display text-xs font-semibold text-white sm:text-xl">
                    {service.title}
                  </h3>
                  <p className="line-clamp-3 text-[11px] leading-relaxed text-[#DCE5EF]/80 sm:text-sm">
                    {service.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/contact?service=${encodeURIComponent(service.title)}`)}
                  className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#009DFF] hover:text-[#BFEAFF] sm:mt-5 sm:text-sm"
                >
                  <span>Inquire Now</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
