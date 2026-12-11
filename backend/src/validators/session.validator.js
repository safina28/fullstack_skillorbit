import { z } from 'zod';

const platforms = ['google_meet', 'zoom', 'microsoft_teams', 'other'];

const secureUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
};

export const isValidMeetingUrl = (platform, value) => {
  if (!secureUrl(value)) return false;
  const hostname = new URL(value).hostname.toLowerCase().replace(/\.$/, '');

  if (platform === 'google_meet') return hostname === 'meet.google.com';
  if (platform === 'zoom') {
    return ['zoom.us', 'zoom.com', 'zoomgov.com'].some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
    );
  }
  if (platform === 'microsoft_teams') {
    return ['teams.microsoft.com', 'teams.live.com', 'teams.microsoft.us'].some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
    );
  }
  return platform === 'other';
};

const futureDateTime = z
  .string()
  .datetime({ offset: true })
  .refine((value) => new Date(value).getTime() > Date.now(), 'Session time must be in the future');

const meetingUrl = z
  .string()
  .trim()
  .url()
  .max(2048)
  .refine(secureUrl, 'Meeting URLs must use HTTPS and cannot include credentials');

export const createSessionSchema = z
  .object({
    title: z.string().trim().min(3).max(120),
    skill: z.string().trim().min(2).max(80),
    description: z.string().trim().max(1000).optional().default(''),
    startsAt: futureDateTime,
    durationMinutes: z.number().int().min(15).max(240),
    meetingPlatform: z.enum(platforms),
    meetingUrl
  })
  .refine((session) => isValidMeetingUrl(session.meetingPlatform, session.meetingUrl), {
    path: ['meetingUrl'],
    message: 'Meeting URL does not match the selected platform'
  });

export const rescheduleSessionSchema = z
  .object({
    startsAt: futureDateTime,
    durationMinutes: z.number().int().min(15).max(240).optional(),
    meetingPlatform: z.enum(platforms).optional(),
    meetingUrl: meetingUrl.optional()
  })
  .refine((changes) => Object.keys(changes).length > 0, 'Provide at least one reschedule change');
