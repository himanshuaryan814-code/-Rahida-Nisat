import {origin} from '../data/seo';
export const dynamic='force-static';
export default function robots(){return {rules:{userAgent:'*',allow:'/'},...(origin?{sitemap:new URL('/sitemap.xml',origin).href}:{})}}
