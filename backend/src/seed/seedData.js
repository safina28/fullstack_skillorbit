import { connectDatabase } from '../config/database.js';
import { validateEnvironment } from '../config/env.js';
import { Skill } from '../models/Skill.js';
import { User } from '../models/User.js';
import { UserSkill } from '../models/UserSkill.js';
import { ensureCoreSkills } from '../services/skillCatalog.service.js';

const sampleStudents = [
  {
    name: 'Aanya Mehta',
    email: 'aanya.mehta@skillorbit.edu',
    college: 'National Institute of Design & Tech',
    course: 'MCA',
    semester: 3,
    bio: 'Focused on accessible UI systems, user research, and turning product ideas into Figma prototypes.',
    availability: 'Weekdays 6 PM - 8 PM',
    avatarPreset: 'aanya',
    teach: [{ slug: 'ui-ux-design-figma', proficiency: 'advanced', notes: 'Design systems & Figma auto-layout' }],
    learn: [{ slug: 'react-modern-frontend', proficiency: 'beginner', notes: 'Building interactive React components' }]
  },
  {
    name: 'Rohan Khanna',
    email: 'rohan.khanna@skillorbit.edu',
    college: 'Institute of Engineering & Sciences',
    course: 'MCA',
    semester: 4,
    bio: 'Backend enthusiast exploring distributed APIs, Python automation, and query performance.',
    availability: 'Weekends & Tue/Thu evenings',
    avatarPreset: 'rohan',
    teach: [
      { slug: 'python-problem-solving', proficiency: 'advanced', notes: 'Algorithmic problem solving & clean Python' },
      { slug: 'nodejs-express-apis', proficiency: 'intermediate', notes: 'Express REST APIs & JWT auth' }
    ],
    learn: [{ slug: 'mongodb-sql-databases', proficiency: 'intermediate', notes: 'Indexing and aggregation pipelines' }]
  },
  {
    name: 'Priya Shah',
    email: 'priya.shah@skillorbit.edu',
    college: 'City School of Computing',
    course: 'B.Tech CSE',
    semester: 6,
    bio: 'Building full-stack student tools and mentoring juniors on database modeling and frontend craft.',
    availability: 'Mon/Wed/Fri 7 PM - 9 PM',
    avatarPreset: 'priya',
    teach: [
      { slug: 'react-modern-frontend', proficiency: 'advanced', notes: 'React Router, hooks, and responsive UI' },
      { slug: 'mongodb-sql-databases', proficiency: 'intermediate', notes: 'Schema design for web apps' }
    ],
    learn: [{ slug: 'git-docker-deployment', proficiency: 'beginner', notes: 'Dockerizing full-stack projects' }]
  },
  {
    name: 'Kabir Verma',
    email: 'kabir.verma@skillorbit.edu',
    college: 'Metropolitan Technical University',
    course: 'MCA',
    semester: 2,
    bio: 'Passionate about DevOps workflows, containerization, and clean project documentation.',
    availability: 'Flexible evenings',
    avatarPreset: 'orbit-cyan',
    teach: [{ slug: 'git-docker-deployment', proficiency: 'intermediate', notes: 'Git branching & Docker Compose' }],
    learn: [{ slug: 'ui-ux-design-figma', proficiency: 'beginner', notes: 'Component spacing & typography' }]
  }
];

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Demo data seeding is disabled in production.');
  }

  const seedPassword = process.env.SEED_USER_PASSWORD;
  if (!seedPassword || seedPassword.length < 8) {
    throw new Error('Set SEED_USER_PASSWORD to a unique value of at least 8 characters before seeding.');
  }

  validateEnvironment();
  await connectDatabase();
  await ensureCoreSkills();

  const skills = await Skill.find().lean();
  const skillBySlug = new Map(skills.map((s) => [s.slug, s]));

  for (const entry of sampleStudents) {
    let user = await User.findOne({ email: entry.email });
    if (!user) {
      user = await User.create({
        name: entry.name,
        email: entry.email,
        password: seedPassword,
        college: entry.college,
        course: entry.course,
        semester: entry.semester,
        bio: entry.bio,
        availability: entry.availability,
        avatarPreset: entry.avatarPreset
      });
    }

    const upsertSkills = async (list, type) => {
      for (const item of list) {
        const skill = skillBySlug.get(item.slug);
        if (!skill) continue;
        await UserSkill.updateOne(
          { user: user._id, skill: skill._id, type },
          { $setOnInsert: { proficiency: item.proficiency, notes: item.notes } },
          { upsert: true }
        );
      }
    };

    await upsertSkills(entry.teach, 'teach');
    await upsertSkills(entry.learn, 'learn');
  }

  console.info('SkillOrbit seed completed successfully.');
  process.exit(0);
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
