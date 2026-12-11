import studentsSharingNotes from '../../assets/students-notes-exchange-3d.jpg';
import './HomeStoryScene.css';

const SKILL_CARDS = [
  { id: 'python', label: 'Python', mark: 'Py' },
  { id: 'web', label: 'Web Dev', mark: 'WD' },
  { id: 'design', label: 'UI / UX', mark: 'UI' },
  { id: 'data', label: 'Data Science', mark: 'DS' }
];

export function HomeStoryScene() {
  return (
    <div className="home-story-scene">
      <svg className="home-story-orbits" viewBox="0 0 560 520" aria-hidden="true">
        <ellipse cx="280" cy="260" rx="246" ry="176" transform="rotate(-18 280 260)" />
        <ellipse cx="280" cy="260" rx="222" ry="204" transform="rotate(32 280 260)" />
      </svg>

      <svg className="home-story-connections" viewBox="0 0 560 520" aria-hidden="true">
        <defs>
          <radialGradient id="story-node-lavender">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.35" stopColor="#b9a6ff" />
            <stop offset="1" stopColor="#7557df" />
          </radialGradient>
          <radialGradient id="story-node-blue">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.42" stopColor="#9be5ed" />
            <stop offset="1" stopColor="#46aab7" />
          </radialGradient>
        </defs>
        <path d="M52 175C136 108 175 122 232 166M324 104c83-24 112 4 168 65M44 360c77 36 115 24 164-12m184 84c46-36 75-83 120-95" />
        <circle cx="52" cy="175" r="8" fill="url(#story-node-lavender)" />
        <circle cx="232" cy="166" r="5" fill="url(#story-node-blue)" />
        <circle cx="324" cy="104" r="7" fill="url(#story-node-blue)" />
        <circle cx="492" cy="169" r="9" fill="url(#story-node-lavender)" />
        <circle cx="44" cy="360" r="7" fill="url(#story-node-blue)" />
        <circle cx="208" cy="348" r="5" fill="url(#story-node-lavender)" />
        <circle cx="392" cy="432" r="7" fill="url(#story-node-lavender)" />
        <circle cx="516" cy="337" r="6" fill="url(#story-node-blue)" />
      </svg>

      <figure className="home-story-students">
        <img
          src={studentsSharingNotes}
          alt="Two students sharing notes and learning from each other"
          width="1024"
          height="1024"
          loading="lazy"
          decoding="async"
        />
      </figure>

      <div className="home-story-decorations" aria-hidden="true">
        <div className="home-story-laptop home-story-float">
          <div className="home-story-laptop-screen">
            <div className="home-story-dashboard">
              <div className="home-story-dashboard-top">
                <span>Learning plan</span>
                <span className="home-story-dashboard-dot" />
              </div>
              <div className="home-story-dashboard-content">
                <span className="home-story-dashboard-sidebar" />
                <span className="home-story-dashboard-chart" />
                <span className="home-story-dashboard-row" />
                <span className="home-story-dashboard-row home-story-dashboard-row--short" />
              </div>
            </div>
          </div>
          <div className="home-story-laptop-base" />
        </div>

        {SKILL_CARDS.map(({ id, label, mark }) => (
          <div
            key={id}
            className={`home-story-skill home-story-skill--${id}`}
          >
            <span className="home-story-skill-icon">{mark}</span>
            <span>{label}</span>
          </div>
        ))}

        <div className="home-story-books home-story-float">
          <span className="home-story-book home-story-book--lavender" />
          <span className="home-story-book home-story-book--pink" />
          <span className="home-story-book home-story-book--blue" />
        </div>

        <svg className="home-story-trophy home-story-float" viewBox="0 0 72 84">
          <defs>
            <linearGradient id="story-trophy-gold" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#fff0bd" />
              <stop offset="0.5" stopColor="#f4c86d" />
              <stop offset="1" stopColor="#d99537" />
            </linearGradient>
          </defs>
          <path d="M18 10h36v14c0 16-8 26-18 29-10-3-18-13-18-29V10Z" fill="url(#story-trophy-gold)" />
          <path d="M18 16H8v8c0 11 7 17 17 18m29-26h10v8c0 11-7 17-17 18" fill="none" stroke="#e9b856" strokeWidth="6" strokeLinecap="round" />
          <path d="M33 53h6v13h-6zM25 67h22v7H25z" fill="url(#story-trophy-gold)" />
          <path d="M36 17l2.5 5.2 5.8.8-4.2 4 .9 5.7-5-2.7-5 2.7.9-5.7-4.2-4 5.8-.8z" fill="#fff9e8" opacity=".92" />
        </svg>

        <svg className="home-story-puzzle home-story-float" viewBox="0 0 92 70">
          <defs>
            <linearGradient id="story-puzzle-purple" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#c9bbff" />
              <stop offset="1" stopColor="#8d74ed" />
            </linearGradient>
            <linearGradient id="story-puzzle-blue" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#b7f0f3" />
              <stop offset="1" stopColor="#69cbd6" />
            </linearGradient>
          </defs>
          <path d="M7 12h25c-2-9 12-12 14-3 1 4-2 7-5 8v12H27c2-9-12-12-14-3-1 4 2 7 5 8v12H7V12Z" fill="url(#story-puzzle-purple)" />
          <path d="M46 29h14c-2-9 12-12 14-3 1 4-2 7-5 8v24H46V45c-9 2-12-12-3-14 1-.3 2-.3 3-0.1V29Z" fill="url(#story-puzzle-blue)" />
        </svg>

        <span className="home-story-orb home-story-orb--pink" />
        <span className="home-story-orb home-story-orb--blue" />
      </div>
    </div>
  );
}
