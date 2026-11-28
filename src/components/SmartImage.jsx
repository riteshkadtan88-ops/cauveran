import { useState } from 'react';

// Unsplash URLs can be resized on the fly, so we can build a real srcset.
function buildSrcSet(src) {
  if (!src || !src.includes('images.unsplash.com')) return undefined;
  return [600, 900, 1200, 1600, 2000]
    .map((w) => src.replace(/w=\d+/, 'w=' + w) + ' ' + w + 'w')
    .join(', ');
}

function Placeholder({ alt, className }) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={
        'flex items-center justify-center bg-gradient-to-br from-sand via-ivory to-stone/60 ' +
        className
      }
    >
      <span className="max-w-[80%] text-center font-display text-xs uppercase tracking-[0.34em] text-brown/60">
        {alt}
      </span>
    </div>
  );
}

export default function SmartImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  priority = false,
  sizes = '(max-width: 768px) 100vw, 50vw',
  // 'cover'   - fills the box, may crop (use for hero / background images)
  // 'contain' - whole image always visible inside the box, never cropped
  // 'natural' - no box at all, image keeps its own height, never cropped
  fit = 'cover',
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!src || failed) {
    return <Placeholder alt={alt} className={className || 'aspect-[4/5] w-full'} />;
  }

  const common = {
    src,
    srcSet: buildSrcSet(src),
    sizes,
    alt,
    loading: priority ? 'eager' : 'lazy',
    decoding: priority ? 'sync' : 'async',
    fetchPriority: priority ? 'high' : 'auto',
    onError: () => setFailed(true),
    onLoad: () => setLoaded(true),
  };

  const fade = 'transition-opacity duration-700 ease-lux ' + (loaded ? 'opacity-100' : 'opacity-0');

  // Natural: the image sets its own height, so nothing is ever cut off.
  if (fit === 'natural') {
    return (
      <div className={'overflow-hidden ' + className}>
        <img {...common} className={'block h-auto w-full ' + fade + ' ' + imgClassName} />
      </div>
    );
  }

  return (
    <div className={'relative overflow-hidden bg-sand ' + className}>
      <img
        {...common}
        className={
          'h-full w-full ' +
          (fit === 'contain' ? 'object-contain' : 'object-cover') +
          ' ' +
          fade +
          ' ' +
          imgClassName
        }
      />
    </div>
  );
}
