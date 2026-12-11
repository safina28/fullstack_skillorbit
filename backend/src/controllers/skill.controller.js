import mongoose from 'mongoose';
import { SKILL_CATEGORIES, slugifySkill } from '../constants/skillCatalog.js';
import { Skill } from '../models/Skill.js';
import { UserSkill } from '../models/UserSkill.js';
import { ensureCoreSkills } from '../services/skillCatalog.service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const publicUserFields = 'name college course semester availability profileImageUrl avatarPreset';

export const listSkills = asyncHandler(async (req, res) => {
  await ensureCoreSkills();

  const { q = '', category = '', mode = '', featured = '', sort = 'popular' } = req.query;
  const filter = {};

  if (category && category !== 'All') {
    filter.category = category;
  }
  if (featured === 'true') {
    filter.isFeatured = true;
  }
  if (q.trim()) {
    const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { category: regex }, { topics: regex }];
  }

  const [skills, counts] = await Promise.all([
    Skill.find(filter).lean(),
    UserSkill.aggregate([
      {
        $group: {
          _id: { skill: '$skill', type: '$type' },
          count: { $sum: 1 }
        }
      }
    ])
  ]);

  const countMap = new Map();
  for (const row of counts) {
    const skillId = String(row._id.skill);
    const current = countMap.get(skillId) ?? { teachCount: 0, learnCount: 0 };
    if (row._id.type === 'teach') current.teachCount = row.count;
    if (row._id.type === 'learn') current.learnCount = row.count;
    countMap.set(skillId, current);
  }

  let enriched = skills.map((skill) => {
    const stats = countMap.get(String(skill._id)) ?? { teachCount: 0, learnCount: 0 };
    return {
      ...skill,
      id: String(skill._id),
      teachCount: stats.teachCount,
      learnCount: stats.learnCount,
      totalLearners: stats.teachCount + stats.learnCount
    };
  });

  if (mode === 'teach') {
    enriched = enriched.filter((item) => item.teachCount > 0);
  } else if (mode === 'learn') {
    enriched = enriched.filter((item) => item.learnCount > 0);
  }

  if (sort === 'alpha') {
    enriched.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    enriched.sort(
      (a, b) =>
        b.totalLearners - a.totalLearners ||
        Number(b.isFeatured) - Number(a.isFeatured) ||
        a.name.localeCompare(b.name)
    );
  }

  res.json({
    success: true,
    data: {
      skills: enriched,
      categories: SKILL_CATEGORIES
    }
  });
});

export const getSkillBySlug = asyncHandler(async (req, res) => {
  await ensureCoreSkills();
  const skill = await Skill.findOne({ slug: req.params.slug.toLowerCase() }).lean();
  if (!skill) throw new ApiError(404, 'Skill not found');

  const entries = await UserSkill.find({ skill: skill._id })
    .populate({ path: 'user', select: publicUserFields, match: { isActive: true } })
    .lean();

  const teachers = [];
  const learners = [];

  for (const entry of entries) {
    if (!entry.user) continue;
    const item = {
      id: String(entry._id),
      proficiency: entry.proficiency,
      notes: entry.notes,
      student: {
        id: String(entry.user._id),
        name: entry.user.name,
        college: entry.user.college,
        course: entry.user.course,
        semester: entry.user.semester,
        availability: entry.user.availability,
        profileImageUrl: entry.user.profileImageUrl,
        avatarPreset: entry.user.avatarPreset
      }
    };
    if (entry.type === 'teach') teachers.push(item);
    else learners.push(item);
  }

  res.json({
    success: true,
    data: {
      skill: {
        ...skill,
        id: String(skill._id),
        teachCount: teachers.length,
        learnCount: learners.length
      },
      teachers,
      learners
    }
  });
});

export const getMySkills = asyncHandler(async (req, res) => {
  const entries = await UserSkill.find({ user: req.user._id })
    .populate('skill')
    .sort({ createdAt: -1 })
    .lean();

  const items = entries
    .filter((entry) => entry.skill)
    .map((entry) => ({
      id: String(entry._id),
      type: entry.type,
      proficiency: entry.proficiency,
      notes: entry.notes,
      createdAt: entry.createdAt,
      skill: {
        id: String(entry.skill._id),
        name: entry.skill.name,
        slug: entry.skill.slug,
        category: entry.skill.category,
        description: entry.skill.description
      }
    }));

  res.json({
    success: true,
    data: {
      skills: items,
      teachSkills: items.filter((item) => item.type === 'teach'),
      learnSkills: items.filter((item) => item.type === 'learn')
    }
  });
});

export const addMySkill = asyncHandler(async (req, res) => {
  await ensureCoreSkills();
  const { skillId, name, category, description, type, proficiency, notes } = req.body;

  let skill;
  if (skillId) {
    if (!mongoose.isValidObjectId(skillId)) throw new ApiError(400, 'Invalid skill identifier');
    skill = await Skill.findById(skillId);
    if (!skill) throw new ApiError(404, 'Selected skill was not found');
  } else {
    const slug = slugifySkill(name);
    if (!slug) throw new ApiError(400, 'Enter a valid skill name');
    skill = await Skill.findOne({ slug });
    if (!skill) {
      skill = await Skill.create({
        name: name.trim(),
        slug,
        category,
        description: description?.trim() || `${name.trim()} peer learning and project collaboration.`,
        createdBy: req.user._id
      });
    }
  }

  const duplicate = await UserSkill.exists({ user: req.user._id, skill: skill._id, type });
  if (duplicate) {
    throw new ApiError(409, `This skill is already in your "${type === 'teach' ? 'Can Teach' : 'Want to Learn'}" list`);
  }

  const created = await UserSkill.create({
    user: req.user._id,
    skill: skill._id,
    type,
    proficiency,
    notes: notes ?? ''
  });

  res.status(201).json({
    success: true,
    message: 'Skill added to your Skill DNA',
    data: {
      userSkill: {
        id: String(created._id),
        type: created.type,
        proficiency: created.proficiency,
        notes: created.notes,
        skill: {
          id: String(skill._id),
          name: skill.name,
          slug: skill.slug,
          category: skill.category,
          description: skill.description
        }
      }
    }
  });
});

export const updateMySkill = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid skill entry ID');

  const entry = await UserSkill.findOne({ _id: req.params.id, user: req.user._id }).populate('skill');
  if (!entry) throw new ApiError(404, 'Skill entry not found');

  if (req.body.proficiency !== undefined) entry.proficiency = req.body.proficiency;
  if (req.body.notes !== undefined) entry.notes = req.body.notes;
  await entry.save();

  res.json({
    success: true,
    message: 'Skill entry updated',
    data: {
      userSkill: {
        id: String(entry._id),
        type: entry.type,
        proficiency: entry.proficiency,
        notes: entry.notes,
        skill: entry.skill
          ? {
              id: String(entry.skill._id),
              name: entry.skill.name,
              slug: entry.skill.slug,
              category: entry.skill.category,
              description: entry.skill.description
            }
          : null
      }
    }
  });
});

export const deleteMySkill = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid skill entry ID');

  const deleted = await UserSkill.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!deleted) throw new ApiError(404, 'Skill entry not found');

  res.json({ success: true, message: 'Skill removed from your Skill DNA' });
});
