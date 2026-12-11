import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/models/User.js', () => ({ User: { find: vi.fn() } }));
vi.mock('../src/models/Skill.js', () => ({ Skill: { find: vi.fn() } }));
vi.mock('../src/models/UserSkill.js', () => ({
  UserSkill: { distinct: vi.fn(), find: vi.fn() }
}));

import { listStudents } from '../src/controllers/community.controller.js';
import { Skill } from '../src/models/Skill.js';
import { User } from '../src/models/User.js';
import { UserSkill } from '../src/models/UserSkill.js';

describe('community directory search', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('filters by matching skill owners before applying the directory limit', async () => {
    const userId = '507f1f77bcf86cd799439011';
    const skillId = '507f1f77bcf86cd799439012';
    const student = {
      _id: userId,
      name: 'Student One',
      college: 'City University',
      course: 'MCA',
      semester: 3,
      bio: '',
      availability: '',
      profileImageUrl: '',
      avatarPreset: 'auto'
    };
    const skillSearch = {
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([{ _id: skillId }])
    };
    const usersQuery = {
      select: vi.fn().mockReturnThis(),
      sort: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([student])
    };
    const userSkillsQuery = {
      populate: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([
        {
          _id: '507f1f77bcf86cd799439013',
          user: userId,
          skill: { _id: skillId, name: 'React', slug: 'react', category: 'Web Development' },
          type: 'teach',
          proficiency: 'advanced',
          notes: ''
        }
      ])
    };

    Skill.find.mockReturnValue(skillSearch);
    UserSkill.distinct.mockResolvedValue([userId]);
    User.find.mockReturnValue(usersQuery);
    UserSkill.find.mockReturnValue(userSkillsQuery);

    const response = { json: vi.fn() };
    const next = vi.fn();
    await listStudents({ query: { q: 'React' } }, response, next);

    expect(next).not.toHaveBeenCalled();
    expect(usersQuery.limit).toHaveBeenCalledWith(60);
    const query = User.find.mock.calls[0][0];
    expect(query.$and[1].$or).toContainEqual({ _id: { $in: [userId] } });
    expect(response.json.mock.calls[0][0].data.students).toHaveLength(1);
    expect(response.json.mock.calls[0][0].data.students[0].teachSkills[0].name).toBe('React');
  });

  it('rejects repeated query filters instead of failing during string matching', async () => {
    const next = vi.fn();
    await listStudents({ query: { q: ['React', 'Python'] } }, { json: vi.fn() }, next);

    expect(next.mock.calls[0][0].statusCode).toBe(400);
    expect(User.find).not.toHaveBeenCalled();
  });
});
