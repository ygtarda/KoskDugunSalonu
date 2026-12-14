'use client';

import Image, { type ImageProps } from 'next/image';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import PhotoRetry, { useReconnect } from './PhotoRetry';
import { MediaSkeleton } from './Skeleton';

// The existing positioned photo frame owns the dimensions and any slide animation.
export default function LoadingImage({ onLoad, onError, showSkeleton = true, retryMode = 'button', ...props }: ImageProps & { showSkeleton?: boolean; retryMode?: 'button' | 'auto' | 'parent' }) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  function retry() {
    setFailed(false);
    setAttempt(value => value + 1);
  }
  useReconnect(failed && retryMode !== 'parent', retry);

  // Next 14 reassigns img.src when the error handler changes. Keep its identity
  // stable even when a carousel rerenders with a new per-slide callback.
  const errorHandler = useRef(onError);
  useLayoutEffect(() => { errorHandler.current = onError; }, [onError]);
  const handleError = useCallback<NonNullable<ImageProps['onError']>>(event => {
    setPending(false);
    setFailed(true);
    errorHandler.current?.(event);
  }, []);

  const checkImage = useCallback((image: HTMLImageElement | null) => {
    if (image) setPending(!image.complete);
  }, []);

  return (
    <>
      <Image key={attempt} {...props} alt={props.alt} ref={checkImage} data-load-error={failed || undefined}
        onLoad={event => { setPending(false); setFailed(false); onLoad?.(event); }}
        onError={handleError}
      />
      {failed && retryMode === 'button' && <PhotoRetry label={props.alt} retry={retry} />}
      {showSkeleton && pending && <MediaSkeleton preview={props.placeholder === 'blur'} />}
    </>
  );
}
