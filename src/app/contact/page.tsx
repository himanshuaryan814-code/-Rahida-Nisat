import {seo} from '../../data/seo';
export const metadata=seo('/contact/','Contact','Prepare a project enquiry for AI video creation, content strategy and social media management.');
import {PageIntro} from '../../components/Editorial';
import Enquiry from '../../components/Enquiry';
import {site} from '../../data/site';
export default function Contact(){return <><PageIntro label="05 / CONTACT" first="Tell me about" last="your idea." text="A product to introduce, a channel to grow or a visual idea to explore. Let’s shape the brief together."/><section className="wrap contactLayout"><aside><h3>Start with the essentials.</h3><p>Who is the content for? Where will it appear? What do you want someone to remember?</p><p>A rough concept is enough. Add a reference if you have a look or style in mind.</p>{site.email&&<p><a href={'mailto:'+site.email}>{site.email}</a></p>}{site.whatsapp&&<p><a href={'https://wa.me/'+site.whatsapp+'?text=Hello%20Rahida%2C%20I%20have%20a%20project%20idea.'}>Message on WhatsApp ↗</a></p>}{site.socials.map(s=><p key={s.url}><a href={s.url}>{s.label}</a></p>)}</aside><Enquiry/></section></>}
