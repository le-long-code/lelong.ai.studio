'use client';

import { useState } from 'react';
import Image, { type ImageProps } from 'next/image';
import { ImageOff } from 'lucide-react';

type ResilientImageProps = Omit<ImageProps, 'src'> & {
  src: string;
  fallbackTitle?: string;
};

export default function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className,
  fill,
  sizes,
  priority,
  ...rest
}: ResilientImageProps) {
  const [fallbackStage, setFallbackStage] = useState<'next' | 'img' | 'css'>('next');

  if (fallbackStage === 'css') {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-100 via-zinc-200/70 to-zinc-100 p-6 text-center dark:from-zinc-900 dark:via-zinc-800/70 dark:to-zinc-900 ${
          fill ? 'absolute inset-0 h-full w-full' : 'h-full w-full min-h-[200px]'
        }`}
      >
        <ImageOff className="h-6 w-6 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
        <p className="max-w-xs text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {fallbackTitle ?? alt}
        </p>
      </div>
    );
  }

  if (fallbackStage === 'img') {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFallbackStage('css')}
        className={fill ? `absolute inset-0 h-full w-full ${className ?? ''}` : className}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      sizes={sizes}
      priority={priority}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFallbackStage('img')}
      {...rest}
    />
  );
}
