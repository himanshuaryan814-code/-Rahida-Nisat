import type {Metadata} from 'next';
import {Shell} from '../components/Studio';
import {site} from '../data/site';
import {origin} from '../data/seo';
import './globals.css';
import './enquiry.css';
export const metadata:Metadata={title:{default:'Rahida Nisat | AI Video Creator & Social Media Manager',template:'%s | Rahida Nisat'},description:site.description,icons:{icon:'/images/rahida-nisat-favicon.png',apple:'/images/rahida-nisat-apple-icon.png',shortcut:'/images/rahida-nisat-favicon.png'},...(origin?{metadataBase:new URL(origin)}:{}),openGraph:{type:'website',siteName:site.name,images:['/images/social-preview.jpg']},twitter:{card:'summary_large_image',images:['/images/social-preview.jpg']}};
const loaderBootstrap=`(()=>{try{const navigation=performance.getEntriesByType('navigation')[0];const seen=sessionStorage.getItem('rnSeen')==='1';const internal=navigation?.type==='back_forward'||(document.referrer&&new URL(document.referrer).origin===location.origin);const skip=seen&&navigation?.type!=='reload'&&Boolean(internal);document.documentElement.dataset.rnLoader=skip?'skip':'show';sessionStorage.setItem('rnSeen','1')}catch{document.documentElement.dataset.rnLoader='show'}})();`;
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{__html:loaderBootstrap}}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Person",name:site.name,jobTitle:site.role,sameAs:site.socials.map(s=>s.url)})}}/><Shell>{children}</Shell></body></html>}
