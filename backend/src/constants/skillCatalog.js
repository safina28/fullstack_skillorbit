export const SKILL_CATEGORIES = [
  'Programming & DSA',
  'Web Development',
  'UI/UX & Design',
  'Data & Databases',
  'Cloud & DevOps',
  'AI & Machine Learning',
  'Mobile Development',
  'Communication & Career'
];

export const PROFICIENCY_LEVELS = ['beginner', 'intermediate', 'advanced'];

export const CORE_SKILLS = [
  {
    name: 'React & Modern Frontend',
    slug: 'react-modern-frontend',
    category: 'Web Development',
    description: 'Component architecture, hooks, state management, and responsive interfaces with React and Vite.',
    topics: ['Components', 'Hooks', 'Routing', 'REST Integration'],
    isFeatured: true
  },
  {
    name: 'Node.js & Express APIs',
    slug: 'nodejs-express-apis',
    category: 'Web Development',
    description: 'RESTful API design, middleware pipelines, JWT authentication, and server-side validation.',
    topics: ['Express', 'REST API', 'JWT Auth', 'Middleware'],
    isFeatured: true
  },
  {
    name: 'Python & Problem Solving',
    slug: 'python-problem-solving',
    category: 'Programming & DSA',
    description: 'Clean scripting, object-oriented fundamentals, algorithmic thinking, and interview problem solving.',
    topics: ['OOP', 'Data Structures', 'Algorithms', 'Scripting'],
    isFeatured: true
  },
  {
    name: 'UI/UX Design & Figma',
    slug: 'ui-ux-design-figma',
    category: 'UI/UX & Design',
    description: 'Wireframing, design systems, visual hierarchy, prototyping, and usability testing in Figma.',
    topics: ['Wireframes', 'Design Systems', 'Prototyping', 'Accessibility'],
    isFeatured: true
  },
  {
    name: 'MongoDB & SQL Databases',
    slug: 'mongodb-sql-databases',
    category: 'Data & Databases',
    description: 'Schema modeling, indexing, aggregation pipelines, relational normalization, and query optimization.',
    topics: ['Mongoose', 'PostgreSQL', 'Indexing', 'Aggregations'],
    isFeatured: true
  },
  {
    name: 'Data Structures & Algorithms',
    slug: 'data-structures-algorithms',
    category: 'Programming & DSA',
    description: 'Arrays, trees, graphs, dynamic programming, and time-space complexity analysis for technical rounds.',
    topics: ['Trees & Graphs', 'DP', 'Recursion', 'Complexity'],
    isFeatured: false
  },
  {
    name: 'Machine Learning Foundations',
    slug: 'machine-learning-foundations',
    category: 'AI & Machine Learning',
    description: 'Supervised and unsupervised learning, feature engineering, model evaluation, and scikit-learn workflows.',
    topics: ['Regression', 'Classification', 'Pandas', 'Model Evaluation'],
    isFeatured: false
  },
  {
    name: 'Git, Docker & Deployment',
    slug: 'git-docker-deployment',
    category: 'Cloud & DevOps',
    description: 'Collaborative Git workflows, containerizing full-stack services with Docker, and CI/CD basics.',
    topics: ['Git Branching', 'Docker', 'CI/CD', 'Linux CLI'],
    isFeatured: false
  },
  {
    name: 'Flutter & Mobile Apps',
    slug: 'flutter-mobile-apps',
    category: 'Mobile Development',
    description: 'Cross-platform mobile UI, navigation, local persistence, and REST API consumption.',
    topics: ['Widgets', 'State', 'Navigation', 'API Sync'],
    isFeatured: false
  },
  {
    name: 'Technical Communication & Demos',
    slug: 'technical-communication-demos',
    category: 'Communication & Career',
    description: 'Structuring project presentations, writing clear documentation, and articulating architecture decisions.',
    topics: ['Project Pitch', 'Documentation', 'Code Reviews', 'Mock Interviews'],
    isFeatured: true
  }
];

export const slugifySkill = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
