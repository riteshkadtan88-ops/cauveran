// Site-wide details, editable from the CMS under "Site Settings".
import raw from '../../content/site.json';

const defaults = {
  email: 'hello@cauveran.com',
  phone: '+91 00000 00000',
  location: 'India',
  tagline: 'Indian roots. A global outlook.',
  description:
    'CAUVERAN is a B2B brass and metalware sourcing brand connecting Indian craftsmanship with global business opportunities.',
  instagram: '',
  linkedin: '',
};

export const site = { ...defaults, ...raw };

export const telHref = 'tel:' + String(site.phone || '').replace(/[^\d+]/g, '');
export const mailHref = 'mailto:' + site.email;

export default site;
