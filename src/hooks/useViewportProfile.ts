import { useEffect, useState } from 'react';

export function useViewportProfile() {
  const [profile, setProfile] = useState(() => {
    if (typeof window === 'undefined') {
      return { isMobile: false, isPortrait: false };
    }
    return {
      isMobile: window.innerWidth < 768,
      isPortrait: window.innerHeight > window.innerWidth,
    };
  });

  useEffect(() => {
    const update = () => {
      setProfile({
        isMobile: window.innerWidth < 768,
        isPortrait: window.innerHeight > window.innerWidth,
      });
    };
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return profile;
}
