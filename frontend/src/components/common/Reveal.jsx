import { useEffect, useRef, useState } from 'react';

export function Reveal({
  children,
  delay = 0,
  variant = 'up',
  className = '',
  as: Component = 'div'
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform = {
    up: 'translate-y-5 opacity-0',
    down: '-translate-y-4 opacity-0',
    left: 'translate-x-5 opacity-0',
    right: '-translate-x-5 opacity-0',
    scale: 'scale-[0.97] opacity-0'
  }[variant] ?? 'translate-y-5 opacity-0';

  return (
    <Component
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? 'translate-x-0 translate-y-0 scale-100 opacity-100' : hiddenTransform
      } ${className}`}
    >
      {children}
    </Component>
  );
}
