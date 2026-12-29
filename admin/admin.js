const $=s=>document.querySelector(s),E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const api=async(p,o={})=>{const r=await fetch("/api/"+p,{method:o.method||"GET",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:o.body?JSON.stringify(o.body):undefined});let j={};try{j=await r.json()}catch(e){}if(!r.ok){const e=new Error(j.error||"Something went wrong.");e.status=r.status;throw e}return j};
const ST=[["ongoing","Ongoing"],["upcoming","Upcoming"],["completed","Completed"]],TY=[["announcement","Announcement"],["event","Event"]],SC=[["international","International"],["local","Local / Philippines"]];
const S={projects:{t:"Projects",d:"Ongoing programs, plus upcoming and completed projects.",k:"status",ko:ST,n:"project",f:[["title","Title","text",1],["status","Status","select",1,ST],["description","Description","area"],["date","Date","date"],["timeline","Date text (optional)","text",0,"Shown instead of the date, e.g. Proposed for 2027"],["image","Photo","img"]]},
news:{t:"News & Updates",d:"Announcements and events. The site groups them by year.",k:"type",ko:TY,n:"post",f:[["type","Type","select",1,TY],["title","Title","text",1],["date","Date","date",1],["timeline","Date text (optional)","text",0,"e.g. January 15-16, 2027"],["details","Details","area",0,"Each new line stays on its own line: venue, time, fee."],["image","Photo","img"],["link","Link (optional)","text"]]},
partners:{t:"Partners & Logos",d:"Logos show on Home and International. Add an area of collaboration to also list a partner in the tables.",k:"scope",ko:SC,n:"partner",f:[["name","Name","text",1],["scope","Where","select",1,SC],["area","Area of collaboration","text",0,"Leave empty to show the logo only"],["logo","Logo","img"],["website","Website (optional)","text"]]}};
let tab="projects",flt="all",D={},dirty={},ed=-1;
const say=(t,c="")=>{const m=$("#msg");m.textContent=t;m.className=c};
const show=a=>{$("#login").hidden=a;$("#app").hidden=!a};
const fail=e=>{if(e.status===401){show(false);$("#le").textContent=""}else say(e.message,"bad")};
function render(){
$("#tabs").innerHTML=Object.keys(S).map(k=>`<button data-t="${k}" class="${k===tab?"on":""}">${S[k].t}${dirty[k]?" •":""}</button>`).join("");
const s=S[tab];$("#st").textContent=s.t;$("#sd").textContent=s.d;$("#pub").classList.toggle("dirty",!!dirty[tab]);
$("#chips").innerHTML=[["all","All"],...s.ko].map(([v,l])=>`<button data-c="${v}" class="${v===flt?"on":""}">${l}</button>`).join("");
const a=D[tab];if(!a){$("#list").innerHTML="<p>Loading…</p>";return}
const rows=a.map((x,i)=>[x,i]).filter(([x])=>flt==="all"||x[s.k]===flt);
$("#list").innerHTML=rows.length?rows.map(([x,i])=>{const im=x.image||x.logo,lb=(s.ko.find(o=>o[0]===x[s.k])||[0,x[s.k]||""])[1];
return `<article class="card"><div class="th">${im?`<img src="${E(im)}" alt="">`:""}</div><div class="ct"><h3>${E(x.title||x.name)}</h3><p><span class="pill ${E(x[s.k])}">${E(lb)}</span> ${E(x.timeline||x.date||x.area||"")}</p></div><div class="ca"><button data-u="${i}" title="Move up">↑</button><button data-d="${i}" title="Move down">↓</button><button data-e="${i}">Edit</button><button data-x="${i}" class="del">Delete</button></div></article>`}).join(""):"<p class='empty'>Nothing here yet. Click “Add new” to create the first one.</p>"}
async function load(){render();if(D[tab])return;try{D[tab]=(await api("content?name="+tab)).items||[]}catch(e){return fail(e)}render()}
function openF(i){ed=i;const s=S[tab],x=i<0?{}:D[tab][i];$("#dt").textContent=(i<0?"Add ":"Edit ")+s.n;
$("#fields").innerHTML=s.f.map(([k,l,t,r,o])=>{const v=x[k]??"";let c;
if(t==="select")c=`<select name="${k}">${o.map(([a,b])=>`<option value="${a}"${a===v?" selected":""}>${b}</option>`).join("")}</select>`;
else if(t==="area")c=`<textarea name="${k}" rows="5">${E(v)}</textarea>`;
else if(t==="img")c=`<input type="hidden" name="${k}" value="${E(v)}"><div class="up"><img class="pv" src="${E(v)}" alt=""${v?"":" hidden"}><label class="btn alt sm">Choose image<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-k="${k}" hidden></label><button type="button" class="btn alt sm" data-r="${k}">Remove</button><span class="us"></span></div>`;
else c=`<input name="${k}" type="${t==="date"?"date":"text"}" value="${E(v)}"${r?" required":""}>`;
return `<div class="f"><label>${l}${r?" *":""}</label>${c}${typeof o==="string"?`<small>${E(o)}</small>`:""}</div>`}).join("");
$("#drawer").hidden=$("#scrim").hidden=false}
const closeF=()=>{$("#drawer").hidden=$("#scrim").hidden=true};
async function shrink(f){if(f.type==="image/gif")return[f,f.type];const b=await createImageBitmap(f),m=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement("canvas");c.width=Math.round(b.width*m);c.height=Math.round(b.height*m);c.getContext("2d").drawImage(b,0,0,c.width,c.height);const t=f.type==="image/png"?"image/png":"image/jpeg";return[await new Promise(r=>c.toBlob(r,t,.85)),t]}
document.addEventListener("change",async e=>{const inp=e.target.closest("[data-k]");if(!inp||!inp.files[0])return;const f=inp.files[0],box=inp.closest(".up"),us=box.querySelector(".us");us.textContent="Uploading…";
try{const[bl,t]=await shrink(f),data=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result.split(",")[1]);fr.readAsDataURL(bl)});
const {path}=await api("upload",{method:"POST",body:{name:f.name,type:t,data}});box.previousElementSibling.value=path;const pv=box.querySelector(".pv");pv.src=path;pv.hidden=false;us.textContent="Uploaded"}catch(x){us.textContent=x.message;if(x.status===401)fail(x)}});
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const a=D[tab],d=b.dataset;
if(d.t){tab=d.t;flt="all";say("");load()}else if(d.c!==undefined){flt=d.c;render()}
else if(d.e!==undefined)openF(+d.e);
else if(d.x!==undefined){if(confirm("Delete this item? It is removed from the site after you publish.")){a.splice(+d.x,1);dirty[tab]=1;render()}}
else if(d.u!==undefined||d.d!==undefined){const i=+(d.u??d.d),j=d.u!==undefined?i-1:i+1;if(j>=0&&j<a.length){[a[i],a[j]]=[a[j],a[i]];dirty[tab]=1;render()}}
else if(d.r){const h=$(`#fields [name="${d.r}"]`);h.value="";const pv=b.parentElement.querySelector(".pv");pv.hidden=true;pv.removeAttribute("src")}});
$("#add").onclick=()=>openF(-1);$("#dc").onclick=closeF;$("#scrim").onclick=closeF;
$("#df").onsubmit=e=>{e.preventDefault();const o={};new FormData(e.target).forEach((v,k)=>{v=String(v).trim();if(v)o[k]=v});D[tab][ed<0?D[tab].length:ed]=o;dirty[tab]=1;closeF();render()};
$("#pub").onclick=async()=>{const b=$("#pub");b.disabled=true;say("Publishing…");try{await api("content?name="+tab,{method:"PUT",body:{items:D[tab]}});dirty[tab]=0;say("Published. Your website updates in about a minute.","ok")}catch(e){fail(e)}b.disabled=false;render()};
$("#lf").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;$("#le").textContent="";try{await api("login",{method:"POST",body:{password:$("#pw").value}});$("#pw").value="";$("#pw").type="password";$("#eye").classList.remove("on");show(true);D={};load()}catch(x){$("#le").textContent=x.message}b.disabled=false};
$("#out").onclick=async()=>{await api("logout",{method:"POST"}).catch(()=>{});D={};dirty={};show(false)};
window.onbeforeunload=e=>Object.values(dirty).some(Boolean)?(e.preventDefault(),""):undefined;
api("session").then(()=>{show(true);load()}).catch(()=>show(false));
$("#eye").onclick=()=>{const i=$("#pw"),s=i.type==="password",b=$("#eye");i.type=s?"text":"password";b.classList.toggle("on",s);b.setAttribute("aria-pressed",s);b.setAttribute("aria-label",s?"Hide password":"Show password");i.focus()};
