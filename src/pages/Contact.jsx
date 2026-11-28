import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, AlertCircle } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import usePageMeta from '../hooks/usePageMeta';
import { products } from '../data/products';
import { site, telHref, mailHref } from '../data/site';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Set either of these in Cloudflare Pages -> Settings -> Variables.
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY;
const ENDPOINT = import.meta.env.VITE_ENQUIRY_ENDPOINT || 'https://api.web3forms.com/submit';
const CAN_SEND = Boolean(WEB3FORMS_KEY || import.meta.env.VITE_ENQUIRY_ENDPOINT);

function validate(v) {
  const e = {};
  if (!v.fullName.trim()) e.fullName = 'Please enter your full name.';
  if (!v.company.trim()) e.company = 'Please enter your company name.';
  if (!v.email.trim()) e.email = 'Please enter your business email.';
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Please enter a valid email address.';
  if (!v.country.trim()) e.country = 'Please enter your country.';
  if (!v.category) e.category = 'Please select a product category.';
  if (!v.message.trim()) e.message = 'Please tell us about your requirement.';
  else if (v.message.trim().length < 15) e.message = 'Please provide at least 15 characters.';
  return e;
}

function buildMailto(v) {
  const subject = 'Business enquiry - ' + (v.company || v.fullName);
  const body = [
    'Full name: ' + v.fullName,
    'Company: ' + v.company,
    'Business email: ' + v.email,
    'Phone: ' + (v.phone || '-'),
    'Country: ' + v.country,
    'Product of interest: ' + v.category,
    'Quantity / requirements: ' + (v.quantity || '-'),
    '',
    'Message:',
    v.message,
  ].join('\n');
  return (
    'mailto:' + site.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
  );
}

