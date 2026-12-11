import {
  Bot,
  Braces,
  Cloud,
  Code2,
  Database,
  Figma,
  MessageSquare,
  Smartphone
} from 'lucide-react';

export const SKILL_CATEGORIES = [
  'All',
  'Programming & DSA',
  'Web Development',
  'UI/UX & Design',
  'Data & Databases',
  'Cloud & DevOps',
  'AI & Machine Learning',
  'Mobile Development',
  'Communication & Career'
];

export const CATEGORY_META = {
  'Programming & DSA': {
    icon: Braces,
    badgeBg: 'bg-violet-50 text-violet-700 border-violet-200',
    iconWrap: 'bg-violet-100 text-violet-700',
    summary: 'Core programming logic, problem-solving patterns, and technical interview preparation.'
  },
  'Web Development': {
    icon: Code2,
    badgeBg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    iconWrap: 'bg-cyan-100 text-cyan-700',
    summary: 'Modern frontend interfaces, RESTful APIs, authentication, and full-stack architecture.'
  },
  'UI/UX & Design': {
    icon: Figma,
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
    iconWrap: 'bg-rose-100 text-rose-700',
    summary: 'Wireframing, visual hierarchy, Figma systems, and accessible user experiences.'
  },
  'Data & Databases': {
    icon: Database,
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    iconWrap: 'bg-amber-100 text-amber-700',
    summary: 'Schema design, MongoDB aggregations, relational SQL, and performance indexing.'
  },
  'Cloud & DevOps': {
    icon: Cloud,
    badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
    iconWrap: 'bg-sky-100 text-sky-700',
    summary: 'Version control workflows, containerization, deployment pipelines, and Linux tooling.'
  },
  'AI & Machine Learning': {
    icon: Bot,
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconWrap: 'bg-emerald-100 text-emerald-700',
    summary: 'Data preprocessing, supervised modeling, evaluation metrics, and applied ML.'
  },
  'Mobile Development': {
    icon: Smartphone,
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    iconWrap: 'bg-indigo-100 text-indigo-700',
    summary: 'Cross-platform mobile components, state management, and API synchronization.'
  },
  'Communication & Career': {
    icon: MessageSquare,
    badgeBg: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    iconWrap: 'bg-fuchsia-100 text-fuchsia-700',
    summary: 'Technical demos, architecture storytelling, peer code reviews, and mock interviews.'
  }
};

export const CATALOG_FALLBACK_SKILLS = [
  {
    id: 'catalog-react',
    name: 'React & Modern Frontend',
    slug: 'react-modern-frontend',
    category: 'Web Development',
    description: 'Component architecture, hooks, state management, and responsive interfaces with React and Vite.',
    topics: ['Components', 'Hooks', 'Routing', 'REST Integration'],
    isFeatured: true,
    teachCount: 0,
    learnCount: 0
  },
  {
    id: 'catalog-node',
    name: 'Node.js & Express APIs',
    slug: 'nodejs-express-apis',
    category: 'Web Development',
    description: 'RESTful API design, middleware pipelines, JWT authentication, and server-side validation.',
    topics: ['Express', 'REST API', 'JWT Auth', 'Middleware'],
    isFeatured: true,
    teachCount: 0,
    learnCount: 0
  },
  {
    id: 'catalog-python',
    name: 'Python & Problem Solving',
    slug: 'python-problem-solving',
    category: 'Programming & DSA',
    description: 'Clean scripting, object-oriented fundamentals, algorithmic thinking, and interview problem solving.',
    topics: ['OOP', 'Data Structures', 'Algorithms', 'Scripting'],
    isFeatured: true,
    teachCount: 0,
    learnCount: 0
  },
  {
    id: 'catalog-figma',
    name: 'UI/UX Design & Figma',
    slug: 'ui-ux-design-figma',
    category: 'UI/UX & Design',
    description: 'Wireframing, design systems, visual hierarchy, prototyping, and usability testing in Figma.',
    topics: ['Wireframes', 'Design Systems', 'Prototyping', 'Accessibility'],
    isFeatured: true,
    teachCount: 0,
    learnCount: 0
  },
  {
    id: 'catalog-db',
    name: 'MongoDB & SQL Databases',
    slug: 'mongodb-sql-databases',
    category: 'Data & Databases',
    description: 'Schema modeling, indexing, aggregation pipelines, relational normalization, and query optimization.',
    topics: ['Mongoose', 'PostgreSQL', 'Indexing', 'Aggregations'],
    isFeatured: true,
    teachCount: 0,
    learnCount: 0
  },
  {
    id: 'catalog-dsa',
    name: 'Data Structures & Algorithms',
    slug: 'data-structures-algorithms',
    category: 'Programming & DSA',
    description: 'Arrays, trees, graphs, dynamic programming, and time-space complexity analysis for technical rounds.',
    topics: ['Trees & Graphs', 'DP', 'Recursion', 'Complexity'],
    isFeatured: false,
    teachCount: 0,
    learnCount: 0
  },
  {
    id: 'catalog-ml',
    name: 'Machine Learning Foundations',
    slug: 'machine-learning-foundations',
    category: 'AI & Machine Learning',
    description: 'Supervised and unsupervised learning, feature engineering, model evaluation, and scikit-learn workflows.',
    topics: ['Regression', 'Classification', 'Pandas', 'Model Evaluation'],
    isFeatured: false,
    teachCount: 0,
    learnCount: 0
  },
  {
    id: 'catalog-devops',
    name: 'Git, Docker & Deployment',
    slug: 'git-docker-deployment',
    category: 'Cloud & DevOps',
    description: 'Collaborative Git workflows, containerizing full-stack services with Docker, and CI/CD basics.',
    topics: ['Git Branching', 'Docker', 'CI/CD', 'Linux CLI'],
    isFeatured: false,
    teachCount: 0,
    learnCount: 0
  },
  {
    id: 'catalog-flutter',
    name: 'Flutter & Mobile Apps',
    slug: 'flutter-mobile-apps',
    category: 'Mobile Development',
    description: 'Cross-platform mobile UI, navigation, local persistence, and REST API consumption.',
    topics: ['Widgets', 'State', 'Navigation', 'API Sync'],
    isFeatured: false,
    teachCount: 0,
    learnCount: 0
  },
  {
    id: 'catalog-comm',
    name: 'Technical Communication & Demos',
    slug: 'technical-communication-demos',
    category: 'Communication & Career',
    description: 'Structuring project presentations, writing clear documentation, and articulating architecture decisions.',
    topics: ['Project Pitch', 'Documentation', 'Code Reviews', 'Mock Interviews'],
    isFeatured: true,
    teachCount: 0,
    learnCount: 0
  }
];

export const getCategoryMeta = (category) =>
  CATEGORY_META[category] ?? {
    icon: Code2,
    badgeBg: 'bg-slate-100 text-slate-700 border-slate-200',
    iconWrap: 'bg-slate-100 text-slate-700',
    summary: 'Peer-driven technical and academic skill area.'
  };
