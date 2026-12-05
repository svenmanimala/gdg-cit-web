import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Handshake,
  Mail,
  Send,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CONTACT_TOPICS, SITE_META } from '../data/siteData';
import {
  normalizeContactPayload,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '../utils/contactValidation';

interface ContactSectionProps {
  prefillTopic?: string;
}

const INITIAL_FORM: ContactFormValues = {
  name: '',
  email: '',
  organization: '',
  topic: '',
  message: '',
};

export const ContactSection: React.FC<ContactSectionProps> = ({ prefillTopic }) => {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactFormValues, boolean>>>({});
  const [submittedRecord, setSubmittedRecord] = useState<ContactFormValues | null>(null);

  useEffect(() => {
    if (prefillTopic) {
      setValues((prev) => ({ ...prev, topic: prefillTopic }));
      setSubmittedRecord(null);
    }
  }, [prefillTopic]);

  const handleFieldChange = (field: keyof ContactFormValues, nextVal: string) => {
    const updated = { ...values, [field]: nextVal };
    setValues(updated);
    if (touched[field]) {
      const check = validateContactForm(updated);
      setErrors((prev) => ({ ...prev, [field]: check.errors[field] }));
    }
  };

  const handleBlur = (field: keyof ContactFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const check = validateContactForm(values);
    setErrors((prev) => ({ ...prev, [field]: check.errors[field] }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const check = validateContactForm(values);
    if (!check.isValid) {
      setErrors(check.errors);
      setTouched({ name: true, email: true, topic: true, message: true });
      return;
    }
    const clean = normalizeContactPayload(values);
    setErrors({});
    setSubmittedRecord(clean);
  };

  const handleReset = () => {
    setValues(INITIAL_FORM);
    setErrors({});
    setTouched({});
    setSubmittedRecord(null);
  };

  const inputBaseClass =
    'mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#202124] placeholder:text-[#80868B] transition-all duration-200 focus:border-[#4285F4] focus:outline-none focus:ring-4 focus:ring-[#4285F4]/18 dark:bg-black dark:text-[#F1F3F4] dark:placeholder:text-[#767D87] dark:focus:border-[#8AB4F8] dark:focus:ring-[#4285F4]/25';

  return (
    <section
      id="contact"
      className="relative mx-auto max-w-7xl scroll-mt-20 border-t border-[#E8EAED] px-4 py-20 dark:border-white/[0.08] sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="max-w-2xl">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#1A73E8] dark:text-[#8AB4F8]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#4285F4]" aria-hidden="true" />
          <span>GET IN TOUCH</span>
        </p>

        <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.025em] text-[#202124] sm:text-4xl lg:text-[2.75rem] dark:text-[#F1F3F4]">
          Have an idea?{' '}
          <span className="text-[#5F6368] dark:text-[#9AA0A6]">Let&apos;s talk.</span>
        </h2>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        {/* Left Column: Partner Info Card + Direct Email Card */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="rounded-3xl border border-[#E8EAED] bg-[#F8F9FA] p-7 dark:border-white/[0.1] dark:bg-[#0A0A0A]">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#4285F4]/25 bg-[#4285F4]/10 text-[#1A73E8] dark:border-[#4285F4]/30 dark:bg-[#4285F4]/15 dark:text-[#8AB4F8]">
              <Handshake className="h-5 w-5" aria-hidden="true" />
            </div>

            <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-[#202124] dark:text-[#F1F3F4]">
              Partner with our community
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-[#5F6368] sm:text-[15px] dark:text-[#9AA0A6]">
              Whether you want to sponsor ZYNEX, lead a hands-on engineering workshop, mentor
              student teams, or collaborate on open-source builds at Cambridge Institute of
              Technology, we&apos;d love to hear from you.
            </p>

            <div className="mt-6 space-y-2 border-t border-[#E8EAED] pt-5 text-xs font-medium text-[#5F6368] dark:border-white/[0.1] dark:text-[#9AA0A6]">
              <p>Typical response time · Within 24–48 hours</p>
              <p>Campus · K.R. Puram, Bengaluru 560036</p>
            </div>
          </div>

          {/* Email Action Button (no raw email address displayed) */}
          <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E8EAED] bg-[#F8F9FA] p-6 dark:border-white/[0.1] dark:bg-[#0A0A0A]">
            <div>
              <h3 className="font-display text-base font-bold text-[#202124] dark:text-[#F1F3F4]">
                Reach us by email
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#5F6368] dark:text-[#9AA0A6]">
                Prefer your mail client? Start a conversation with our organizing team directly.
              </p>
            </div>

            <div>
              <a
                href={SITE_META.socials.email}
                data-testid="contact-email-btn"
                className="group inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full bg-[#202124] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1A73E8] hover:shadow-[0_10px_24px_rgba(66,133,244,0.28)] dark:bg-[#F1F3F4] dark:text-black dark:hover:bg-[#4285F4]"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Contact us</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Message Form */}
        <div className="rounded-3xl border border-[#E8EAED] bg-[#F8F9FA] p-7 dark:border-white/[0.1] dark:bg-[#0A0A0A] sm:p-8 lg:col-span-7">
          <AnimatePresence mode="wait">
            {submittedRecord ? (
              <motion.div
                key="success-state"
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="flex h-full min-h-[380px] flex-col items-center justify-center py-6 text-center"
                role="status"
                aria-live="polite"
              >
                <motion.div
                  initial={{ scale: 0.5, rotate: -15 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#34A853]/15 text-[#188038] dark:bg-[#34A853]/20 dark:text-[#81C995]"
                >
                  <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                </motion.div>

                <h3 className="mt-5 font-display text-2xl font-extrabold text-[#202124] dark:text-[#F1F3F4]">
                  Message received, {submittedRecord.name}!
                </h3>

                <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#5F6368] dark:text-[#9AA0A6]">
                  Thanks for reaching out about{' '}
                  <strong className="font-semibold text-[#202124] dark:text-[#F1F3F4]">
                    {submittedRecord.topic}
                  </strong>
                  . Our core team will follow up at{' '}
                  <span className="font-mono text-xs text-[#1A73E8] dark:text-[#8AB4F8]">
                    {submittedRecord.email}
                  </span>{' '}
                  shortly.
                </p>

                {/* Subtle Google-color celebratory dots */}
                <div className="mt-6 flex items-center gap-2" aria-hidden="true">
                  {['#4285F4', '#EA4335', '#FBBC04', '#34A853'].map((color, i) => (
                    <motion.span
                      key={color}
                      initial={{ y: 8, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.1 + i * 0.06 }}
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-8 inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#E8EAED] bg-white px-6 py-2.5 text-sm font-semibold text-[#202124] transition-colors hover:border-[#4285F4]/50 hover:text-[#1A73E8] dark:border-white/12 dark:bg-[#0F1420] dark:text-[#F1F3F4] dark:hover:text-[#8AB4F8]"
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="contact-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5"
              >
                <div>
                  <h3 className="font-display text-xl font-bold tracking-tight text-[#202124] dark:text-[#F1F3F4]">
                    Send us a message
                  </h3>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-[#202124] dark:text-[#E8EAED]"
                    >
                      Your name *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={values.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      onBlur={() => handleBlur('name')}
                      placeholder="Aarav Rao"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      className={`${inputBaseClass} ${
                        errors.name
                          ? 'border-[#EA4335] dark:border-[#F28B82]'
                          : 'border-[#E8EAED] dark:border-white/12'
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#D93025] dark:text-[#F28B82]"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-[#202124] dark:text-[#E8EAED]"
                    >
                      Email address *
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={values.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      onBlur={() => handleBlur('email')}
                      placeholder="you@domain.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      className={`${inputBaseClass} ${
                        errors.email
                          ? 'border-[#EA4335] dark:border-[#F28B82]'
                          : 'border-[#E8EAED] dark:border-white/12'
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#D93025] dark:text-[#F28B82]"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-org"
                      className="block text-xs font-semibold text-[#202124] dark:text-[#E8EAED]"
                    >
                      Organization / company
                    </label>
                    <input
                      id="contact-org"
                      name="organization"
                      type="text"
                      autoComplete="organization"
                      value={values.organization}
                      onChange={(e) => handleFieldChange('organization', e.target.value)}
                      placeholder="CIT Bengaluru / Company"
                      className={`${inputBaseClass} border-[#E8EAED] dark:border-white/12`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="block text-xs font-semibold text-[#202124] dark:text-[#E8EAED]"
                    >
                      What would you like to discuss? *
                    </label>
                    <select
                      id="contact-topic"
                      name="topic"
                      value={values.topic}
                      onChange={(e) => handleFieldChange('topic', e.target.value)}
                      onBlur={() => handleBlur('topic')}
                      aria-invalid={Boolean(errors.topic)}
                      aria-describedby={errors.topic ? 'contact-topic-error' : undefined}
                      className={`${inputBaseClass} ${
                        errors.topic
                          ? 'border-[#EA4335] dark:border-[#F28B82]'
                          : 'border-[#E8EAED] dark:border-white/12'
                      }`}
                    >
                      <option value="">Select a topic</option>
                      {CONTACT_TOPICS.map((topic) => (
                        <option key={topic} value={topic}>
                          {topic}
                        </option>
                      ))}
                    </select>
                    {errors.topic && (
                      <p
                        id="contact-topic-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#D93025] dark:text-[#F28B82]"
                      >
                        {errors.topic}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-[#202124] dark:text-[#E8EAED]"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    value={values.message}
                    onChange={(e) => handleFieldChange('message', e.target.value)}
                    onBlur={() => handleBlur('message')}
                    placeholder="Tell us about your project, sponsorship idea, or workshop topic..."
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    className={`${inputBaseClass} resize-y ${
                      errors.message
                        ? 'border-[#EA4335] dark:border-[#F28B82]'
                        : 'border-[#E8EAED] dark:border-white/12'
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#D93025] dark:text-[#F28B82]"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    className="group inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#1A73E8] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(66,133,244,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1765CC] hover:shadow-[0_12px_28px_rgba(66,133,244,0.38)] dark:bg-[#4285F4] dark:text-black dark:hover:bg-[#5B98F6] sm:w-auto"
                  >
                    <span>Send message</span>
                    <Send
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