export default function Contact() {
  const [params] = useSearchParams();
  const preselected = params.get('product') || '';

  usePageMeta({
    title: 'Contact - CAUVERAN',
    description:
      'Send a business enquiry to CAUVERAN. Share your product category, quantities and requirements and we will respond with next steps.',
  });

  const initial = {
    fullName: '',
    company: '',
    email: '',
    phone: '',
    country: '',
    category: preselected,
    quantity: '',
    message: '',
    botcheck: '', // honeypot - must stay empty
  };

  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');

  const update = (field) => (e) => {
    const val = e.target.value;
    setValues((v) => ({ ...v, [field]: val }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Silent success for bots.
    if (values.botcheck) {
      setStatus('success');
      return;
    }

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      document.getElementById(Object.keys(nextErrors)[0])?.focus();
      return;
    }

    setStatus('sending');

    if (!CAN_SEND) {
      window.location.href = buildMailto(values);
      setStatus('fallback');
      return;
    }

    try {
      const payload = {
        ...(WEB3FORMS_KEY ? { access_key: WEB3FORMS_KEY } : {}),
        subject: 'CAUVERAN enquiry - ' + (values.company || values.fullName),
        from_name: 'CAUVERAN Website',
        name: values.fullName,
        company: values.company,
        email: values.email,
        phone: values.phone,
        country: values.country,
        product: values.category,
        quantity: values.quantity,
        message: values.message,
      };

      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.success === false) throw new Error('Request failed');

      setStatus('success');
      setValues({ ...initial, category: '' });
    } catch {
      setStatus('error');
    }
  };

  const fieldError = (name) =>
    errors[name] ? (
      <p id={name + '-error'} role="alert" className="mt-2 text-[11px] tracking-wide text-[#8a2f22]">
        {errors[name]}
      </p>
    ) : null;

  const aria = (name) => ({
    'aria-invalid': errors[name] ? 'true' : 'false',
    'aria-describedby': errors[name] ? name + '-error' : undefined,
  });

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's start a conversation."
        intro="Tell us about your product requirement, quantities and timelines. We will respond with a considered view of how CAUVERAN can support it."
      />

      <section className="bg-ivory px-6 py-24 md:px-12 md:py-32">
        <div className="mx-auto grid max-w-site gap-16 md:grid-cols-12 md:gap-20">
          <aside className="md:col-span-4">
            <Reveal>
              <p className="eyebrow">Business Enquiries</p>
            </Reveal>
            <Reveal delay={90}>
              <p className="mt-6 text-sm leading-relaxed text-brown">
                We work with importers, retailers, hospitality suppliers, interior studios and
                corporate gifting programmes.
              </p>
            </Reveal>
            <Reveal delay={160}>
              <dl className="mt-10 space-y-6 border-t border-charcoal/15 pt-8 text-sm">
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.28em] text-brown/70">Email</dt>
                  <dd className="mt-2">
                    <a href={mailHref} className="transition-colors hover:text-gold">
                      {site.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.28em] text-brown/70">Phone</dt>
                  <dd className="mt-2">
                    <a href={telHref} className="transition-colors hover:text-gold">
                      {site.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.28em] text-brown/70">Based In</dt>
                  <dd className="mt-2">{site.location}</dd>
                </div>
              </dl>
            </Reveal>
          </aside>

          <div className="md:col-span-7 md:col-start-6">
            <Reveal>
              {status === 'success' && (
                <div role="status" className="mb-10 flex items-start gap-4 border border-gold/50 bg-paper p-6">
                  <Check size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-gold" />
                  <div>
                    <p className="font-display text-xl">Thank you - your enquiry has been sent.</p>
                    <p className="mt-2 text-sm leading-relaxed text-brown">
                      We will review your requirement and respond with next steps.
                    </p>
                  </div>
                </div>
              )}
              {status === 'fallback' && (
                <div role="status" className="mb-10 flex items-start gap-4 border border-gold/50 bg-paper p-6">
                  <Check size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-gold" />
                  <div>
                    <p className="font-display text-xl">Your email draft is ready.</p>
                    <p className="mt-2 text-sm leading-relaxed text-brown">
                      If your mail client did not open, please email{' '}
                      <a href={mailHref} className="underline hover:text-gold">
                        {site.email}
                      </a>{' '}
                      directly.
                    </p>
                  </div>
                </div>
              )}
              {status === 'error' && (
                <div role="alert" className="mb-10 flex items-start gap-4 border border-[#8a2f22]/40 bg-[#8a2f22]/5 p-6">
                  <AlertCircle size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-[#8a2f22]" />
                  <div>
                    <p className="font-display text-xl text-[#8a2f22]">
                      We couldn&rsquo;t send your enquiry.
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-brown">
                      Please try again, or email{' '}
                      <a href={mailHref} className="underline hover:text-gold">
                        {site.email}
                      </a>{' '}
                      directly.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-8">
                <input
                  type="text"
                  name="botcheck"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.botcheck}
                  onChange={update('botcheck')}
                  aria-hidden="true"
                  className="absolute left-[-9999px] h-0 w-0 opacity-0"
                />

                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fullName" className="field-label">Full Name *</label>
                    <input id="fullName" type="text" autoComplete="name" className="field" placeholder="Your name" value={values.fullName} onChange={update('fullName')} {...aria('fullName')} />
                    {fieldError('fullName')}
                  </div>
                  <div>
                    <label htmlFor="company" className="field-label">Company *</label>
                    <input id="company" type="text" autoComplete="organization" className="field" placeholder="Company name" value={values.company} onChange={update('company')} {...aria('company')} />
                    {fieldError('company')}
                  </div>
                  <div>
                    <label htmlFor="email" className="field-label">Business Email *</label>
                    <input id="email" type="email" autoComplete="email" className="field" placeholder="you@company.com" value={values.email} onChange={update('email')} {...aria('email')} />
                    {fieldError('email')}
                  </div>
                  <div>
                    <label htmlFor="phone" className="field-label">Phone</label>
                    <input id="phone" type="tel" autoComplete="tel" className="field" placeholder="+00 000 000 0000" value={values.phone} onChange={update('phone')} />
                  </div>
                  <div>
                    <label htmlFor="country" className="field-label">Country *</label>
                    <input id="country" type="text" autoComplete="country-name" className="field" placeholder="Country" value={values.country} onChange={update('country')} {...aria('country')} />
                    {fieldError('country')}
                  </div>
                  <div>
                    <label htmlFor="category" className="field-label">Product of Interest *</label>
                    <select id="category" className="field appearance-none" value={values.category} onChange={update('category')} {...aria('category')}>
                      <option value="">Select a product</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.title}>{p.title}</option>
                      ))}
                      <option value="Multiple / Other">Multiple / Other</option>
                    </select>
                    {fieldError('category')}
                  </div>
                </div>
                <div>
                  <label htmlFor="quantity" className="field-label">Quantity / Requirements</label>
                  <input id="quantity" type="text" className="field" placeholder="e.g. 500 units per style, first order" value={values.quantity} onChange={update('quantity')} />
                </div>
                <div>
                  <label htmlFor="message" className="field-label">Message *</label>
                  <textarea id="message" rows={5} className="field resize-none" placeholder="Tell us about the product, finish, target market and timeline." value={values.message} onChange={update('message')} {...aria('message')} />
                  {fieldError('message')}
                </div>
                <div className="flex flex-col gap-4 border-t border-charcoal/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[11px] leading-relaxed text-brown/70">Fields marked * are required.</p>
                  <button type="submit" disabled={status === 'sending'} className="btn group bg-charcoal text-ivory hover:bg-gold disabled:cursor-not-allowed disabled:opacity-60">
                    {status === 'sending' ? 'Sending...' : 'Submit Enquiry'}
                    <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" className="transition-transform duration-500 ease-lux group-hover:translate-x-1" />
                  </button>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
