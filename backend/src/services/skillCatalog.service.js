import { CORE_SKILLS } from '../constants/skillCatalog.js';
import { Skill } from '../models/Skill.js';

let seeded = false;

export const ensureCoreSkills = async () => {
  if (seeded) return;
  const operations = CORE_SKILLS.map((skill) => ({
    updateOne: {
      filter: { slug: skill.slug },
      update: { $setOnInsert: skill },
      upsert: true
    }
  }));
  await Skill.bulkWrite(operations, { ordered: false });
  seeded = true;
};

export const resetCoreSkillsFlag = () => {
  seeded = false;
};
