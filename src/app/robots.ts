import { MetadataRoute } from 'next';

/**
 * SEO optimized Robots.txt for PropelusAI
 *
 * This file tells search engines:
 * - Which pages to crawl
 * - Where to find the sitemap
 * - AI crawler access rules
 *
 * Automatically accessible at: /robots.txt
 */

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://www.propelusai.com'
).replace(/\/$/, '');

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin/', '/_next/', '/@propelusaiadminpanel279', '/propelusaiadmin279', '/aashram'],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: ['/api/', '/admin/', '/@propelusaiadminpanel279', '/propelusaiadmin279', '/aashram'],
      },
      // Allow AI search crawlers for visibility in AI search results
      {
        userAgent: 'GPTBot',
        allow: '/',
        disallow: ['/api/', '/admin/', '/@propelusaiadminpanel279', '/propelusaiadmin279', '/aashram'],
      },
      {
        userAgent: 'ChatGPT-User',
        allow: '/',
        disallow: ['/api/', '/admin/', '/@propelusaiadminpanel279', '/propelusaiadmin279', '/aashram'],
      },
      {
        userAgent: 'Google-Extended',
        allow: '/',
        disallow: ['/api/', '/admin/', '/@propelusaiadminpanel279', '/propelusaiadmin279', '/aashram'],
      },
      {
        userAgent: 'PerplexityBot',
        allow: '/',
        disallow: ['/api/', '/admin/', '/@propelusaiadminpanel279', '/propelusaiadmin279', '/aashram'],
      },
      {
        userAgent: 'ClaudeBot',
        allow: '/',
        disallow: ['/api/', '/admin/', '/@propelusaiadminpanel279', '/propelusaiadmin279', '/aashram'],
      },
      {
        userAgent: 'Applebot-Extended',
        allow: '/',
        disallow: ['/api/', '/admin/', '/@propelusaiadminpanel279', '/propelusaiadmin279', '/aashram'],
      },
      // Allow OpenAI dedicated search crawler
      {
        userAgent: 'OAI-SearchBot',
        allow: '/',
        disallow: ['/api/', '/admin/', '/@propelusaiadminpanel279', '/propelusaiadmin279', '/aashram'],
      },
      // Block training-only scrapers
      {
        userAgent: 'CCBot',
        disallow: '/',
      },
      {
        userAgent: 'Bytespider',
        disallow: '/',
      },
      {
        userAgent: 'anthropic-ai',
        disallow: '/',
      },
      {
        userAgent: 'cohere-ai',
        disallow: '/',
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
