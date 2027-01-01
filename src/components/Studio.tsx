'use client';
import {createContext,useContext,useEffect,useMemo,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {site,nav} from '../data/site';
import {projects} from '../data/projects';
import assets from '../data/media.json';
export const has=(path:string)=>assets.includes(path);
type PlaybackContextValue={
 open:(index:number)=>void;
 playerOpen:boolean;
 previewActive:boolean;
 setPreviewActive:(active:boolean)=>void;
 galleryPaused:boolean;
 setGalleryPaused:(paused:boolean)=>void;
};
const Playback=createContext<PlaybackContextValue>({open:()=>{},playerOpen:false,previewActive:false,setPreviewActive:()=>{},galleryPaused:false,setGalleryPaused:()=>{}});
export const useFilm=()=>useContext(Playback);
type DataSavingConnection={saveData?:boolean;addEventListener?:(type:'change',listener:()=>void)=>void;removeEventListener?:(type:'change',listener:()=>void)=>void};
const PREVIEW_SECONDS=4;
function nextVisiblePreview(current:number|null,candidates:number[]){if(!candidates.length)return null;if(current===null)return candidates[0];return candidates.find(index=>index>current)??candidates[0]}
function mediaErrorName(error:unknown){return error instanceof Error?error.name:''}
function addPreviewIndex(current:Set<number>,index:number){return current.has(index)?current:new Set(current).add(index)}
export function Icon({name,size=20}:{name:string,size?:number}){
 const paths:Record<string,React.ReactNode>={
 arrow:<path d="M5 19 19 5M6 5h13v13"/>,play:<path d="m8 4 12 8-12 8z" fill="currentColor" stroke="none"/>,
 pause:<path d="M8 5v14m8-14v14" strokeWidth="4"/>,sound:<><path d="m3 9 4 0 5-4v14l-5-4H3zM16 8q4 4 0 8"/></>,
 mute:<><path d="m3 9 4 0 5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/></>,expand:<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>,
 close:<path d="m5 5 14 14M5 19 19 5"/>,menu:<path d="M3 8h18M3 16h18"/>,next:<path d="m9 5 7 7-7 7"/>,prev:<path d="m15 5-7 7 7 7"/>,grid:<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>,list:<path d="M3 5h18M3 12h18M3 19h18"/>};
 return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
export function Button({href,children,secondary=false}:{href:string,children:React.ReactNode,secondary?:boolean}){return <a href={href} className={'btn '+(secondary?'secondary':'primary')}>{children}<Icon name="arrow" size={16}/></a>}
export function Brand(){return <a className="brand" href="/" aria-label={`${site.name}, home`}><img src={site.logo} alt=""/><span>{site.name}</span></a>}
export function Shell({children}:{children:React.ReactNode}){
 const path=usePathname().replace(/\/$/,'')||'/';
 const [index,setIndex]=useState<number|null>(null),[scrolled,setScrolled]=useState(false),[progress,setProgress]=useState(0),[loaderVisible,setLoaderVisible]=useState(true),[loaderExiting,setLoaderExiting]=useState(false),[previewActive,setPreviewActive]=useState(false),[galleryPaused,setGalleryPaused]=useState(false);
 const player=useRef<HTMLDialogElement>(null),menu=useRef<HTMLDialogElement>(null),vid=useRef<HTMLVideoElement>(null),swipe=useRef(0);
 const playback=useMemo(()=>({open:setIndex,playerOpen:index!==null,previewActive,setPreviewActive,galleryPaused,setGalleryPaused}),[index,previewActive,galleryPaused]);
 function close(){player.current?.close();setIndex(null)}
 useEffect(()=>{if(index!==null&&!player.current?.open)player.current?.showModal();if(index!==null){document.querySelectorAll('video').forEach(v=>{if(v!==vid.current)v.pause()});vid.current?.play().catch(()=>{})}},[index]);
 useEffect(()=>{
  if(document.documentElement.dataset.rnLoader==='skip'){setProgress(100);setLoaderVisible(false);return}
  let frame=0,hold=0,exit=0,fallback=0,finished=false;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finish=(immediate=false)=>{
   if(finished)return;
   finished=true;
   cancelAnimationFrame(frame);
   window.clearTimeout(fallback);
   setProgress(100);
   const exitLoader=()=>{setLoaderExiting(true);exit=window.setTimeout(()=>{document.documentElement.dataset.rnLoader='done';setLoaderVisible(false)},reduced?80:420)};
   if(immediate||reduced)exitLoader();else hold=window.setTimeout(exitLoader,80);
  };
  const now=performance.now(),start=reduced?now:Math.max(now,220),delay=start-now,duration=reduced?160:Math.max(1,950-start);
  const tick=(now:number)=>{
   if(now<start){frame=requestAnimationFrame(tick);return}
   const fraction=Math.min(1,Math.max(0,(now-start)/duration));
   setProgress(Math.round((1-Math.pow(1-fraction,3))*100));
   if(fraction<1)frame=requestAnimationFrame(tick);else finish();
  };
  frame=requestAnimationFrame(tick);
  fallback=window.setTimeout(()=>finish(true),reduced?600:1400);
  return ()=>{cancelAnimationFrame(frame);window.clearTimeout(hold);window.clearTimeout(exit);window.clearTimeout(fallback)};
 },[]);
 useEffect(()=>{const onScroll=()=>{setScrolled(scrollY>24);document.documentElement.style.setProperty('--scroll',String(scrollY/Math.max(1,document.body.scrollHeight-innerHeight)))};onScroll();addEventListener('scroll',onScroll,{passive:true});return ()=>removeEventListener('scroll',onScroll)},[]);
 const move=(n:number)=>{if(index===null)return;for(let j=1;j<=5;j++){const k=(index+j*n+10)%5;if(has(projects[k].src)){setIndex(k);return}}};
 return <Playback.Provider value={playback}><a className="skip" href="#main">Skip to content</a>
 {loaderVisible&&<div className="loader" data-exiting={loaderExiting||undefined} aria-hidden="true"><div className="loaderLogo"><img src={site.logo} alt="" fetchPriority="high" onError={event=>{event.currentTarget.style.visibility='hidden'}}/></div><div className="loaderBrand"><span>Rahida</span><em>Nisat</em></div><p className="loaderTagline">AI CREATIVE STUDIO</p><div className="loaderProgress" role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{transform:`scaleX(${progress/100})`}}/></div><small className="loaderPercent">{progress}%</small></div>}
 <header className={scrolled?'stuck':''}><div className="navinner"><Brand/><nav aria-label="Main navigation">{nav.slice(0,5).map(([url,label])=><a key={url} href={url} aria-current={path===(url.replace(/\/$/,'')||'/')?'page':undefined}>{label}</a>)}</nav><a className="talk" href={path==='/'?'#project-enquiry':'/contact/'}>Let's Talk <Icon name="arrow" size={15}/></a><button className="menuBtn icon" aria-label="Open menu" onClick={()=>menu.current?.showModal()}><Icon name="menu"/></button></div></header>
 <dialog ref={menu} aria-label="Site menu" className="menuDialog"><div className="row"><Brand/><button className="icon" aria-label="Close menu" onClick={()=>menu.current?.close()}><Icon name="close"/></button></div>{nav.map(([url,label],i)=><a className="menuLink" key={url} href={url}><small>0{i+1}</small>{label}</a>)}{site.socials.map(s=><a key={s.url} href={s.url}>{s.label}</a>)}</dialog>
 <main id="main">{children}</main><footer><div className="wrap"><div className="footTop"><div><Brand/><p>{site.role}</p></div><nav aria-label="Footer navigation">{nav.map(([u,l])=><a key={u} href={u}>{l}</a>)}</nav></div><div className="footBottom"><span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span></div></div></footer>
 <dialog aria-label="Film player" className="player" ref={player} onClose={()=>{vid.current?.pause();setIndex(null)}} onKeyDown={e=>{if(e.target===vid.current)return;if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}}>
 {index!==null&&<><div className="row"><span className="label">SCREENING ROOM　/　{projects[index].id} OF 05</span><button autoFocus className="icon" aria-label="Close film" onClick={close}><Icon name="close"/></button></div><video key={index} ref={vid} controls muted playsInline preload="metadata" src={projects[index].src} poster={projects[index].poster} onTouchStart={e=>swipe.current=e.touches[0].clientX} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-swipe.current;if(Math.abs(d)>75)move(d<0?1:-1)}}/><div className="row"><div><small>{projects[index].category}</small><h2>{projects[index].title}</h2></div><div className="controls"><button className="icon" aria-label="Previous film" onClick={()=>move(-1)}><Icon name="prev"/></button><button className="icon" aria-label="Next film" onClick={()=>move(1)}><Icon name="next"/></button><button className="icon" aria-label="Fullscreen" onClick={()=>{const v=vid.current as (HTMLVideoElement&{webkitEnterFullscreen?:()=>void})|null;if(v?.requestFullscreen)v.requestFullscreen().catch(()=>{});else v?.webkitEnterFullscreen?.()}}><Icon name="expand"/></button></div></div></>}</dialog></Playback.Provider>
}
export function Stats(){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=ref.current;if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let frame=0;const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)return;observer.disconnect();const start=performance.now();const tick=(time:number)=>{const fraction=Math.min(1,(time-start)/700);el.querySelectorAll('strong').forEach((node,i)=>{node.textContent=Math.round(parseInt(site.stats[i][0])*(1-(1-fraction)**3))+'+'});if(fraction<1)frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick)});observer.observe(el);return ()=>{observer.disconnect();cancelAnimationFrame(frame)}},[]);
 return <div className="stats" ref={ref}>{site.stats.map(([v,l])=><div key={l} aria-label={v+' '+l}><strong aria-hidden="true">{v}</strong><span>{l}</span></div>)}</div>
}
export function HeroFilm(){
 const {open,playerOpen,previewActive}=useFilm(),v=useRef<HTMLVideoElement>(null),[paused,setPaused]=useState(true),[muted,setMuted]=useState(true);
 useEffect(()=>{const video=v.current;if(!video)return;const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting||playerOpen||previewActive)video.pause();else if(!matchMedia('(prefers-reduced-motion: reduce)').matches)video.play().catch(()=>{})},{threshold:.4});observer.observe(video); return ()=>{observer.disconnect();video.pause()}},[playerOpen,previewActive]);
 const p=projects[0];return <div className="stage"><div className="ghostCard ghostOne" style={{backgroundImage:'url('+projects[2].poster+')'}}/><div className="ghostCard ghostTwo" style={{backgroundImage:'url('+projects[1].poster+')'}}/><div className="film"><div className="frameTop"><span className="tag"><i/> FEATURED FILM</span><span className="tag">01 / 05</span></div>{has(p.src)?<video ref={v} src={p.src} poster={p.poster} loop muted={muted} playsInline preload="metadata" onPlay={()=>setPaused(false)} onPause={()=>setPaused(true)}/>:<div className="fallback">R</div>}<div className="frameBottom"><small>PRODUCT VISUALS</small><h2>{p.title}</h2>{has(p.src)&&<div className="filmTools"><button onClick={()=>paused?v.current?.play().catch(()=>{}):v.current?.pause()} aria-label={paused?'Play preview':'Pause preview'}><Icon name={paused?'play':'pause'} size={15}/></button><span className="track"/><span className="time">{p.duration}</span><button aria-label={muted?'Unmute preview':'Mute preview'} onClick={()=>setMuted(!muted)}><Icon name={muted?'mute':'sound'} size={16}/></button><button aria-label="Watch Featured Film" onClick={()=>open(0)}><Icon name="expand" size={15}/></button></div>}</div></div><span className="sideLabel">RAHIDA NISAT　 /　 MOTION PORTFOLIO</span></div>
}
export function Gallery({home=false}:{home?:boolean}){
 const [category,setCategory]=useState('All work'),[compact,setCompact]=useState(false);
 const {open,playerOpen,setPreviewActive,galleryPaused,setGalleryPaused}=useFilm();
 const items=home?projects.slice(1):projects;
 const displayedItems=items.filter(project=>category==='All work'||project.category===category);
 const galleryRef=useRef<HTMLDivElement>(null),cardRefs=useRef<(HTMLElement|null)[]>([]),videoRefs=useRef<(HTMLVideoElement|null)[]>([]),progressRefs=useRef<(HTMLSpanElement|null)[]>([]);
 const [sectionVisible,setSectionVisible]=useState(false),[visibleIndices,setVisibleIndices]=useState<number[]>([]),[activePreview,setActivePreview]=useState<number|null>(null),[turn,setTurn]=useState(0),[playingIndex,setPlayingIndex]=useState<number|null>(null);
 const [playedIndices,setPlayedIndices]=useState<Set<number>>(()=>new Set()),[blockedIndices,setBlockedIndices]=useState<Set<number>>(()=>new Set()),[failedIndices,setFailedIndices]=useState<Set<number>>(()=>new Set());
 const [pageVisible,setPageVisible]=useState(true),[prefersReducedMotion,setPrefersReducedMotion]=useState(false),[saveData,setSaveData]=useState(false),[motionOverride,setMotionOverride]=useState(false);
 const candidatesRef=useRef<number[]>([]);
 const candidates=visibleIndices.filter(index=>has(displayedItems[index]?.src)&&!blockedIndices.has(index)&&!failedIndices.has(index));
 const candidateKey=candidates.join(',');
 const policyPaused=(prefersReducedMotion||saveData)&&!motionOverride;
 const autoplayBlocked=visibleIndices.length>0&&candidates.length===0&&blockedIndices.size>0;
 const controlPaused=galleryPaused||policyPaused||autoplayBlocked;
 const canAutoPlay=home&&sectionVisible&&pageVisible&&!playerOpen&&!galleryPaused&&!policyPaused&&candidates.length>0;
 const activePreviewIsEligible=activePreview!==null&&candidates.includes(activePreview);
 const preloadIndices=new Set<number>();
 const preloadAnchor=activePreviewIsEligible?activePreview:candidates[0]??null;
 if(canAutoPlay&&preloadAnchor!==null){
  preloadIndices.add(preloadAnchor);
  const nextPreload=nextVisiblePreview(preloadAnchor,candidates);
  if(nextPreload!==null)preloadIndices.add(nextPreload);
 }
 candidatesRef.current=candidates;

 useEffect(()=>{
  if(!home)return;
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const updateMotion=()=>setPrefersReducedMotion(preference.matches);
  const connection=(navigator as Navigator&{connection?:DataSavingConnection}).connection;
  const updateDataSaving=()=>setSaveData(Boolean(connection?.saveData));
  updateMotion();updateDataSaving();
  preference.addEventListener('change',updateMotion);
  connection?.addEventListener?.('change',updateDataSaving);
  return ()=>{preference.removeEventListener('change',updateMotion);connection?.removeEventListener?.('change',updateDataSaving)};
 },[home]);

 useEffect(()=>{
  if(!home)return;
  const updateVisibility=()=>setPageVisible(document.visibilityState==='visible');
  updateVisibility();document.addEventListener('visibilitychange',updateVisibility);
  return ()=>document.removeEventListener('visibilitychange',updateVisibility);
 },[home]);

 useEffect(()=>{
  if(!home){setSectionVisible(false);setVisibleIndices([]);return}
  const gallery=galleryRef.current;
  if(!gallery||!('IntersectionObserver' in window))return;
  const section=gallery.closest('section')??gallery;
  const visibleCards=new Map<number,boolean>();
  const observer=new IntersectionObserver(entries=>{
   let galleryIsVisible:boolean|null=null;
   for(const entry of entries){
    if(entry.target===section){galleryIsVisible=entry.isIntersecting&&entry.intersectionRatio>0;continue}
    const index=Number((entry.target as HTMLElement).dataset.previewIndex);
    if(Number.isNaN(index))continue;
    if(entry.isIntersecting&&entry.intersectionRatio>=.25)visibleCards.set(index,true);
    else visibleCards.delete(index);
   }
   if(galleryIsVisible!==null)setSectionVisible(galleryIsVisible);
   setVisibleIndices([...visibleCards.keys()].sort((a,b)=>a-b));
  },{threshold:[0,.25]});
  observer.observe(section);
  cardRefs.current.slice(0,displayedItems.length).forEach(card=>{if(card)observer.observe(card)});
  return ()=>observer.disconnect();
 },[home,displayedItems.length]);

 useEffect(()=>{
  setPreviewActive(canAutoPlay);
  return ()=>setPreviewActive(false);
 },[canAutoPlay,setPreviewActive]);

 useEffect(()=>{
  if(!canAutoPlay)return;
  setActivePreview(current=>current!==null&&candidates.includes(current)?current:nextVisiblePreview(current,candidates));
 },[canAutoPlay,candidateKey]);

 useEffect(()=>{
  if(!home||!canAutoPlay||activePreview===null||!activePreviewIsEligible){
   videoRefs.current.forEach(video=>video?.pause());
   setPlayingIndex(null);
   return;
  }
  const video=videoRefs.current[activePreview];
  if(!video){setFailedIndices(current=>addPreviewIndex(current,activePreview));return}
  videoRefs.current.forEach((other,index)=>{if(index!==activePreview)other?.pause()});
  video.muted=true;video.defaultMuted=true;video.playsInline=true;video.setAttribute('muted','');video.setAttribute('playsinline','');
  if(video.ended||(video.duration>0&&video.currentTime>=video.duration))video.currentTime=0;
  let elapsed=0,lastTime=video.currentTime,frame=0,cancelled=false,completed=false;
  const progress=progressRefs.current[activePreview];
  const setProgress=(value:number)=>{if(progress)progress.style.transform=`scaleX(${value})`};
  setProgress(0);
  const advance=()=>{
   if(cancelled||completed)return;
   completed=true;cancelAnimationFrame(frame);video.pause();setProgress(1);
   setPlayingIndex(current=>current===activePreview?null:current);
   const next=nextVisiblePreview(activePreview,candidatesRef.current);
   if(next===null)setActivePreview(null);
   else{setActivePreview(next);setTurn(current=>current+1)}
  };
  const onEnded=()=>advance();
  const tick=()=>{
   if(cancelled||completed)return;
   if(!video.paused&&!video.seeking&&video.readyState>=2){
    const currentTime=video.currentTime;
    if(currentTime>=lastTime)elapsed+=currentTime-lastTime;
    lastTime=currentTime;setProgress(Math.min(elapsed/PREVIEW_SECONDS,1));
    if(elapsed>=PREVIEW_SECONDS){advance();return}
   }else lastTime=video.currentTime;
   frame=requestAnimationFrame(tick);
  };
  video.addEventListener('ended',onEnded);
  frame=requestAnimationFrame(tick);
  const onPlayRejected=(error:unknown)=>{
   if(cancelled||mediaErrorName(error)==='AbortError')return;
   video.pause();setPlayingIndex(current=>current===activePreview?null:current);
   if(mediaErrorName(error)==='NotAllowedError')setBlockedIndices(current=>addPreviewIndex(current,activePreview));
   else setFailedIndices(current=>addPreviewIndex(current,activePreview));
  };
  try{video.play().catch(onPlayRejected)}catch(error){onPlayRejected(error)}
  return ()=>{
   cancelled=true;cancelAnimationFrame(frame);video.removeEventListener('ended',onEnded);video.pause();
   setPlayingIndex(current=>current===activePreview?null:current);
  };
 },[home,canAutoPlay,activePreview,activePreviewIsEligible,turn]);

 function togglePreviews(){
  if(controlPaused){
   setGalleryPaused(false);
   if(policyPaused)setMotionOverride(true);
   if(autoplayBlocked)setBlockedIndices(new Set());
  }else setGalleryPaused(true);
 }

 return <>
  {!home&&<div className="filters"><div>{['All work',...new Set(projects.filter(project=>has(project.src)).map(project=>project.category))].map(value=><button aria-pressed={category===value} key={value} onClick={()=>setCategory(value)}>{value}</button>)}</div><button className="icon" aria-label={compact?'Editorial view':'Compact view'} onClick={()=>setCompact(!compact)}><Icon name={compact?'grid':'list'}/></button></div>}
  <div className={'gallery '+(home?'homeGrid ':'')+(compact?'compact':'')} ref={home?galleryRef:undefined}>
   {displayedItems.map((project,index)=>{
    const isPreviewPlaying=playingIndex===index;
    const hasPreviewFrame=playedIndices.has(index);
    return <article id={'film-'+project.id} key={project.id} ref={home?element=>{cardRefs.current[index]=element}:undefined} data-preview-index={home?index:undefined}>
     <button className={'poster'+(hasPreviewFrame?' has-preview-frame':'')+(isPreviewPlaying?' is-preview-playing':'')} disabled={!has(project.src)} aria-label={'Play '+project.title} onClick={()=>open(project.order-1)}>
      {home&&has(project.src)&&<video ref={element=>{videoRefs.current[index]=element}} className="homePreviewVideo" src={project.src} poster={project.poster} muted playsInline preload={preloadIndices.has(index)?'metadata':'none'} aria-hidden="true" tabIndex={-1} onPlaying={()=>{setPlayedIndices(current=>addPreviewIndex(current,index));setPlayingIndex(index)}} onPause={()=>setPlayingIndex(current=>current===index?null:current)} onWaiting={()=>setPlayingIndex(current=>current===index?null:current)} onStalled={()=>setPlayingIndex(current=>current===index?null:current)} onError={()=>setFailedIndices(current=>addPreviewIndex(current,index))}/>}
      {has(project.poster)?<img loading="lazy" src={project.poster} alt={project.description}/>:<span className="fallback">R</span>}
      <span className="tag pid">{project.id} / 05</span>
      {has(project.src)&&<span className="roundPlay"><Icon name="play"/></span>}
      {home&&has(project.src)&&<span className="homePreviewProgress" aria-hidden="true"><span ref={element=>{progressRefs.current[index]=element}}/></span>}
     </button>
     <div className="meta"><span>{project.category}</span><span>{project.duration}</span></div>
     <h3>{project.title}</h3>{!home&&<p>{project.description}</p>}
    </article>
   })}
  </div>
  {home&&<div className="galleryPreviewControls"><button className="galleryPreviewToggle" type="button" onClick={togglePreviews} aria-label={autoplayBlocked?'Retry automatic previews':controlPaused?'Resume automatic previews':'Pause automatic previews'} aria-pressed={controlPaused}><Icon name={controlPaused?'play':'pause'} size={14}/><span>{autoplayBlocked?'Retry previews':controlPaused?'Resume previews':'Pause previews'}</span></button><span className="galleryPreviewMessage" role="status" aria-live="polite">{failedIndices.size?'A video preview could not be loaded.':blockedIndices.size&&candidates.length===0?'Automatic playback was blocked. Use a card’s play button to watch a video.':policyPaused?'Automatic previews are paused for your device preferences.':''}</span></div>}
 </>;
}
