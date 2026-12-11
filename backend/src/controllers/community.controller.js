import { SKILL_CATEGORIES } from '../constants/skillCatalog.js';
import { Connection } from '../models/Connection.js';
import { Skill } from '../models/Skill.js';
import { User } from '../models/User.js';
import { UserSkill } from '../models/UserSkill.js';
import { ensureCoreSkills } from '../services/skillCatalog.service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const sanitizeStudent = (user) => ({
  id: String(user._id),
  name: user.name,
  college: user.college,
  course: user.course,
  semester: user.semester,
  bio: user.bio ?? '',
  availability: user.availability ?? '',
  profileImageUrl: user.profileImageUrl ?? '',
  avatarPreset: user.avatarPreset ?? 'auto'
});

const groupSkillsByUser = (userSkills) => {
  const byUser = new Map();
  for (const entry of userSkills) {
    if (!entry.skill) continue;
    const userId = String(entry.user);
    const bucket = byUser.get(userId) ?? { teachSkills: [], learnSkills: [] };
    const formatted = {
      id: String(entry._id),
      skillId: String(entry.skill._id),
      name: entry.skill.name,
      slug: entry.skill.slug,
      category: entry.skill.category,
      proficiency: entry.proficiency,
      notes: entry.notes
    };
    if (entry.type === 'teach') bucket.teachSkills.push(formatted);
    else bucket.learnSkills.push(formatted);
    byUser.set(userId, bucket);
  }
  return byUser;
};

export const getOverview = asyncHandler(async (_req, res) => {
  await ensureCoreSkills();
  const [studentsCount, skillsCount, skillListingsCount, acceptedConnectionsCount] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Skill.countDocuments(),
    UserSkill.countDocuments(),
    Connection.countDocuments({ status: 'accepted' })
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        students: studentsCount,
        skills: skillsCount,
        skillListings: skillListingsCount,
        connections: acceptedConnectionsCount,
        categories: SKILL_CATEGORIES.length
      }
    }
  });
});

