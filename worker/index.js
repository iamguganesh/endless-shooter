// Cloudflare Worker + KV (binding: LB). Season = current month.
export default{async fetch(req,env){
 const u=new URL(req.url),h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Content-Type':'application/json'};
 if(req.method==='OPTIONS')return new Response(null,{headers:h});
 const season=new Date().toISOString().slice(0,7);
 if(u.pathname==='/score'&&req.method==='POST'){
  const b=await req.json(),name=String(b.name||'Player').slice(0,12).replace(/:/g,''),score=Math.floor(+b.score),secs=+b.t;
  if(!(score>=0)||!(secs>0)||score>secs*400+500)return new Response('{"ok":false}',{status:400,headers:h}); // basic sanity check
  const key=season+':'+name,old=+(await env.LB.get(key)||0);
  if(score>old)await env.LB.put(key,String(score));
  return new Response('{"ok":true}',{headers:h})}
 if(u.pathname==='/top'){const l=await env.LB.list({prefix:season+':'});
  const rows=await Promise.all(l.keys.map(async k=>({name:k.name.split(':')[1],score:+await env.LB.get(k.name)})));
  rows.sort((a,b)=>b.score-a.score);return new Response(JSON.stringify(rows.slice(0,10)),{headers:h})}
 return new Response('Endless Shooter API',{headers:h})}}
