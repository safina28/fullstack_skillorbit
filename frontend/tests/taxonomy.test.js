import { describe, expect, it } from 'vitest';
import {
  CATALOG_FALLBACK_SKILLS,
  SKILL_CATEGORIES,
  getCategoryMeta
} from '../src/data/skillTaxonomy';

describe('SkillOrbit skill taxonomy', () => {
  it('provides unique slugs and valid categories for all catalog skills', () => {
    const slugs = new Set();
    for (const skill of CATALOG_FALLBACK_SKILLS) {
      expect(SKILL_CATEGORIES).toContain(skill.category);
      expect(slugs.has(skill.slug)).toBe(false);
      slugs.add(skill.slug);
      expect(getCategoryMeta(skill.category).icon).toBeDefined();
    }
  });
});