export const listStudents = asyncHandler(async (req, res) => {
  const readQueryString = (value, name) => {
    if (value === undefined) return '';
    if (typeof value !== 'string') throw new ApiError(400, `The ${name} filter must be a single value`);
    return value.trim();
  };
  const q = readQueryString(req.query.q, 'search');
  const course = readQueryString(req.query.course, 'course');
  const semester = readQueryString(req.query.semester, 'semester');
  const skill = readQueryString(req.query.skill, 'skill');
  const userFilter = { isActive: true };

  if (course) {
    userFilter.course = new RegExp(escapeRegex(course), 'i');
  }
  if (semester && Number.isInteger(Number(semester))) {
    userFilter.semester = Number(semester);
  }

  const findSkillOwners = async (term) => {
    if (!term) return [];
    const matchingSkills = await Skill.find({
      $or: [
        { name: new RegExp(escapeRegex(term), 'i') },
        { slug: new RegExp(escapeRegex(term), 'i') }
      ]
    })
      .select('_id')
      .lean();
    return matchingSkills.length
      ? UserSkill.distinct('user', { skill: { $in: matchingSkills.map((item) => item._id) } })
      : [];
  };

  const [searchSkillOwners, filteredSkillOwners] = await Promise.all([
    findSkillOwners(q),
    findSkillOwners(skill)
  ]);
  const filters = [userFilter];

  if (q) {
    const searchRegex = new RegExp(escapeRegex(q), 'i');
    const searchConditions = [
      { name: searchRegex },
      { college: searchRegex },
      { course: searchRegex },
      { bio: searchRegex }
    ];
    if (searchSkillOwners.length) searchConditions.push({ _id: { $in: searchSkillOwners } });
    filters.push({ $or: searchConditions });
  }
  if (skill) filters.push({ _id: { $in: filteredSkillOwners } });

  const users = await User.find(filters.length === 1 ? userFilter : { $and: filters })
    .select('name college course semester bio availability profileImageUrl avatarPreset createdAt')
    .sort({ createdAt: -1 })
    .limit(60)
    .lean();

  const userIds = users.map((u) => u._id);
  const allUserSkills = userIds.length
    ? await UserSkill.find({ user: { $in: userIds } }).populate('skill').lean()
    : [];

  const grouped = groupSkillsByUser(allUserSkills);
  const students = users
    .map((user) => {
      const skills = grouped.get(String(user._id)) ?? { teachSkills: [], learnSkills: [] };
      return {
        ...sanitizeStudent(user),
        teachSkills: skills.teachSkills,
        learnSkills: skills.learnSkills
      };
    });

  res.json({
    success: true,
    data: { students }
  });
});

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const myId = req.user._id;

  const [myEntries, otherEntries, otherUsers, myConnections] = await Promise.all([
    UserSkill.find({ user: myId }).populate('skill').lean(),
    UserSkill.find({ user: { $ne: myId } }).populate('skill').lean(),
    User.find({ _id: { $ne: myId }, isActive: true })
      .select('name college course semester bio availability profileImageUrl avatarPreset')
      .limit(100)
      .lean(),
    Connection.find({ $or: [{ requester: myId }, { recipient: myId }] }).lean()
  ]);

  const myTeachIds = new Set(myEntries.filter((e) => e.type === 'teach' && e.skill).map((e) => String(e.skill._id)));
  const myLearnIds = new Set(myEntries.filter((e) => e.type === 'learn' && e.skill).map((e) => String(e.skill._id)));
  const groupedOthers = groupSkillsByUser(otherEntries);

  const connectionByPeer = new Map();
  for (const conn of myConnections) {
    const peerId = String(conn.requester) === String(myId) ? String(conn.recipient) : String(conn.requester);
    connectionByPeer.set(peerId, conn.status);
  }

  const matches = otherUsers
    .map((peer) => {
      const peerSkills = groupedOthers.get(String(peer._id)) ?? { teachSkills: [], learnSkills: [] };
      const theyTeachMe = peerSkills.teachSkills.filter((s) => myLearnIds.has(s.skillId));
      const iTeachThem = peerSkills.learnSkills.filter((s) => myTeachIds.has(s.skillId));
      const sharedLearn = peerSkills.learnSkills.filter((s) => myLearnIds.has(s.skillId));

      const rawPoints = theyTeachMe.length * 32 + iTeachThem.length * 32 + sharedLearn.length * 10;
      const hasAnySkillOverlap = theyTeachMe.length > 0 || iTeachThem.length > 0 || sharedLearn.length > 0;
      const matchScore = hasAnySkillOverlap
        ? Math.min(98, 52 + rawPoints)
        : 0;

      return {
        student: sanitizeStudent(peer),
        teachSkills: peerSkills.teachSkills,
        learnSkills: peerSkills.learnSkills,
        theyTeachMe,
        iTeachThem,
        sharedLearn,
        matchScore,
        connectionStatus: connectionByPeer.get(String(peer._id)) ?? null
      };
    })
    .filter((item) => item.teachSkills.length > 0 || item.learnSkills.length > 0)
    .sort((a, b) => b.matchScore - a.matchScore || b.teachSkills.length - a.teachSkills.length)
    .slice(0, 6);

  const activeConnections = myConnections.filter((c) => c.status === 'accepted').length;
  const pendingIncoming = myConnections.filter(
    (c) => c.status === 'pending' && String(c.recipient) === String(myId)
  ).length;
  const pendingOutgoing = myConnections.filter(
    (c) => c.status === 'pending' && String(c.requester) === String(myId)
  ).length;

  const profileChecks = [
    Boolean(req.user.name),
    Boolean(req.user.college),
    Boolean(req.user.course),
    Boolean(req.user.bio?.trim()),
    Boolean(req.user.availability?.trim()),
    myTeachIds.size > 0,
    myLearnIds.size > 0
  ];
  const readiness = Math.round((profileChecks.filter(Boolean).length / profileChecks.length) * 100);

  res.json({
    success: true,
    data: {
      metrics: {
        teachCount: myTeachIds.size,
        learnCount: myLearnIds.size,
        activeConnections,
        pendingIncoming,
        pendingOutgoing,
        readiness
      },
      matches
    }
  });
});
