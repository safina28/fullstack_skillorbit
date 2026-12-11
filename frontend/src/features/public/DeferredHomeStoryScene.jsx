import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const HomeStoryScene = lazy(() =>
  import('./HomeStoryScene').then(({ HomeStoryScene: Scene }) => ({ default: Scene }))
);

function ScenePlaceholder() {
  return <div aria-hidden="true" className="w-full" style={{ aspectRatio: '1.08' }} />;
}

export function DeferredHomeStoryScene() {
  const sceneRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const node = sceneRef.current;
    if (!node) return undefined;

    if (!('IntersectionObserver' in window)) {
      setShouldLoad(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '180px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={sceneRef}
      className="order-1 mx-auto w-full max-w-[560px] lg:order-2"
    >
      {shouldLoad ? (
        <Suspense fallback={<ScenePlaceholder />}>
          <HomeStoryScene />
        </Suspense>
      ) : (
        <ScenePlaceholder />
      )}
    </div>
  );
}
