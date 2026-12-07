'use client';

import { useState } from 'react';
import Image, { type ImageProps } from 'next/image';

type ResilientImageProps = Omit<ImageProps, 'src'> & {
  src: string;
};

export default function ResilientImage({
  src,
  alt,
  className,
  fill,
  sizes,
  priority,
  ...rest
}: ResilientImageProps) {
  const [fallbackToDirect, setFallbackToDirect] = useState(false);

  if (fallbackToDirect) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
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
      onError={() => setFallbackToDirect(true)}
      {...rest}
    />
  );
}
