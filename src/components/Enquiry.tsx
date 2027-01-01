'use client';
import {useEffect,useRef,useState} from 'react';
import {services,budgets,site} from '../data/site';
const options=[...services.map(s=>s[0]),'Custom Project'];
const fields=[['name','Full Name','text',true],['email','Email Address','email',true],['phone','Phone or WhatsApp','tel',false],['brand','Business or Brand Name','text',false]] as const;
export default function Enquiry(){
 const [service,setService]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
 const delivery=process.env.NEXT_PUBLIC_CONTACT_DELIVERY==='enabled';
 useEffect(()=>{const p=new URLSearchParams(location.search).get('service')||'';if(options.includes(p))setService(p)},[]);
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;const data=Object.fromEntries(new FormData(form));const body=Object.entries(data).filter(([key,value])=>key!=='website'&&value).map(([key,value])=>key.toUpperCase()+'\n'+value).join('\n\n');
 if(!delivery){if(site.email){location.href='mailto:'+site.email+'?subject=Project%20enquiry&body='+encodeURIComponent(body);setStatus('Your email draft is ready to send in your mail app.');return}
 if(site.whatsapp){window.open('https://wa.me/'+site.whatsapp+'?text='+encodeURIComponent(body),'_blank','noopener');setStatus('Complete your enquiry in WhatsApp.');return}
 const url=URL.createObjectURL(new Blob([body],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download='project-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setStatus('Your brief has been downloaded. Delivery is not connected yet.');return}
 setBusy(true);setStatus('Sending your enquiry…');try{const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!response.ok)throw new Error(response.status===429?'Please wait a little before sending again.':'Delivery failed. Your details are still here so you can retry.');setStatus('Your enquiry was accepted for delivery.');form.reset();setService('')}catch(e){setStatus(e instanceof Error?e.message:'Unable to send. Please try again.')}finally{setBusy(false)}}
 return <form className="contactForm" onSubmit={submit}>
  <h3>Project enquiry</h3>
  <p className="contactFormIntro">Fields marked * are required.</p>
  <div className="fieldGrid">
   {fields.map(([key,label,type,required])=><label key={key}>{label}{required?' *':''}<input name={key} type={type} required={required} maxLength={200} autoComplete={{name:'name',email:'email',phone:'tel',brand:'organization'}[key]}/></label>)}
   <label>Service Required *<select name="service" required value={service} onChange={e=>setService(e.target.value)}><option value="">Select a service</option>{options.map(s=><option key={s}>{s}</option>)}</select></label>
   <label>Project Budget<select name="budget"><option value="">Select a budget</option>{budgets.map(s=><option key={s}>{s}</option>)}</select></label>
   <label>Preferred Timeline<input name="timeline" placeholder="e.g. Late February" maxLength={160}/></label>
   <label>Reference Link<input type="url" name="reference" placeholder="https://" maxLength={500}/></label>
   <label className="wide">Project Description *<textarea required minLength={10} maxLength={5000} rows={5} name="description" placeholder="Tell me about your brand, audience, requirements and creative vision."/></label>
  </div>
  <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
  {!delivery&&!site.email&&!site.whatsapp&&<p className="contactDeliveryNotice">Enquiry delivery is being set up. You can save a copy of your project brief.</p>}
  <button className="btn primary" disabled={busy}>{busy?'Sending…':delivery?'Send Project Enquiry ↗':site.email?'Open Email Draft ↗':site.whatsapp?'Continue in WhatsApp ↗':'Download Project Brief ↓'}</button>
  <output aria-live="polite">{status}</output>
 </form>
}

export function ProjectEnquirySection(){
 const sectionRef=useRef<HTMLElement>(null),[revealed,setRevealed]=useState(false);
 useEffect(()=>{
  const section=sectionRef.current;
  if(!section||!('IntersectionObserver' in window)){setRevealed(true);return}
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setRevealed(true);observer.disconnect()}},{threshold:.08});
  observer.observe(section);
  return ()=>observer.disconnect();
 },[]);
 return <section id="project-enquiry" className="closing enquiryClosing" ref={sectionRef} data-revealed={revealed?'true':undefined}>
  <div className="wrap enquiryClosingInner">
   <div className="enquiryClosingCopy">
    <span className="label"><b/> PROJECT ENQUIRIES</span>
    <h2>Let’s create<br/>something<br/><em>extraordinary.</em></h2>
    <h3>Tell me about your idea.</h3>
    <p>Have a brand, an idea or a project in mind? Share your vision, goals and requirements, and let’s create something memorable together.</p>
    <p className="enquiryClosingNote">A rough concept is enough. Add a reference if you have a particular look or style in mind.</p>
   </div>
   <Enquiry/>
  </div>
 </section>
}
