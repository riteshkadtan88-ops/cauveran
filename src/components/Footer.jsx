import { useState } from 'react';
import { Link } from 'react-router-dom';
import { navLinks } from '../data/content';
import { featuredProducts } from '../data/products';
import { site, telHref, mailHref } from '../data/site';

function FooterLogo() {
  const [broken, setBroken] = useState(false);
  return (
    <span className="flex items-center gap-3">
      {!broken && (
        <img
          src="/images/logo.png"
          alt=""
          width="512"
          height="512"
          loading="lazy"
          onError={() => setBroken(true)}
          className="h-14 w-auto"
        />
      )}
      <span className="font-display text-lg leading-none tracking-[0.38em] text-ivory md:text-xl">
        CAUVERAN
      </span>
    </span>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-charcoal text-ivory/70">
      <div className="mx-auto max-w-site px-6 md:px-12">
        <div className="grid gap-12 border-b border-ivory/10 py-16 md:grid-cols-12 md:gap-8 md:py-20">
          <div className="md:col-span-4">
            <Link to="/" className="inline-block" aria-label="CAUVERAN - home">
              <FooterLogo />
            </Link>
            <p className="mt-5 text-[11px] uppercase tracking-[0.28em] text-gold">
              {site.tagline}
            </p>
            <p className="mt-7 max-w-xs text-sm leading-relaxed text-ivory/55">
              {site.description}
            </p>
          </div>

          <div className="md:col-span-2 md:col-start-6">
            <h2 className="text-[10px] uppercase tracking-[0.3em] text-ivory/40">Navigate</h2>
            <ul className="mt-6 space-y-3">
              {navLinks.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="text-sm text-ivory/70 transition-colors duration-300 hover:text-gold"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-[10px] uppercase tracking-[0.3em] text-ivory/40">Collections</h2>
            <ul className="mt-6 space-y-3">
              {featuredProducts.map((p) => (
                <li key={p.id}>
                  <Link
                    to={'/collections#' + p.id}
                    className="text-sm text-ivory/70 transition-colors duration-300 hover:text-gold"
                  >
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-[10px] uppercase tracking-[0.3em] text-ivory/40">
              Business Enquiries
            </h2>
            <ul className="mt-6 space-y-3 text-sm text-ivory/70">
              <li>
                <a href={mailHref} className="transition-colors duration-300 hover:text-gold">
                  {site.email}
                </a>
              </li>
              <li>
                <a href={telHref} className="transition-colors duration-300 hover:text-gold">
                  {site.phone}
                </a>
              </li>
              <li>{site.location}</li>
            </ul>
            {(site.instagram || site.linkedin) && (
              <div className="mt-7 flex gap-5 text-[10px] uppercase tracking-[0.24em] text-ivory/40">
                {site.instagram && (
                  <a
                    href={site.instagram}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="transition-colors duration-300 hover:text-gold"
                  >
                    Instagram
                  </a>
                )}
                {site.linkedin && (
                  <a
                    href={site.linkedin}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="transition-colors duration-300 hover:text-gold"
                  >
                    LinkedIn
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 py-8 text-[10px] uppercase tracking-[0.24em] text-ivory/40 md:flex-row md:items-center md:justify-between">
          <p>&copy; {year} CAUVERAN. All rights reserved.</p>
          <p>Brass &amp; Metalware Sourcing - India</p>
        </div>
      </div>
    </footer>
  );
}
