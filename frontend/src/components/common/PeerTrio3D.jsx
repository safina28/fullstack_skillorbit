import aanyaAvatar from '../../assets/partner-aanya.png';
import priyaAvatar from '../../assets/partner-priya.png';
import rohanAvatar from '../../assets/partner-rohan.png';

const CHARACTERS = [
  {
    src: aanyaAvatar,
    name: 'Aanya',
    role: 'UI/UX & Frontend',
    bg: 'from-[#fff0f5] to-[#f4b1cd]',
    delay: '0s'
  },
  {
    src: rohanAvatar,
    name: 'Rohan',
    role: 'Python & APIs',
    bg: 'from-[#ecfdff] to-[#a2e1e8]',
    delay: '-1.3s'
  },
  {
    src: priyaAvatar,
    name: 'Priya',
    role: 'React & Databases',
    bg: 'from-[#fff9e0] to-[#f4d981]',
    delay: '-2.4s'
  }
];

export function PeerTrio3D({ compact = false }) {
  return (
    <div className="relative flex items-center justify-center">
      <div className={`grid grid-cols-3 items-end ${compact ? 'gap-2.5' : 'gap-4'}`}>
        {CHARACTERS.map((char, idx) => (
          <div
            key={char.name}
            style={{ animationDelay: char.delay }}
            className={`clay-surface hero-chip-float group flex flex-col items-center rounded-2xl transition duration-300 hover:-translate-y-1.5 ${
              compact ? 'p-2.5' : 'p-3.5 sm:p-4'
            } ${idx === 1 ? '-translate-y-2' : ''}`}
          >
            <div
              className={`relative overflow-hidden rounded-full border-2 border-white bg-gradient-to-br shadow-md ${char.bg} ${
                compact ? 'h-14 w-14 sm:h-16 sm:w-16' : 'h-20 w-20 sm:h-24 sm:w-24'
              }`}
            >
              <img
                src={char.src}
                alt={`${char.name} 3D student character`}
                className="h-[115%] w-[115%] max-w-none -translate-x-[6%] translate-y-[2%] object-cover object-top transition duration-300 group-hover:scale-105"
              />
            </div>
            {!compact && (
              <div className="mt-2.5 text-center">
                <p className="text-xs font-bold text-[#1e1b2e]">{char.name}</p>
                <p className="text-[11px] text-[#5e5873]">{char.role}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
