import { CheckCircle2, Mail, Send } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Tool Suggestion');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please include a message of at least 10 characters.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <>
      <SeoHead
        title="Contact Us – Support & Tool Suggestions | SwiftKnot"
        description="Get in touch with the SwiftKnot team to report an issue, suggest a new browser tool, or ask partnership questions."
        path="/contact"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Contact Us', path: '/contact' },
        ]}
      />

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
          <Link to="/" className="hover:text-blue-600">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <span className="font-medium text-slate-800">Contact Us</span>
        </nav>

        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Contact Us
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Have feedback on an existing tool, found a bug, or want to suggest a
          new utility for SwiftKnot? Send a note below or reach out via our
          official channels.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <div className="flex items-center gap-2.5 text-slate-900">
                <Mail className="h-5 w-5 text-blue-600" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold">
                  Direct Contact Details
                </h2>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Editable site owner placeholders—update these before production
                deployment:
              </p>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-medium text-slate-500">General Inquiries</dt>
                  <dd className="font-mono text-slate-900">support@yourdomain.com</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Business &amp; Advertising</dt>
                  <dd className="font-mono text-slate-900">partners@yourdomain.com</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Location</dt>
                  <dd className="text-slate-700">[Your City / Country Placeholder]</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
            {submitted ? (
              <div className="py-8 text-center">
                <CheckCircle2
                  className="mx-auto h-10 w-10 text-emerald-600"
                  aria-hidden="true"
                />
                <h2 className="mt-3 font-display text-xl font-bold text-slate-900">
                  Message Ready
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Thank you, {name}. Your inquiry regarding &ldquo;{subject}&rdquo;
                  has been validated. Because SwiftKnot is a static client-side
                  site without a backend mail server, you can also send your
                  message directly to{' '}
                  <span className="font-mono text-slate-900">support@yourdomain.com</span>.
                </p>
                <div className="mt-5 flex justify-center gap-3">
                  <a
                    href={`mailto:support@yourdomain.com?subject=${encodeURIComponent(
                      `[SwiftKnot] ${subject}`,
                    )}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Open in Email App
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                    }}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Write Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Taylor"
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    <option>Tool Suggestion</option>
                    <option>Bug Report</option>
                    <option>General Feedback</option>
                    <option>Advertising / Partnership</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe how we can help..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm font-medium text-red-600">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-violet-700"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
