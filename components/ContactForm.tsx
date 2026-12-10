'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ExternalLink, Github, Linkedin, Send, ShieldCheck } from 'lucide-react';
import { getProfile, validateContactInput, type ContactInput } from '@/lib/portfolio';
import { getDictionary, getPrivacyHref, type Locale } from '@/lib/i18n';

interface ContactFormProps {
  locale?: Locale;
  introOverride?: {
    eyebrow?: string;
    title?: string;
    description?: string;
  };
}

export default function ContactForm({
  locale = 'en',
  introOverride,
}: ContactFormProps) {
  const profile = getProfile(locale);
  const dict = getDictionary(locale);
  const formCopy = dict.contact.form;
  const privacyHref = getPrivacyHref(locale);

  const [formData, setFormData] = useState<ContactInput>({
    name: '',
    email: '',
    subject: '',
    message: '',
    consentAccepted: false,
  });
  const [honeypot, setHoneypot] = useState<string>('');
  const [errors, setErrors] = useState<Partial<Record<keyof ContactInput, string>>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverError, setServerError] = useState<string>('');
  const [showLinkedinFallback, setShowLinkedinFallback] = useState<boolean>(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const topicParam = params.get('topic')?.trim();
    const timer = topicParam
      ? window.setTimeout(() => {
          setFormData((prev) =>
            prev.subject
              ? prev
              : {
                  ...prev,
                  subject: topicParam.slice(0, 180),
                }
          );
        }, 0)
      : undefined;

    const onPrefillTopic = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (typeof customEvent.detail === 'string' && customEvent.detail.trim()) {
        setStatus('idle');
        setFormData((prev) => ({
          ...prev,
          subject: customEvent.detail.trim().slice(0, 180),
        }));
      }
    };

    window.addEventListener('lelong:prefill-topic', onPrefillTopic);
    return () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
      window.removeEventListener('lelong:prefill-topic', onPrefillTopic);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError('');
    setShowLinkedinFallback(false);

    const validation = validateContactInput(formData, locale, { requireConsent: true });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setStatus('submitting');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, website: honeypot, locale }),
      });

      const payload = await response.json();
      if (!response.ok) {
        if (payload?.errors) {
          setErrors(payload.errors);
        }
        if (response.status === 429) {
          setServerError(formCopy.rateLimitError);
          setShowLinkedinFallback(true);
        } else if (response.status >= 500) {
          setServerError(formCopy.unavailableError);
          setShowLinkedinFallback(true);
        } else {
          setServerError(payload?.message || formCopy.genericError);
        }
        setStatus('error');
        return;
      }

      setStatus('success');
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        consentAccepted: false,
      });
      setHoneypot('');
    } catch {
      setServerError(formCopy.networkError);
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="scroll-mt-20 border-t border-zinc-200 py-20 dark:border-zinc-800/80">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {introOverride?.eyebrow ?? dict.contact.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50 [text-wrap:balance]">
              {introOverride?.title ?? dict.contact.heading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {introOverride?.description ?? dict.contact.description}
            </p>

            <div className="mt-8 space-y-5 border-t border-zinc-200 pt-6 text-sm dark:border-zinc-800">
              <div>
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {dict.contact.directChannelsLabel}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-zinc-900 transition-colors hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400"
                  >
                    <Linkedin className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    LinkedIn
                  </a>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-zinc-900 transition-colors hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400"
                  >
                    <Github className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    GitHub
                  </a>
                  <a
                    href={profile.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-zinc-900 transition-colors hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400"
                  >
                    <ExternalLink className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    {dict.contact.portfolioLabel}
                  </a>
                </div>
                <p className="mt-2.5 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  {dict.contact.privacyNote}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {dict.contact.languagesLabel}
                </p>
                <p className="mt-1 text-zinc-700 dark:text-zinc-300">
                  {profile.languages.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-[#111114]">
              {status === 'success' ? (
                <div role="status" className="py-8">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-zinc-950 dark:text-zinc-50">
                    {formCopy.successTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {formCopy.successBody}
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="mt-6 inline-flex min-h-10 items-center rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    {formCopy.successReset}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {formCopy.topicPresetsLabel}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {formCopy.topicPresets.map((preset) => {
                        const selected = formData.subject === preset.value;
                        return (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                subject: selected ? '' : preset.value,
                              }))
                            }
                            aria-pressed={selected}
                            className={`min-h-9 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                              selected
                                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-300'
                                : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
                      >
                        {formCopy.nameLabel}
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        aria-required="true"
                        value={formData.name}
                        onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        placeholder={formCopy.namePlaceholder}
                        className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-blue-400"
                      />
                      {errors.name && (
                        <p id="contact-name-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
                      >
                        {formCopy.emailLabel}
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        aria-required="true"
                        value={formData.email}
                        onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        placeholder={formCopy.emailPlaceholder}
                        className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-blue-400"
                      />
                      {errors.email && (
                        <p id="contact-email-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
                    >
                      {formCopy.topicLabel}{' '}
                      <span className="font-normal text-zinc-500 dark:text-zinc-400">{formCopy.topicOptional}</span>
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      value={formData.subject}
                      onChange={(e) => setFormData((prev) => ({ ...prev, subject: e.target.value }))}
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                      placeholder={formCopy.topicPlaceholder}
                      className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-blue-400"
                    />
                    {errors.subject && (
                      <p id="contact-subject-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                        {errors.subject}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
                    >
                      {formCopy.messageLabel}
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      aria-required="true"
                      value={formData.message}
                      onChange={(e) => setFormData((prev) => ({ ...prev, message: e.target.value }))}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      placeholder={formCopy.messagePlaceholder}
                      className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-blue-400"
                    />
                    {errors.message && (
                      <p id="contact-message-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-consent"
                      className="flex items-start gap-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400"
                    >
                      <input
                        id="contact-consent"
                        name="consentAccepted"
                        type="checkbox"
                        checked={Boolean(formData.consentAccepted)}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, consentAccepted: e.target.checked }))
                        }
                        aria-required="true"
                        aria-invalid={Boolean(errors.consentAccepted)}
                        aria-describedby={errors.consentAccepted ? 'contact-consent-error' : undefined}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-zinc-300 text-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950"
                      />
                      <span>
                        {formCopy.consentPrefix}
                        <Link
                          href={privacyHref}
                          className="font-medium text-blue-600 underline underline-offset-2 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                          {formCopy.consentLinkLabel}
                        </Link>
                        {formCopy.consentSuffix}
                      </span>
                    </label>
                    {errors.consentAccepted && (
                      <p id="contact-consent-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                        {errors.consentAccepted}
                      </p>
                    )}
                  </div>

                  {serverError && (
                    <div role="alert" className="rounded-lg border border-red-200 bg-red-50/70 p-3.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                      <p className="font-medium">{serverError}</p>
                      {showLinkedinFallback && (
                        <p className="mt-2 text-xs">
                          <a
                            href={profile.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold underline underline-offset-4 hover:text-red-900 dark:hover:text-red-200"
                          >
                            {formCopy.linkedinFallbackCta}
                          </a>
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {formCopy.replyNote}
                    </p>
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-600"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      {status === 'submitting' ? formCopy.submitPending : formCopy.submitIdle}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
