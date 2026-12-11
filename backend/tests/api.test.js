import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { slugifySkill } from '../src/constants/skillCatalog.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { registerSchema, updateProfileSchema } from '../src/validators/auth.validator.js';
import {
  addUserSkillSchema,
  contactFormSchema,
  createConnectionSchema
} from '../src/validators/skill.validator.js';
import { createExchangeMessageSchema } from '../src/validators/exchange.validator.js';
import { createSessionSchema } from '../src/validators/session.validator.js';
import {
  createProgressTopicSchema,
  updateProgressTopicSchema
} from '../src/validators/progress.validator.js';

describe('SkillOrbit API & Validation', () => {
  it('reports the database as unavailable when disconnected', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(503);
    expect(res.body).toEqual({
      success: false,
      data: { status: 'unavailable', database: 'disconnected' }
    });
  });

  it('does not expose internal errors in API responses', () => {
    const response = {
      statusCode: null,
      body: null,
      status(code) { this.statusCode = code; return this; },
      json(body) { this.body = body; return this; }
    };
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      errorHandler(new Error('private database connection detail'), {}, response, () => {});
      expect(response.statusCode).toBe(500);
      expect(response.body).toEqual({ success: false, message: 'Unexpected server error' });
    } finally {
      errorLog.mockRestore();
    }
  });

  it('maps duplicate database keys to an appropriate conflict message', () => {
    const response = {
      statusCode: null,
      body: null,
      status(code) { this.statusCode = code; return this; },
      json(body) { this.body = body; return this; }
    };

    errorHandler(
      { code: 11000, keyPattern: { user: 1, skill: 1, type: 1 } },
      {},
      response,
      () => {}
    );

    expect(response.statusCode).toBe(409);
    expect(response.body).toEqual({
      success: false,
      message: 'This skill is already in your Skill DNA list'
    });
  });

  it('returns 404 on unknown routes', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('requires authentication for protected endpoints', async () => {
    const protectedEndpoints = [
      ['get', '/api/v1/auth/me'],
      ['get', '/api/v1/users/me'],
      ['get', '/api/v1/skills/me'],
      ['get', '/api/v1/community/matches'],
      ['get', '/api/v1/connections'],
      ['get', '/api/v1/exchanges'],
      ['get', '/api/v1/exchanges/507f1f77bcf86cd799439011/messages'],
      ['get', '/api/v1/exchanges/507f1f77bcf86cd799439011/sessions'],
      ['get', '/api/v1/exchanges/507f1f77bcf86cd799439011/sessions/507f1f77bcf86cd799439012/join'],
      ['get', '/api/v1/exchanges/507f1f77bcf86cd799439011/progress'],
      ['get', '/api/v1/notifications'],
      ['patch', '/api/v1/notifications/read-all']
    ];

    for (const [method, path] of protectedEndpoints) {
      const res = await request(app)[method](path);
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    }
  });

  it('validates registration and profile update payloads via Zod', () => {
    const validReg = registerSchema.safeParse({
      name: 'Anwar Khan',
      email: 'Anwar@College.EDU',
      password: 'Password123',
      college: 'State University',
      course: 'MCA',
      semester: 4
    });
    expect(validReg.success).toBe(true);
    expect(validReg.data.email).toBe('anwar@college.edu');

    const invalidReg = registerSchema.safeParse({
      name: 'A',
      email: 'not-an-email',
      password: 'short',
      college: 'X',
      course: 'M',
      semester: 20
    });
    expect(invalidReg.success).toBe(false);

    const emptyUpdate = updateProfileSchema.safeParse({});
    expect(emptyUpdate.success).toBe(false);
  });

  it('validates Skill DNA, connection, and contact form schemas', () => {
    expect(
      addUserSkillSchema.safeParse({
        name: 'GraphQL APIs',
        category: 'Web Development',
        type: 'teach',
        proficiency: 'intermediate'
      }).success
    ).toBe(true);

    expect(
      addUserSkillSchema.safeParse({
        type: 'teach'
      }).success
    ).toBe(false);

    expect(
      createConnectionSchema.safeParse({
        recipientId: '507f1f77bcf86cd799439011',
        offeredSkill: 'React',
        requestedSkill: 'Python',
        message: 'Would love to collaborate on backend APIs!'
      }).success
    ).toBe(true);

    expect(
      contactFormSchema.safeParse({
        name: 'Evaluator',
        email: 'faculty@university.edu',
        category: 'Academic & MCA Demo',
        subject: 'Project Review',
        message: 'Testing the SkillOrbit contact submission validation.'
      }).success
    ).toBe(true);

    expect(
      contactFormSchema.safeParse({
        name: 'Student',
        email: 'student@university.edu',
        category: 'Suggestions & Feedback',
        subject: 'Suggestions & Feedback',
        message: 'I would like to share an idea for SkillOrbit.'
      }).success
    ).toBe(true);
  });

  it('validates exchange messages and accepts only secure shared links', async () => {
    expect(createExchangeMessageSchema.safeParse({ content: 'Let’s compare notes.' }).success).toBe(true);
    expect(
      createExchangeMessageSchema.safeParse({
        links: [{ label: 'Study notes', url: 'https://example.com/notes', type: 'resource' }]
      }).success
    ).toBe(true);
    expect(
      createExchangeMessageSchema.safeParse({
        content: '',
        links: [{ label: 'Unsafe', url: 'http://example.com', type: 'resource' }]
      }).success
    ).toBe(false);
    expect(createExchangeMessageSchema.safeParse({ content: ' ' }).success).toBe(false);
  });

  it('validates future online session dates and platform URLs', () => {
    const validSession = {
      title: 'React component walkthrough',
      skill: 'React',
      startsAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      durationMinutes: 60,
      meetingPlatform: 'google_meet',
      meetingUrl: 'https://meet.google.com/abc-defg-hij'
    };

    expect(createSessionSchema.safeParse(validSession).success).toBe(true);
    expect(
      createSessionSchema.safeParse({
        ...validSession,
        startsAt: new Date(Date.now() - 60 * 60 * 1000).toISOString()
      }).success
    ).toBe(false);
    expect(
      createSessionSchema.safeParse({
        ...validSession,
        meetingUrl: 'https://example.com/meet'
      }).success
    ).toBe(false);
  });

  it('validates progress topics and requires a non-empty update', () => {
    expect(
      createProgressTopicSchema.safeParse({
        track: 'learning',
        skill: 'Python',
        title: 'Understand async functions',
        notes: 'Review examples with my exchange partner.'
      }).success
    ).toBe(true);
    expect(createProgressTopicSchema.safeParse({ track: 'teaching', skill: '', title: 'x' }).success).toBe(false);
    expect(updateProgressTopicSchema.safeParse({}).success).toBe(false);
  });

  it('rejects invalid contact form payload with 422', async () => {
    const res = await request(app).post('/api/v1/contact').send({
      name: 'A',
      email: 'bad-email',
      subject: 'Hi',
      message: 'short'
    });
    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toBeDefined();
  });

  it('slugifies skill names cleanly', () => {
    expect(slugifySkill('UI/UX Design & Figma')).toBe('ui-ux-design-figma');
    expect(slugifySkill('  Node.js & Express APIs  ')).toBe('node-js-express-apis');
  });
});
