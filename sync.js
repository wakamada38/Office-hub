(function(){
const CFG={apiKey:"AIzaSyCBTwx-lTkB3-seHi8_esZm32K5o2tu2Dc",authDomain:"office-hub-ee7c7.firebaseapp.com",projectId:"office-hub-ee7c7",storageBucket:"office-hub-ee7c7.firebasestorage.app",messagingSenderId:"629406133840",appId:"1:629406133840:web:3971d8298289c27d222b55"};
const KEYS=["sheet1","docs","deck1"],CH=400000,V="10.12.2",$=id=>document.getElementById(id);
let auth,db,uid=null,busy=false,msg="",tm;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const hs=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return s.length+":"+h};
const gm=k=>{try{return JSON.parse(localStorage.getItem("hubsync_"+k)||"{}")}catch(e){return{}}};
const sm=(k,m)=>{try{localStorage.setItem("hubsync_"+k,JSON.stringify(m))}catch(e){}};
const ld=u=>new Promise((r,j)=>{const s=document.createElement("script");s.src=u;s.onload=r;s.onerror=j;document.head.appendChild(s)});
const btn=document.createElement("button");btn.innerHTML="<span>☁️</span>Sync";document.querySelector("nav").insertBefore(btn,$("ins"));
const icon=i=>btn.firstChild.textContent=i;
const md=document.createElement("div");md.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.5);display:none;align-items:center;justify-content:center;z-index:50;padding:16px";
md.innerHTML='<div id="cb" style="background:var(--bg);color:var(--fg);border:1px solid var(--bd);border-radius:10px;padding:14px;width:100%;max-width:380px;display:flex;flex-direction:column;gap:8px"></div>';document.body.appendChild(md);
md.onclick=e=>{if(e.target===md)md.style.display="none"};
btn.onclick=()=>{ui();md.style.display="flex"};
function ui(){const b=$("cb"),I='style="height:38px;border:1px solid var(--bd);border-radius:6px;padding:0 8px;background:var(--bg);color:var(--fg);font:inherit"',B='style="height:38px;border:1px solid var(--bd);border-radius:6px;background:var(--tb);color:var(--fg);font:inherit"';
if(!auth){b.innerHTML=`<b>Cloud sync</b><div>Sync is unavailable right now (offline?).</div><button ${B} id="sx">Close</button>`;$("sx").onclick=()=>md.style.display="none";return}
b.innerHTML=uid?`<b>Cloud sync</b><div>${esc(auth.currentUser.email)}</div><div style="font-size:12px;opacity:.8">${esc(msg)}</div><button ${B} id="sn">Sync now</button><button ${B} id="so">Sign out</button><button ${B} id="sx">Close</button>`
:`<b>Sign in to sync across devices</b><input id="em" name="email" type="email" inputmode="email" placeholder="Email" autocomplete="username" ${I}><input id="pw" name="password" type="password" placeholder="Password (6+ characters)" autocomplete="current-password" ${I}><div id="mg" style="font-size:12px;color:#d93025;min-height:16px">${esc(msg)}</div><button ${B} id="si">Sign in</button><button ${B} id="su">Create account</button><button ${B} id="sg">Continue with Google</button><button ${B} id="sr">Forgot password</button><button ${B} id="sx">Not now</button>`;
const say=t=>{msg=t;const g=$("mg");if(g)g.textContent=t};const run=fn=>fn().catch(e=>{say(({"auth/invalid-credential":"Wrong email or password","auth/invalid-email":"Enter a valid email","auth/missing-password":"Enter your password","auth/weak-password":"Password needs 6+ characters","auth/email-already-in-use":"Account exists. Tap Sign in","auth/user-not-found":"No account for that email","auth/network-request-failed":"No internet connection","auth/unauthorized-domain":"Add this site under Authentication > Settings > Authorized domains","auth/operation-not-allowed":"This sign-in method is not enabled in Firebase","auth/popup-closed-by-user":"Sign-in cancelled"})[e.code]||String(e.code||e.message||"Error"))});const need=()=>{if(!$("em").value.trim()||!$("pw").value){say("Enter your email and password first");return false}return true};
$("sx").onclick=()=>{md.style.display="none";try{localStorage.setItem("hub_skip","1")}catch(e){}};
if(uid){$("sn").onclick=()=>sync();$("so").onclick=()=>auth.signOut()}
else{$("si").onclick=()=>{if(need())run(()=>auth.signInWithEmailAndPassword($("em").value.trim(),$("pw").value))};$("sg").onclick=()=>run(()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()));
$("su").onclick=()=>{if(need())run(()=>auth.createUserWithEmailAndPassword($("em").value.trim(),$("pw").value))};
$("sr").onclick=()=>{if(!$("em").value.trim())return say("Enter your email first");run(async()=>{await auth.sendPasswordResetEmail($("em").value.trim());say("Reset email sent. Check your inbox")})}}}
async function sync(){if(!uid||busy)return;busy=true;icon("⏳");let reload=false;
try{const base=db.collection("users").doc(uid);
for(const k of KEYS){const lv=localStorage.getItem(k),m=gm(k),lh=lv==null?"":hs(lv);
if(lv!=null&&lh!==m.ch){m.ch=lh;m.lt=Date.now()}
const changed=lv!=null&&lh!==m.h,rs=await base.collection("sync").doc(k).get(),r=rs.exists?rs.data():null;
let act="";
if(!r)act=lv!=null?"push":"";
else if(lh===r.h){m.t=r.t;m.h=lh}
else if(!m.t)act="pull";
else if(r.t>m.t)act=(!changed||r.t>(m.lt||0))?"pull":"push";
else if(changed)act="push";
if(act==="pull"){const n=r.n,ps=[];for(let i=0;i<n;i++)ps.push(base.collection("chunks").doc(k+"_"+i).get());
const ds=await Promise.all(ps);if(ds.every(d=>d.exists)){const s=ds.map(d=>d.data().d).join("");
if(lv!=null&&lv!==s){try{localStorage.setItem(k+"__bk",lv)}catch(e){}}
localStorage.setItem(k,s);m.t=r.t;m.h=hs(s);m.ch=m.h;reload=true}}
else if(act==="push"){const t=Date.now(),n=Math.max(1,Math.ceil(lv.length/CH)),b=db.batch();
for(let i=0;i<n;i++)b.set(base.collection("chunks").doc(k+"_"+i),{d:lv.slice(i*CH,(i+1)*CH)});
if(r)for(let i=n;i<r.n;i++)b.delete(base.collection("chunks").doc(k+"_"+i));
b.set(base.collection("sync").doc(k),{t,n,h:lh});await b.commit();m.t=t;m.h=lh;m.ch=lh}
sm(k,m)}
if(reload){T.forEach(t=>{const f=$("f-"+t);if(f.dataset.l)try{f.contentWindow.location.reload()}catch(e){}});if(typeof toast==="function")toast("Updated from the cloud")}
msg="Last synced "+new Date().toLocaleTimeString();icon("✅")}
catch(e){msg=String(e.code||e.message);icon("⚠️")}
busy=false}
function dirty(){if(!uid)return false;return KEYS.some(k=>{const v=localStorage.getItem(k);return v!=null&&hs(v)!==gm(k).h})}
setInterval(()=>{if(dirty()){clearTimeout(tm);tm=setTimeout(sync,2500)}},6000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});addEventListener("online",sync);
(async()=>{try{for(const p of ["app","auth","firestore"])await ld(`https://www.gstatic.com/firebasejs/${V}/firebase-${p}-compat.js`);
firebase.initializeApp(CFG);auth=firebase.auth();db=firebase.firestore();
auth.onAuthStateChanged(u=>{uid=u?u.uid:null;msg="";icon(u?"⏳":"☁️");if(u){sync();md.style.display="none"}else if(!localStorage.getItem("hub_skip")){ui();md.style.display="flex"}})}catch(e){icon("☁️")}})();
})();
