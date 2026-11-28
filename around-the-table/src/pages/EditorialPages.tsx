import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoHead } from '../components/SeoHead';

export type EditorialPageType =
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'disclaimer'
  | 'cookies'
  | 'editorial'
  | 'submission';

interface EditorialPageProps {
  page: EditorialPageType;
}

export const EditorialPage: React.FC<EditorialPageProps> = ({ page }) => {
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    topic: 'Editorial Question',
    message: '',
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      return;
    }
    setContactSubmitted(true);
    setContactForm({ name: '', email: '', topic: 'Editorial Question', message: '' });
  };

  const configs: Record<
    EditorialPageType,
    { title: string; seoTitle: string; description: string; canonical: string; kicker: string }
  > = {
    about: {
      title: 'About Around the Table',
      seoTitle: 'About Us – Around the Table',
      description:
        'Learn about Around the Table, our international recipe magazine dedicated to thoughtful home cooking across cultures.',
      canonical: '/about',
      kicker: 'Our Publication',
    },
    contact: {
      title: 'Contact Us',
      seoTitle: 'Contact Us – Around the Table',
      description:
        'Reach the Around the Table editorial desk for recipe feedback, corrections, culinary notes, or partnership inquiries.',
      canonical: '/contact',
      kicker: 'Reader Correspondence',
    },
    privacy: {
      title: 'Privacy Policy',
      seoTitle: 'Privacy Policy – Around the Table',
      description:
        'How Around the Table handles browser storage, newsletter preferences, analytics, and future advertising disclosures.',
      canonical: '/privacy-policy',
      kicker: 'Legal & Privacy',
    },
    terms: {
      title: 'Terms and Conditions',
      seoTitle: 'Terms and Conditions – Around the Table',
      description:
        'Terms of use governing Around the Table recipes, culinary tools, and editorial content.',
      canonical: '/terms',
      kicker: 'Legal & Terms',
    },
    disclaimer: {
      title: 'Culinary, Nutrition & Allergen Disclaimer',
      seoTitle: 'Disclaimer – Around the Table',
      description:
        'Important guidance regarding ingredient substitutions, dietary allergens, unit conversions, and nutrition estimates.',
      canonical: '/disclaimer',
      kicker: 'Transparency Notice',
    },
    cookies: {
      title: 'Cookie & Local Storage Policy',
      seoTitle: 'Cookie Policy – Around the Table',
      description:
        'Details on how Around the Table uses local browser storage for saved favourites and future advertising consent.',
      canonical: '/cookie-policy',
      kicker: 'Browser Storage',
    },
    editorial: {
      title: 'Editorial Policy',
      seoTitle: 'Editorial Policy – Around the Table',
      description:
        'Our standards for cultural attribution, distinguishing traditional recipes from modern adaptations, and honest testing disclosures.',
      canonical: '/editorial-policy',
      kicker: 'Editorial Standards',
    },
    submission: {
      title: 'Recipe Submission Policy',
      seoTitle: 'Recipe Submission Policy – Around the Table',
      description:
        'Guidelines for submitting original international recipes, ingredient lists, and photography to Around the Table.',
      canonical: '/recipe-submission-policy',
      kicker: 'Contributors',
    },
  };

  const meta = configs[page];

  return (
    <>
      <SeoHead
        title={meta.seoTitle}
        description={meta.description}
        canonicalPath={meta.canonical}
      />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: meta.title }]} />

        <article className="rounded-lg border border-[#E6DFD1] bg-[#FFFDF8] p-6 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B66F50]">
            {meta.kicker}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#292923] sm:text-4xl">
            {meta.title}
          </h1>
          <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-[#46453E]">
            {page === 'about' && (
              <>
                <p className="font-serif text-xl italic text-[#45583F]">
                  Good food brings the world together.
                </p>
                <p>
                  Around the Table is an English-language international recipe magazine built for
                  curious home cooks across every continent. Our goal is to make global dishes
                  approachable, clearly structured, and respectful of the culinary traditions that
                  inspired them.
                </p>
                <h2 className="pt-2 font-serif text-2xl font-semibold text-[#292923]">
                  What Makes Our Recipes Practical
                </h2>
                <p>
                  Cooking across borders often stalls over unfamiliar units—cups versus grams,
                  millilitres versus fluid ounces. Every recipe on Around the Table pairs realistic
                  ingredient quantities with ingredient-specific conversion ratios and automatic
                  serving scaling so you can cook for two or a full dinner table with confidence.
                </p>
                <h2 className="pt-2 font-serif text-2xl font-semibold text-[#292923]">
                  Honest Attribution &amp; Transparency
                </h2>
                <p>
                  We clearly distinguish traditional recipes from modern home adaptations, explain
                  practical ingredient substitutions when specialty produce is unavailable, and
                  review all draft content through our editorial standards before publication. Read
                  more in our{' '}
                  <Link to="/editorial-policy" className="text-[#45583F] underline">
                    Editorial Policy
                  </Link>
                  .
                </p>
              </>
            )}

            {page === 'contact' && (
              <>
                <p>
                  Have a question about an ingredient substitution, a correction for a measurement
                  conversion, or a suggestion for a regional cuisine we should feature next? Send a
                  note to our editorial desk.
                </p>
                <div className="grid grid-cols-1 gap-4 rounded-md border border-[#E6DFD1] bg-[#F8F5EE] p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#626158]">
                      Editorial &amp; Corrections
                    </p>
                    <p className="mt-1 font-medium text-[#292923]">editorial@aroundthetable.example</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#626158]">
                      Contributor Inquiries
                    </p>
                    <p className="mt-1 font-medium text-[#292923]">submissions@aroundthetable.example</p>
                  </div>
                </div>

                {contactSubmitted ? (
                  <div className="rounded-md border border-[#45583F]/30 bg-[#45583F]/10 p-5 text-[#292923]">
                    <p className="font-semibold text-[#45583F]">Message Recorded</p>
                    <p className="mt-1 text-sm">
                      Thank you for writing. This static preview records form validation locally;
                      connect a Cloudflare Worker form handler before accepting public reader mail.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactSubmitted(false)}
                      className="mt-3 text-xs font-semibold text-[#45583F] underline"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-name" className="block text-xs font-semibold text-[#292923]">
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm text-[#292923]"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="block text-xs font-semibold text-[#292923]">
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm text-[#292923]"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="contact-topic" className="block text-xs font-semibold text-[#292923]">
                        Topic
                      </label>
                      <select
                        id="contact-topic"
                        value={contactForm.topic}
                        onChange={(e) => setContactForm({ ...contactForm, topic: e.target.value })}
                        className="mt-1.5 h-11 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] px-3 text-sm text-[#292923]"
                      >
                        <option>Editorial Question</option>
                        <option>Measurement or Recipe Correction</option>
                        <option>Cuisine Request</option>
                        <option>Contributor Submission</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="contact-message" className="block text-xs font-semibold text-[#292923]">
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        required
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        className="mt-1.5 w-full rounded-md border border-[#D8D0C0] bg-[#F8F5EE] p-3 text-sm text-[#292923]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-11 rounded-md bg-[#45583F] px-6 text-sm font-medium text-[#FFFDF8] hover:bg-[#374732]"
                    >
                      Send Message
                    </button>
                  </form>
                )}
              </>
            )}

            {page === 'privacy' && (
              <>
                <p>Effective Date: November 2026</p>
                <p>
                  Around the Table respects your privacy. We design our public recipe pages to be
                  fast, accessible without registration, and minimal in data collection.
                </p>
                <h2 className="pt-2 font-serif text-2xl font-semibold text-[#292923]">
                  Information Stored on Your Device
                </h2>
                <p>
                  When you save favourite recipes or adjust editorial preview settings, those
                  preferences are stored strictly in your browser&apos;s local storage and are not
                  transmitted to external tracking servers.
                </p>
                <h2 className="pt-2 font-serif text-2xl font-semibold text-[#292923]">
                  Newsletter &amp; Correspondence
                </h2>
                <p>
                  If you subscribe to our dispatch or send us an editorial inquiry once a backend
                  mailer is connected, your email address is used solely to deliver requested recipe
                  updates or respond to your message. We never sell or rent subscriber lists.
                </p>
                <h2 className="pt-2 font-serif text-2xl font-semibold text-[#292923]">
                  Future Advertising Disclosure
                </h2>
                <p>
                  Should Around the Table enable Google AdSense in the future, third-party vendors
                  including Google may use cookies to serve ads based on prior visits. Any active
                  advertising integration will be accompanied by clear regional consent prompts where
                  legally required (such as EEA/UK GDPR and California privacy rules).
                </p>
              </>
            )}

            {page === 'terms' && (
              <>
                <p>
                  By accessing Around the Table, you agree to use our recipes, unit conversion
                  tools, and editorial articles for personal, non-commercial home cooking and
                  reference unless written permission is granted.
                </p>
                <h2 className="pt-2 font-serif text-2xl font-semibold text-[#292923]">
                  Intellectual Property
                </h2>
                <p>
                  All original recipe introductions, editorial photography, layout design, and
                  compiled instructions on Around the Table remain the intellectual property of
                  their respective creators and Around the Table. Lists of raw ingredients cannot be
                  copyrighted, though original narrative text and photographs are protected.
                </p>
                <h2 className="pt-2 font-serif text-2xl font-semibold text-[#292923]">
                  Acceptable Use
                </h2>
                <p>
                  Automated scraping that degrades site availability, unauthorized republishing of
                  full articles, and misrepresentation of Around the Table&apos;s affiliation are
                  prohibited.
                </p>
              </>
            )}

            {page === 'disclaimer' && (
              <>
                <h2 className="font-serif text-2xl font-semibold text-[#292923]">
                  Dietary &amp; Allergen Responsibility
                </h2>
                <p>
                  Dietary tags such as Vegetarian, Vegan, Gluten-Free, and Dairy-Free reflect the
                  core ingredients listed in each recipe. Individual store-bought products (such as
                  curry pastes, soy sauce, miso, or corn tortillas) vary by manufacturer and may
                  contain trace allergens or wheat. Always inspect ingredient packaging before
                  cooking for severe allergies or celiac disease.
                </p>
                <h2 className="pt-2 font-serif text-2xl font-semibold text-[#292923]">
                  Nutrition Estimates &amp; Measurement Conversions
                </h2>
                <p>
                  Nutritional figures presented on recipe pages are calculated estimates based on
                  standard USDA FoodData ingredient averages and are offered strictly for general
                  informational convenience—not medical or clinical dietary advice. Similarly,
                  volume-to-weight conversions use ingredient-specific culinary densities; for
                  precision baking, weighing ingredients on a digital kitchen scale is recommended.
                </p>
                <h2 className="pt-2 font-serif text-2xl font-semibold text-[#292923]">
                  Food Safety
                </h2>
                <p>
                  Cook poultry, eggs, and perishable ingredients to safe internal temperatures using
                  a reliable kitchen thermometer (for example, 74°C / 165°F for poultry).
                </p>
              </>
            )}

            {page === 'cookies' && (
              <>
                <p>
                  Around the Table currently operates without invasive tracking cookies. We use
                  lightweight browser <code className="font-mono text-xs">localStorage</code> keys
                  solely to remember your saved favourite recipes and local editorial workspace
                  changes.
                </p>
                <h2 className="pt-2 font-serif text-2xl font-semibold text-[#292923]">
                  Managing Browser Storage
                </h2>
                <p>
                  You can clear saved favourites and local editorial drafts at any time via your
                  browser&apos;s site settings. If Google AdSense is enabled in a future release, a
                  cookie consent banner will allow visitors to manage personalized vs.
                  non-personalized ad preferences prior to script activation.
                </p>
              </>
            )}

            {page === 'editorial' && (
              <>
                <h2 className="font-serif text-2xl font-semibold text-[#292923]">
                  1. Cultural Attribution &amp; Accuracy
                </h2>
                <p>
                  We do not fabricate romanticized origin stories or claim absolute historical
                  authority over regional dishes that evolve across households. Every recipe
                  explicitly states its culinary tradition and whether it is a{' '}
                  <strong>Traditional Recipe</strong> or a <strong>Modern Adaptation</strong> suited
                  to widely available home kitchen equipment.
                </p>
                <h2 className="pt-2 font-serif text-2xl font-semibold text-[#292923]">
                  2. Honest Testing &amp; Review Disclosure
                </h2>
                <p>
                  Around the Table never claims that a recipe has been personally kitchen-tested
                  unless a culinary editor has physically prepared and verified it. When automated
                  drafting assistance is used in our future Cloudflare editorial workflow, human
                  approval remains required before any recipe transitions to Scheduled or Published
                  status.
                </p>
                <h2 className="pt-2 font-serif text-2xl font-semibold text-[#292923]">
                  3. Internal Consistency
                </h2>
                <p>
                  Every ingredient listed must appear in the cooking instructions with matching
                  prep notes, realistic cook times, and logical serving yields.
                </p>
              </>
            )}

            {page === 'submission' && (
              <>
                <p>
                  We welcome original recipe pitches and community culinary notes from home cooks
                  and food writers worldwide.
                </p>
                <h2 className="pt-2 font-serif text-2xl font-semibold text-[#292923]">
                  Submission Requirements
                </h2>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    <strong>Originality:</strong> Recipes and step-by-step prose must be your own
                    original work, not copied from copyrighted cookbooks or websites.
                  </li>
                  <li>
                    <strong>Clarity &amp; Weights:</strong> Include both metric weights (grams or
                    millilitres) and standard household measures whenever practical.
                  </li>
                  <li>
                    <strong>Context:</strong> Note whether the dish reflects a traditional family
                    method or a personal weeknight adaptation, plus helpful substitutions.
                  </li>
                  <li>
                    <strong>Photography:</strong> Only submit photographs you photographed yourself
                    or hold documented publication rights to use.
                  </li>
                </ul>
                <p>
                  To pitch a dish, reach out via our{' '}
                  <Link to="/contact" className="text-[#45583F] underline">
                    Contact page
                  </Link>
                  .
                </p>
              </>
            )}
          </div>
        </article>
      </div>
    </>
  );
};
