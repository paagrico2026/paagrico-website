const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nl=s=>esc(s).replace(/\n/g,"<br>");
const fmt=d=>d?new Date(d+"T00:00:00").toLocaleDateString("en-PH",{year:"numeric",month:"long",day:"numeric"}):"";
const when=i=>esc(i.timeline||fmt(i.date));
const today=new Date().toISOString().slice(0,10);
const load=async f=>{try{const r=await fetch("content/"+f+".json",{cache:"no-cache"});return(await r.json()).items||[]}catch(e){return[]}};
const img=i=>i.image?`<img class="thumb" src="${esc(i.image)}" alt="" loading="lazy">`:"";
const sortEvents=a=>[...a.filter(e=>(e.date||"9")>=today).sort((x,y)=>(x.date||"").localeCompare(y.date||"")),...a.filter(e=>(e.date||"9")<today).sort((x,y)=>(y.date||"").localeCompare(x.date||""))];
const post=(i,past)=>`<div><span class="tag">${past?"Completed, ":""}${when(i)}</span><h3>${esc(i.title)}</h3></div><div><p>${nl(i.details)}</p>${img(i)}${i.link?`<p><a href="${esc(i.link)}" target="_blank" rel="noopener">Read more</a></p>`:""}</div>`;
(async()=>{
const $=id=>document.getElementById(id);
if($("projects")){const it=await load("projects");
const g=[["ongoing","Ongoing projects","","Description"],["upcoming","Upcoming projects","tint","Expected timeline"],["completed","Completed projects and activities","","Date"]];
$("projects").innerHTML=g.map(([k,t,c,h])=>{const rows=it.filter(i=>i.status===k);
const body=rows.map(i=>`<tr><td>${esc(i.title)}${k==="ongoing"?"":(i.description?`<br><small>${esc(i.description)}</small>`:"")}${k==="ongoing"?"":img(i)}</td><td>${k==="ongoing"?esc(i.description)+img(i):when(i)}</td></tr>`).join("");
return `<section class="${c}"><div class="wrap"><h2>${t}</h2>${rows.length?`<div class="tbl"><table><thead><tr><th>${k==="completed"?"Project / activity":"Project"}</th><th>${h}</th></tr></thead><tbody>${body}</tbody></table></div>`:"<p>Nothing posted yet.</p>"}</div></section>`}).join("")}
if($("news")){const it=await load("news");
const ann=it.filter(i=>i.type==="announcement").sort((a,b)=>(b.date||"").localeCompare(a.date||""));
const ev=sortEvents(it.filter(i=>i.type!=="announcement"));
$("news").innerHTML=(ann.length?`<section><div class="wrap"><h2>Latest posts</h2><div class="rows">${ann.map(i=>post(i,false)).join("")}</div></div></section>`:"")+
`<section class="tint"><div class="wrap"><h2>Events</h2>${ev.length?`<div class="rows">${ev.map(i=>post(i,(i.date||"9")<today)).join("")}</div>`:"<p>No events posted yet.</p>"}</div></section>`}
if($("coming")){const ev=(await load("news")).filter(e=>e.type!=="announcement"&&(e.date||"")>=today).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
$("coming").innerHTML=ev.length?ev.map(i=>post(i,false)).join(""):"<div><h3>Nothing scheduled yet</h3></div><div><p>Follow our Facebook page for the latest announcements.</p></div>"}
})();
(async()=>{
const $=id=>document.getElementById(id);
if(!$("intl-orgs")&&!$("home-logos"))return;
const it=await load("partners");
const card=i=>{const inner=`<img src="${esc(i.logo)}" alt="${esc(i.name)}" loading="lazy"><p>${esc(i.name)}</p>`;return i.website?`<a class="logo" href="${esc(i.website)}" target="_blank" rel="noopener">${inner}</a>`:`<div class="logo">${inner}</div>`};
const logos=it.filter(i=>i.logo).map(card).join("");
if($("home-logos"))$("home-logos").innerHTML=logos;
if($("all-logos"))$("all-logos").innerHTML=logos||"<p>No logos yet.</p>";
const tb=s=>{const r=it.filter(i=>i.scope===s&&i.area);return r.length?`<div class="tbl"><table><thead><tr><th>Organization</th><th>Area of collaboration</th></tr></thead><tbody>${r.map(i=>`<tr><td>${esc(i.name)}</td><td>${esc(i.area)}</td></tr>`).join("")}</tbody></table></div>`:"<p>Nothing posted yet.</p>"};
if($("intl-orgs"))$("intl-orgs").innerHTML=tb("international");
if($("local-orgs"))$("local-orgs").innerHTML=tb("local");
})();
