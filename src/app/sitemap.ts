import {origin} from '../data/seo';
import {nav} from '../data/site';
export const dynamic='force-static';
export default function sitemap(){return origin?nav.map(([path])=>({url:new URL(path,origin).href})):[]}
