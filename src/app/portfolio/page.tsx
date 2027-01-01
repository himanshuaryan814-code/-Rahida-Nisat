import {seo} from '../../data/seo';
export const metadata=seo('/portfolio/','Portfolio','Explore five vertical product films, beauty close-ups and skincare stories by Rahida Nisat.');
import {Gallery} from '../../components/Studio';
import {PageIntro,Closing} from '../../components/Editorial';
import media from '../../data/media.json';
import {projects} from '../../data/projects';
export default function Portfolio(){return <><PageIntro label={String(projects.filter(p=>media.includes(p.src)).length).padStart(2,'0')+' SELECTED PROJECTS'} first="Selected" last="work." text="A collection of product films, beauty close-ups and visual stories made for the vertical screen."/><section className="wrap gallerySection"><Gallery/></section><Closing/></>}
