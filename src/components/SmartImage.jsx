import { useState } from 'react';

// Unsplash URLs can be resized on the fly, so we can build a real srcset.
function buildSrcSet(src) {
  if (!src || !src.includes('images.unsplash.com')) return undefined;
  return [600, 900, 1200, 1600, 2000]
    .map((w) => src.replace(/w=\d+/, 'w=' + w) + ' ' + w + 'w')
    .join(', ');
}

export default function SmartImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  priority = false,
  sizes = '(max-width: 768px) 100vw, 50vw',
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!src || failed) {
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

  return (
    <div className={'relative overflow-hidden bg-sand ' + className}>
      <img
        src={src}
        srcSet={buildSrcSet(src)}
        sizes={sizes}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onError={() => setFailed(true)}
        onLoad={() => setLoaded(true)}
        className={
          'h-full w-full object-cover transition-opacity duration-700 ease-lux ' +
          (loaded ? 'opacity-100' : 'opacity-0') +
          ' ' +
          imgClassName
        }
      />
    </div>
  );
}
