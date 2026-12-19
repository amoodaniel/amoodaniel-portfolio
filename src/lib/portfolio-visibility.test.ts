import { describe, expect, it } from 'vitest';
import { orgs, homeMetrics } from '@/data/site';
import { timeline, credentials } from '@/data/about';
import { caseStudies, selectedWork } from '@/data/work';
import { getAllPosts, getPostBySlug, getRelatedPosts } from './blog';

describe('organisation-related content visibility', () => {
  it('excludes the organisation and its associated work from public portfolio data', () => {
    expect(JSON.stringify({ orgs, timeline, credentials, caseStudies, selectedWork }))
      .not.toMatch(/israaid|anenasawa|981be393459e5c0724e1dc1793e4d0e6/i);
    expect(homeMetrics).toEqual([]);
    expect(caseStudies.map((study) => study.id)).toEqual(['maji-monitor']);
    expect(selectedWork.map((study) => study.id)).toEqual(['maji-monitor']);
    expect(orgs.some((org) => org.name === 'UNHCR')).toBe(true);
  });

  it('hides the related field note from lists, direct lookup and related articles', () => {
    const hiddenSlug = 'a-trip-at-knight-visiting-south-sudan';
    expect(getAllPosts().some((post) => post.slug === hiddenSlug)).toBe(false);
    expect(getPostBySlug(hiddenSlug)).toBeUndefined();
    expect(getRelatedPosts('ai-vs-your-job', 100).some((post) => post.slug === hiddenSlug)).toBe(false);
    expect(getPostBySlug('building-a-recommendation-model-using-social-media-data')).toBeDefined();
  });
});