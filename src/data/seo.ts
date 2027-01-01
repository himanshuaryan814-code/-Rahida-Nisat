import type {Metadata} from 'next';
import {site} from './site';
export const origin=process.env.NEXT_PUBLIC_SITE_URL||(process.env.VERCEL_PROJECT_PRODUCTION_URL?'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL:'');
export function seo(path:string,title:string,description:string):Metadata{
 const url=origin?new URL(path,origin).href:undefined;
 return {title,description,alternates:url?{canonical:url}:undefined,openGraph:{title,description,type:'website',url,siteName:site.name,images:[origin?new URL('/images/social-preview.jpg',origin).href:'/images/social-preview.jpg']}};
}
