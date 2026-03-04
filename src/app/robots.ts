import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/admin', '/api/'],
        },
        sitemap: 'https://bg-magic.vercel.app/sitemap.xml', // 실제 배포 주소로 변경 필요
    };
}
