import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {
  usePublicPackages,
  usePublicServices,
  useSiteSettings,
  useStudio,
} from '../context/StudioContext';
import {
  safeUrl,
  validateInquiryPayload,
  type InquiryFormPayload,
} from '../utils/studioLogic';

interface ContactSectionProps {
  preselectedService?: string;
  variant?: 'light' | 'dark';
}

const BUDGET_OPTIONS = [
  'Under $1,000',
  '$1,000 – $2,500',
  '$2,500 – $5,000',
  '$5,000 – $10,000',
  '$10,000+',
];

const TIMELINE_OPTIONS = [
  'Immediately',
  'Within 2 weeks',
  'Within 1 month',
  '1 – 3 months',
  'Flexible',
];

export const ContactSection: React.FC<ContactSectionProps> = ({
  preselectedService,
  variant = 'light',
}) => {
  const { currentSearch } = useStudio();
  const settings = useSiteSettings();
  const services = usePublicServices();
  const packages = usePublicPackages();

  const queryService = useMemo(() => {
    const params = new URLSearchParams(currentSearch);
    return params.get('service') || undefined;
  }, [currentSearch]);

  const initialService =
    preselectedService || queryService || services[0]?.title || 'Website Design & Development';

  const [form, setForm] = useState<InquiryFormPayload>({
    fullName: '',
    email: '',
    phone: '',
    serviceRequired: initialService,
    estimatedBudget: '$2,500 – $5,000',
    startTimeline: 'Within 2 weeks',
    description: '',
  });

  useEffect(() => {
    const target = preselectedService || queryService;
    if (target) {
      setForm((prev) => ({ ...prev, serviceRequired: target }));
    } else if (services.length > 0 && !form.serviceRequired) {
      setForm((prev) => ({ ...prev, serviceRequired: services[0].title }));
    }
  }, [preselectedService, queryService, services]);

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof InquiryFormPayload, string>>>(
    {}
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error';
    message: string;
    whatsappDispatchUrl?: string;
  } | null>(null);

  const handleChange = (field: keyof InquiryFormPayload, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitStatus) setSubmitStatus(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateInquiryPayload(form);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setSubmitStatus({
        type: 'error',
        message: 'Please review and complete all required fields.',
      });
      return;
    }

    setSubmitting(true);
    setSubmitStatus(null);
    setFieldErrors({});

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as {
        message?: string;
        whatsappDispatchUrl?: string;
        error?: string;
        errors?: Partial<Record<keyof InquiryFormPayload, string>>;
      };

      if (!res.ok) {
        if (data.errors) setFieldErrors(data.errors);
        setSubmitStatus({
          type: 'error',
          message: data.error || 'Unable to submit inquiry. Please try again.',
        });
        return;
      }

      setSubmitStatus({
        type: 'success',
        message:
          data.message ||
          'Inquiry saved! Website notification sent & WhatsApp alert ready.',
        whatsappDispatchUrl: data.whatsappDispatchUrl,
      });

      setForm({
        fullName: '',
        email: '',
        phone: '',
        serviceRequired: services[0]?.title || 'Website Design & Development',
        estimatedBudget: '$2,500 – $5,000',
        startTimeline: 'Within 2 weeks',
        description: '',
      });
    } catch {
      setSubmitStatus({
        type: 'error',
        message: 'Network error while sending inquiry. Please try WhatsApp or email directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const physicalAddress = settings?.physicalAddress?.trim();
  const isLight = variant === 'light';

  const sectionCls = isLight
    ? 'relative z-10 border-t border-slate-200 bg-[#F4F8FC] text-[#0A1322] py-16 sm:py-24'
    : 'relative z-10 border-t border-white/10 bg-[#05080D]/88 text-white py-16 sm:py-24 backdrop-blur-sm';

  const headingCls = isLight ? 'text-[#0A1322]' : 'text-white';
  const bodyCls = isLight ? 'text-slate-600' : 'text-[#DCE5EF]/80';
  const cardCls = isLight
    ? 'border-slate-200/90 bg-white text-[#0A1322] shadow-sm'
    : 'border-white/10 bg-[#020305]/85 text-white';
  const inputCls = isLight
    ? 'min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A1322] placeholder-slate-400 transition-colors focus:border-[#008CFF] focus:outline-none focus:ring-1 focus:ring-[#008CFF]'
    : 'min-h-[44px] w-full rounded-lg border border-white/15 bg-[#020305]/90 px-3.5 py-2.5 text-sm text-white placeholder-[#DCE5EF]/40 transition-colors focus:border-[#008CFF] focus:outline-none focus:ring-1 focus:ring-[#008CFF]';
  const labelCls = isLight
    ? 'mb-1.5 block text-xs sm:text-sm font-medium text-slate-700'
    : 'mb-1.5 block text-xs sm:text-sm font-medium text-[#DCE5EF]';

  // Ensure custom preselected service/package/UI kit is always selectable
  const allOptions = useMemo(() => {
    const known = new Set([
      ...services.map((s) => s.title),
      ...packages.map((p) => p.name),
    ]);
    return {
      hasCustom: Boolean(form.serviceRequired && !known.has(form.serviceRequired)),
    };
  }, [services, packages, form.serviceRequired]);

  return (
    <section id="contact" className={sectionCls} aria-labelledby="contact-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Direct Channels & Availability */}
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#008CFF]">BOOK A PROJECT</p>
              <h2
                id="contact-heading"
                className={`text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl ${headingCls}`}
              >
                {settings?.contactHeading || "Let's Build Something Great Together."}
              </h2>
              <p className={`max-w-lg text-sm leading-relaxed sm:text-base ${bodyCls}`}>
                {settings?.contactSubtitle ||
                  'Have an idea or a project in mind? Tell us about it. Every submission notifies our studio website & opens an instant WhatsApp dispatch.'}
              </p>
            </div>

            <div className={`space-y-3 border-t pt-5 ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
              <a
                href={safeUrl(settings?.whatsappLink || 'https://wa.me/923034676708')}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex min-h-[54px] items-center justify-between rounded-xl border px-4 py-3 transition-all duration-150 ${
                  isLight
                    ? 'border-[#008CFF]/35 bg-[#EBF5FF] text-[#0A1322] hover:border-[#008CFF] hover:bg-[#DFF0FF]'
                    : 'border-[#008CFF]/35 bg-[#071426]/65 text-white hover:border-[#009DFF] hover:bg-[#071426]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <MessageCircle className="h-5 w-5 text-[#008CFF]" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold">Chat on WhatsApp</div>
                    <div className={`text-xs tabular-nums ${bodyCls}`}>
                      {settings?.whatsappNumber || '+92 303 4676708'}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#008CFF]">Open WhatsApp</span>
              </a>

              <a
                href={safeUrl(`tel:${(settings?.phone || '+923034676708').replace(/\s+/g, '')}`)}
                className={`flex min-h-[54px] items-center justify-between rounded-xl border px-4 py-3 transition-all duration-150 hover:border-[#008CFF]/60 ${cardCls}`}
              >
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-[#008CFF]" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold">Direct Call</div>
                    <div className={`text-xs tabular-nums ${bodyCls}`}>
                      {settings?.phone || '+92 303 4676708'}
                    </div>
                  </div>
                </div>
                <span className={`text-xs font-medium ${bodyCls}`}>Call Now</span>
              </a>

              <a
                href={safeUrl(`mailto:${settings?.email || 'zarvixstudio1@gmail.com'}`)}
                className={`flex min-h-[54px] items-center justify-between rounded-xl border px-4 py-3 transition-all duration-150 hover:border-[#008CFF]/60 ${cardCls}`}
              >
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-[#008CFF]" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold">Email Studio</div>
                    <div className={`text-xs break-all ${bodyCls}`}>
                      {settings?.email || 'zarvixstudio1@gmail.com'}
                    </div>
                  </div>
                </div>
                <span className={`text-xs font-medium ${bodyCls}`}>Send Email</span>
              </a>
            </div>

            <div className={`rounded-xl border p-5 space-y-2.5 ${cardCls}`}>
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Clock className="h-4 w-4 text-[#008CFF]" aria-hidden="true" />
                <span>Working Hours</span>
              </div>
              <p className={`text-sm ${bodyCls}`}>
                {settings?.workingDays || '7 Days a Week'} —{' '}
                <span className={`tabular-nums font-medium ${headingCls}`}>
                  {settings?.openingTime || '10:00 AM'} to {settings?.closingTime || '2:00 AM'}
                </span>
              </p>
              <p className="text-xs text-slate-500">
                {settings?.timezoneLabel || 'Pakistan Standard Time (PKT)'}
              </p>

              {physicalAddress && (
                <div
                  className={`flex items-start gap-2.5 border-t pt-3 text-sm ${
                    isLight ? 'border-slate-200 text-slate-700' : 'border-white/10 text-[#DCE5EF]/85'
                  }`}
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#008CFF]" aria-hidden="true" />
                  <span>{physicalAddress}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Validated Backend Project Inquiry Form */}
          <div className="lg:col-span-7">
            <div className={`rounded-2xl border p-5 sm:p-8 ${cardCls}`}>
              {settings?.contactFormEnabled === false ? (
                <div className="py-12 text-center space-y-3">
                  <p className="font-display text-xl font-semibold">Direct Inquiries Only</p>
                  <p className={`text-sm ${bodyCls}`}>
                    The web form is currently paused. Please reach out directly via WhatsApp or email.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inq-name" className={labelCls}>
                        Full Name <span className="text-[#008CFF]">*</span>
                      </label>
                      <input
                        id="inq-name"
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => handleChange('fullName', e.target.value)}
                        placeholder="Your full name"
                        className={inputCls}
                      />
                      {fieldErrors.fullName && (
                        <p className="mt-1 text-xs text-red-500">{fieldErrors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="inq-email" className={labelCls}>
                        Email Address <span className="text-[#008CFF]">*</span>
                      </label>
                      <input
                        id="inq-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        placeholder="you@company.com"
                        className={inputCls}
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-xs text-red-500">{fieldErrors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inq-phone" className={labelCls}>
                        Phone / WhatsApp Number <span className="text-[#008CFF]">*</span>
                      </label>
                      <input
                        id="inq-phone"
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        placeholder="+92 300 0000000"
                        className={inputCls}
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1 text-xs text-red-500">{fieldErrors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="inq-service" className={labelCls}>
                        Service or Package <span className="text-[#008CFF]">*</span>
                      </label>
                      <select
                        id="inq-service"
                        value={form.serviceRequired}
                        onChange={(e) => handleChange('serviceRequired', e.target.value)}
                        className={inputCls}
                      >
                        {allOptions.hasCustom && (
                          <option value={form.serviceRequired}>{form.serviceRequired}</option>
                        )}
                        <optgroup label="Studio Services">
                          {services.map((svc) => (
                            <option key={`svc-${svc.id}`} value={svc.title}>
                              {svc.title}
                            </option>
                          ))}
                          {services.length === 0 && (
                            <option value="Website Design & Development">
                              Website Design & Development
                            </option>
                          )}
                        </optgroup>
                        {packages.length > 0 && (
                          <optgroup label="Agency Packages">
                            {packages.map((pkg) => (
                              <option key={`pkg-${pkg.id}`} value={pkg.name}>
                                {pkg.name} ({pkg.priceLabel})
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                      {fieldErrors.serviceRequired && (
                        <p className="mt-1 text-xs text-red-500">{fieldErrors.serviceRequired}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inq-budget" className={labelCls}>
                        Estimated Budget <span className="text-[#008CFF]">*</span>
                      </label>
                      <select
                        id="inq-budget"
                        value={form.estimatedBudget}
                        onChange={(e) => handleChange('estimatedBudget', e.target.value)}
                        className={inputCls}
                      >
                        {BUDGET_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.estimatedBudget && (
                        <p className="mt-1 text-xs text-red-500">{fieldErrors.estimatedBudget}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="inq-timeline" className={labelCls}>
                        Project Start Timeline <span className="text-[#008CFF]">*</span>
                      </label>
                      <select
                        id="inq-timeline"
                        value={form.startTimeline}
                        onChange={(e) => handleChange('startTimeline', e.target.value)}
                        className={inputCls}
                      >
                        {TIMELINE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.startTimeline && (
                        <p className="mt-1 text-xs text-red-500">{fieldErrors.startTimeline}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="inq-description" className={labelCls}>
                      Project Description <span className="text-[#008CFF]">*</span>
                    </label>
                    <textarea
                      id="inq-description"
                      rows={4}
                      required
                      value={form.description}
                      onChange={(e) => handleChange('description', e.target.value)}
                      placeholder="Tell us about your goals, target audience, key features, or references..."
                      className={inputCls}
                    />
                    {fieldErrors.description && (
                      <p className="mt-1 text-xs text-red-500">{fieldErrors.description}</p>
                    )}
                  </div>

                  {submitStatus && (
                    <div
                      role="status"
                      data-testid="inquiry-notification-status"
                      className={`space-y-3 rounded-xl border px-4 py-3.5 text-sm ${
                        submitStatus.type === 'success'
                          ? isLight
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                            : 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200'
                          : isLight
                            ? 'border-red-300 bg-red-50 text-red-800'
                            : 'border-red-500/40 bg-red-950/35 text-red-200'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {submitStatus.type === 'success' ? (
                          <CheckCircle2
                            className={`mt-0.5 h-5 w-5 shrink-0 ${
                              isLight ? 'text-emerald-600' : 'text-emerald-400'
                            }`}
                          />
                        ) : (
                          <AlertCircle
                            className={`mt-0.5 h-5 w-5 shrink-0 ${
                              isLight ? 'text-red-600' : 'text-red-400'
                            }`}
                          />
                        )}
                        <div className="space-y-1">
                          <p className="font-medium">{submitStatus.message}</p>
                          {submitStatus.type === 'success' && (
                            <p className="inline-flex items-center gap-1.5 text-xs opacity-85">
                              <BellRing className="h-3.5 w-3.5 text-[#008CFF]" />
                              <span>Live website notification triggered in Studio CMS.</span>
                            </p>
                          )}
                        </div>
                      </div>

                      {submitStatus.type === 'success' && submitStatus.whatsappDispatchUrl && (
                        <a
                          href={safeUrl(submitStatus.whatsappDispatchUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid="whatsapp-dispatch-btn"
                          className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D]"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Send Notification on WhatsApp Now</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#008CFF] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(0,140,255,0.3)] transition-colors duration-150 hover:bg-[#009DFF] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sending Inquiry...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Send Project Inquiry</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
