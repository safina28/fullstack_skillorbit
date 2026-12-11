import { useEffect, useState } from 'react';
import aanyaAvatar from '../../assets/partner-aanya.png';
import priyaAvatar from '../../assets/partner-priya.png';
import rohanAvatar from '../../assets/partner-rohan.png';

const IMAGE_PRESETS = {
  aanya: {
    src: aanyaAvatar,
    bg: 'bg-gradient-to-br from-[#fff0f5] to-[#f4b1cd]'
  },
  rohan: {
    src: rohanAvatar,
    bg: 'bg-gradient-to-br from-[#ecfdff] to-[#a2e1e8]'
  },
  priya: {
    src: priyaAvatar,
    bg: 'bg-gradient-to-br from-[#fff9e0] to-[#f4d981]'
  }
};

const CLAY_SPHERE_THEMES = {
  'orbit-violet': {
    gradient: 'radial-gradient(circle at 30% 28%, #b79eff 0%, #6d4aff 58%, #4728b8 100%)',
    text: 'text-white'
  },
  'orbit-cyan': {
    gradient: 'radial-gradient(circle at 30% 28%, #99eef7 0%, #0ea5b7 58%, #0a6e7c 100%)',
    text: 'text-white'
  },
  'orbit-peach': {
    gradient: 'radial-gradient(circle at 30% 28%, #ffd7c2 0%, #f07b67 58%, #b94a39 100%)',
    text: 'text-white'
  }
};

const CLAY_KEYS = ['orbit-violet', 'orbit-cyan', 'orbit-peach'];

export const AVATAR_PRESET_OPTIONS = [
  { id: 'auto', label: 'Auto 3D Badge' },
  { id: 'aanya', label: '3D Character · Aanya' },
  { id: 'rohan', label: '3D Character · Rohan' },
  { id: 'priya', label: '3D Character · Priya' },
  { id: 'orbit-violet', label: '3D Clay · Violet' },
  { id: 'orbit-cyan', label: '3D Clay · Cyan' },
  { id: 'orbit-peach', label: '3D Clay · Coral' }
];

const hashSeed = (value = '') => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
};

const getInitials = (name = 'Student') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SO';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const sizeMap = {
  xs: { box: 'h-8 w-8', text: 'text-[11px]' },
  sm: { box: 'h-10 w-10', text: 'text-xs' },
  md: { box: 'h-14 w-14', text: 'text-base' },
  lg: { box: 'h-16 w-16', text: 'text-lg' },
  xl: { box: 'h-20 w-20', text: 'text-xl' }
};

export function StudentAvatar({
  name = 'Student',
  profileImageUrl = '',
  avatarPreset = 'auto',
  size = 'md',
  className = ''
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const { box, text } = sizeMap[size] ?? sizeMap.md;

  useEffect(() => {
    setImageFailed(false);
  }, [profileImageUrl, avatarPreset]);

  if (profileImageUrl && !imageFailed) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-full border-2 border-white bg-violet-100 shadow-sm ${box} ${className}`}
      >
        <img
          src={profileImageUrl}
          alt={`${name} profile`}
          onError={() => setImageFailed(true)}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  if (!imageFailed && avatarPreset && IMAGE_PRESETS[avatarPreset]) {
    const preset = IMAGE_PRESETS[avatarPreset];
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-full border-2 border-white shadow-md ${preset.bg} ${box} ${className}`}
      >
        <img
          src={preset.src}
          alt={`${name} 3D avatar`}
          onError={() => setImageFailed(true)}
          referrerPolicy="no-referrer"
          className="h-[115%] w-[115%] max-w-none -translate-x-[6%] translate-y-[2%] object-cover object-top"
        />
      </div>
    );
  }

  const clayKey = CLAY_SPHERE_THEMES[avatarPreset]
    ? avatarPreset
    : CLAY_KEYS[hashSeed(name) % CLAY_KEYS.length];
  const theme = CLAY_SPHERE_THEMES[clayKey];

  return (
    <div
      style={{ background: theme.gradient }}
      className={`clay-sphere relative flex shrink-0 items-center justify-center rounded-full border-2 border-white font-display font-extrabold tracking-tight select-none ${theme.text} ${box} ${text} ${className}`}
      aria-label={`${name} avatar`}
    >
      <span className="drop-shadow-xs">{getInitials(name)}</span>
    </div>
  );
}
