import { z } from 'zod';

const isSecureLink = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
};

const sharedLinkSchema = z.object({
  label: z.string().trim().min(1).max(100),
  url: z.string().trim().url().max(2048).refine(isSecureLink, 'Links must use HTTPS and cannot include credentials'),
  type: z.enum(['resource', 'meeting'])
});

export const createExchangeMessageSchema = z
  .object({
    content: z.string().trim().max(4000).optional().default(''),
    links: z.array(sharedLinkSchema).max(5).optional().default([])
  })
  .refine((message) => Boolean(message.content || message.links.length), {
    message: 'A message must include text or a shared link'
  });
