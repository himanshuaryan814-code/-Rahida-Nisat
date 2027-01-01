// Vercel Node function. The static preview offers a local brief download.
const buckets=new Map();
const allowedServices=new Set(['AI Video Creation','Social Media Management','AI Commercials','Short-Form Content','Creative Content Strategy','Video Editing','Custom Project']);
export default async function contact(req,res){
 const reply=(status,message)=>res.status(status).json({message});
 if(req.method!=='POST'){res.setHeader('Allow','POST');return reply(405,'Use POST.')}
 if(!String(req.headers['content-type']).startsWith('application/json'))return reply(415,'Use JSON.');
 if(req.headers.origin){try{if(new URL(req.headers.origin).host!==req.headers.host)return reply(403,'Invalid origin.')}catch{return reply(403,'Invalid origin.')}}
 let data;try{data=typeof req.body==='string'?JSON.parse(req.body):req.body}catch{return reply(400,'Invalid JSON.')}
 if(!data||typeof data!=='object'||Array.isArray(data)||data.website)return reply(400,'Invalid enquiry.');
 const keys=['name','email','phone','brand','service','budget','timeline','description','reference'];
 for(const key of keys){if(data[key]!==undefined&&typeof data[key]!=='string')return reply(400,'Invalid field.');if((data[key]||'').length>(key==='description'?5000:key==='reference'?500:200))return reply(400,'Field too long.')}
 if(!data.name?.trim()||!/^\S+@[^\s@]+\.[^\s@]+$/.test(data.email||'')||!allowedServices.has(data.service)||!data.description||data.description.trim().length<10)return reply(422,'Check the required fields.');
 if(data.reference&&!/^https?:\/\//i.test(data.reference))return reply(422,'Use an HTTP or HTTPS reference.');
 const {RESEND_API_KEY,CONTACT_FROM,CONTACT_TO}=process.env;
 if(!RESEND_API_KEY||!CONTACT_FROM||!CONTACT_TO)return reply(503,'Delivery is not configured.');
 const now=Date.now(),ip=req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown';
 for(const [k,b] of buckets)if(b.until<=now)buckets.delete(k);
 const b=buckets.get(ip)||{count:0,until:now+600000};if(b.count>=4)return reply(429,'Try again later.');b.count++;buckets.set(ip,b);
 try{const r=await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(9000),headers:{Authorization:'Bearer '+RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:CONTACT_FROM,to:[CONTACT_TO],reply_to:data.email,subject:'Portfolio enquiry — '+data.service,text:keys.filter(k=>data[k]).map(k=>k.toUpperCase()+'\n'+data[k].trim()).join('\n\n')})});
 if(!r.ok||!(await r.json()).id)return reply(502,'Email provider could not accept the enquiry.');return reply(200,'Accepted for delivery.');
 }catch{return reply(502,'Email delivery unavailable.')}
}
