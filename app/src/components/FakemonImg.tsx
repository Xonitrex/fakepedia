import React, { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../utils/assets';

interface FakemonImgProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
}

/**
 * Displays a Fakémon artwork/sprite and automatically applies crisp
 * nearest-neighbor scaling (`pixelated`) for small pixel-art sprites
 * (<= 128×128 px) while keeping larger photos/artworks smoothly scaled.
 */
export const FakemonImg: React.FC<FakemonImgProps> = ({
  src,
  alt,
  className = '',
  onLoad,
  ...rest
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [isSmallSprite, setIsSmallSprite] = useState(false);
  const resolvedSrc = assetUrl(src);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setIsSmallSprite(el.naturalWidth <= 128 && el.naturalHeight <= 128);
    } else {
      setIsSmallSprite(false);
    }
  }, [resolvedSrc]);

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const el = e.currentTarget;
    setIsSmallSprite(el.naturalWidth <= 128 && el.naturalHeight <= 128);
    if (onLoad) onLoad(e);
  };

  return (
    <img
      ref={imgRef}
      src={resolvedSrc}
      alt={alt}
      className={`${className}${isSmallSprite ? ' pixelated' : ''}`.trim()}
      onLoad={handleLoad}
      {...rest}
    />
  );
};
