import { MetadataRoute } from 'next'
 
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/login', '/home'],
      disallow: [
        '/dashboard',
        '/admin',
        '/interview',
        '/resume',
        '/coding',
        '/aptitude',
        '/tracker',
        '/companies',
        '/forum',
        '/portfolio',
        '/roadmap',
        '/scheduler',
        '/notes',
        '/certificates'
      ],
    },
    sitemap: 'https://prepzenith-m1ic.vercel.app/sitemap.xml',
  }
}
