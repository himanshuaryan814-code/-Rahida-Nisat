const films=[
 ['Citrus in Motion','Product visuals','A yellow backdrop, a bright tube and bubbles bring a playful energy to this skincare film.','00:18'],
 ['The Serum Edit','Skincare stories','A handheld dropper bottle anchors a close-up, presenter-led skincare story.','00:15'],
 ['Burgundy Close-Up','Beauty films','A tonal beauty composition pairs rich burgundy fabric with a cosmetic bottle close-up.','00:10'],
 ['The Unboxing','Skincare stories','A parcel and a skincare tube introduce a product discovery in a vertical frame.','00:10'],
 ['Golden Drops','Skincare stories','A presenter brings a small bottle into focus in this extended beauty feature.','00:52']
];
export const projects=films.map(([title,category,description,duration],i)=>{
 const id=String(i+1).padStart(2,'0');
 return {id,title,category,description,duration,src:'/videos/video-'+id+'.mp4',poster:'/posters/video-'+id+'.webp',orientation:'portrait',aspectRatio:'9/16',featured:i===0,order:i+1};
});
