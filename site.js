const pages=[["index.html","Home"],["about.html","About Us"],["projects.html","Projects"],["news.html","News & Updates"],["international.html","International"]];
const here=location.pathname.split("/").pop()||"index.html";
const cur=p=>(p===here||(here===""&&p==="index.html")||(p.replace(".html","")===here))?' aria-current="page"':"";
const links=pages.map(([p,t])=>`<li><a href="${p}"${cur(p)}>${t}</a></li>`).join("");
document.getElementById("site-header").innerHTML=`<div class="bar"><a class="brand" href="index.html"><img src="assets/paagrico-logo.png" alt=""><span>PAAGRICO</span></a><button id="menu" aria-expanded="false" aria-controls="nav">Menu</button><nav id="nav" aria-label="Main"><ul>${links}</ul></nav></div>`;
const FB="https://www.facebook.com/PAAGRICO.butuan",NEWSLETTER_EMAIL="";
const half=Math.ceil(pages.length/2);
const col=a=>`<ul>${a.map(([p,t])=>`<li><a href="${p}">${t}</a></li>`).join("")}</ul>`;
document.getElementById("site-footer").innerHTML=`
<div class="updates"><div class="wrap"><div><h2>Get updates</h2><p>News from the cooperative, straight to your inbox.</p></div>
<form class="sub" id="sub"><label class="sr" for="em" style="position:absolute;left:-9999px">Email address</label><input id="em" type="email" placeholder="Email address" required><button>GO</button><p class="sub-msg" id="subm" role="status"></p></form>
<div class="social"><h2>Follow us</h2><a href="${FB}" aria-label="PAAGRICO on Facebook" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M13.5 22v-8h2.7l.5-3.2h-3.2V8.8c0-.9.4-1.7 1.8-1.7h1.5V4.3S15.5 4 14.2 4c-2.6 0-4.3 1.6-4.3 4.4v2.4H7.2V14h2.7v8z"/></svg></a></div></div></div>
<div class="wrap cols"><div>${col(pages.slice(0,half))}</div><div>${col(pages.slice(half))}</div>
<div><ul><li><a href="international.html">ASEAN Sports and Events Inc.</a></li><li><a href="international.html">Climate Change Commission</a></li></ul></div>
<div><h3>Contact us</h3><p>P-5A National Highway, Libertad, Butuan City, Agusan del Norte 8600, Philippines</p><p>Phone: <a href="tel:+639386145480">0938-614-5480</a>, <a href="tel:+639567044091">0956-704-4091</a></p><p><a href="mailto:philagarwoodcooperative@gmail.com">philagarwoodcooperative@gmail.com</a></p><p>Contact persons: Raquel B. Cultura, Honeylyn O. Ramos</p><p><a href="${FB}" target="_blank" rel="noopener">Send us a message</a></p></div>
<div class="feature"><h3>About PAAGRICO</h3><p>Sustainable agriculture, environmental conservation, and economic opportunity for Filipino farmers and agripreneurs.</p><a href="about.html">Learn more</a></div></div>
<div class="legal"><div class="wrap" style="padding:0">Copyright ${new Date().getFullYear()} Philippine Agarwood and AgriSkills Agriculture Cooperative</div></div>`;
document.getElementById("sub").onsubmit=e=>{e.preventDefault();const m=document.getElementById("subm");
if(!NEWSLETTER_EMAIL){m.textContent="Sign-ups open soon. Follow us on Facebook for updates.";return}
location.href=`mailto:${NEWSLETTER_EMAIL}?subject=Subscribe&body=${encodeURIComponent(document.getElementById("em").value)}`};
const b=document.getElementById("menu"),n=document.getElementById("nav");
b.onclick=()=>{const o=n.classList.toggle("open");b.setAttribute("aria-expanded",o)};
