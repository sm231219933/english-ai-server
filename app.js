// CHUNKI KE PATHSHAALA — SCHOOL CONTENT ROUTER
const REPO_BASE_URL = "https://raw.githubusercontent.com/sm231219933/english-ai-server/main/";
let currentCategory=null, currentClass=null, currentSubject=null, currentSubBook=null, currentBoard=null, currentStream=null;
let curriculum={classes:{}};
let deferredPrompt=null;

if ("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(err=>console.warn("Service worker:",err)));
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;const b=document.getElementById("btnPwaInstall");if(b)b.style.display="block";});
function installPWA(){if(!deferredPrompt)return;deferredPrompt.prompt();deferredPrompt.userChoice.finally(()=>{deferredPrompt=null;const b=document.getElementById("btnPwaInstall");if(b)b.style.display="none";});}
function shareWebApp(){const data={title:"Chunki Ke Pathshaala",text:"Chunki Ke Pathshaala — School Learning",url:location.href};if(navigator.share)navigator.share(data).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(()=>alert("App link copied!"));else alert(location.href);}

const classCategories={
 primary:{title:"Primary Classes (Class 1st to 5th)",classes:[1,2,3,4,5]},
 middle:{title:"Middle & Secondary (Class 6th to 10th)",classes:[6,7,8,9,10]},
 senior:{title:"Senior Secondary (Class 11th & 12th)",classes:[11,12]}
};
const classIcons={1:"🎒",2:"🎒",3:"🎒",4:"🎒",5:"🎒",6:"📘",7:"📘",8:"📘",9:"🎓",10:"🎓",11:"🚀",12:"👑"};
const sstSubBooks=[
 {id:"history",name:"History (इतिहास)",icon:"🏛️",color:"#E11D48"},
 {id:"geography",name:"Geography (भूगोल)",icon:"🗺️",color:"#0284C7"},
 {id:"civics",name:"Civics / Political Science (नागरिक शास्त्र)",icon:"⚖️",color:"#D97706"},
 {id:"economics",name:"Economics (अर्थशास्त्र)",icon:"📊",color:"#059669"}
];
async function loadCurriculum(){
 const grid=document.getElementById("subjectGrid");
 try{const res=await fetch("./curriculum.json",{cache:"no-store"});if(!res.ok)throw new Error("curriculum.json not found");curriculum=await res.json();}
 catch(err){console.error(err);if(grid)grid.innerHTML='<div class="empty-state">Curriculum data load नहीं हो पाया। कृपया curriculum.json जाँचें।</div>';}
}
document.addEventListener("DOMContentLoaded",loadCurriculum);

function selectBoard(board){currentBoard=board;showScreen("screenCategories");document.getElementById("btnNavBack").style.display="inline-block";}
function selectStream(stream){currentStream=stream;document.getElementById("txtSubjectHeader").innerText="Class "+currentClass+" · "+stream+" · "+currentBoard;renderSubjectGrid();showScreen("screenSubjects");}
function renderStreamGrid(){const grid=document.getElementById("streamGrid");grid.innerHTML="";[{id:"science",name:"Science (PCM / PCB)",icon:"🧪"},{id:"commerce",name:"Commerce",icon:"📊"},{id:"arts",name:"Arts / Humanities",icon:"🎨"}].forEach(st=>{const b=document.createElement("button");b.className="card-item";b.type="button";b.innerHTML='<div class="icon">'+st.icon+'</div><div class="title">'+st.name+'</div>';b.onclick=()=>selectStream(st.id);grid.appendChild(b);});}
function selectCategory(key){currentCategory=key;document.getElementById("txtClassCategoryHeader").innerText=classCategories[key].title;renderClassGrid(key);showScreen("screenClasses");document.getElementById("btnNavBack").style.display="inline-block";}
function renderClassGrid(key){const grid=document.getElementById("classGrid");grid.innerHTML="";grid.className="grid-2col class-grid "+(key==="primary"?"primary-class-grid":key==="middle"?"middle-class-grid":"senior-class-grid");classCategories[key].classes.forEach(level=>{const card=document.createElement("button");card.type="button";card.className="card-item class-card class-card-"+(key==="primary"?"primary":key==="middle"?"middle":"senior");card.innerHTML='<span class="class-sparkle" aria-hidden="true">✦</span><div class="icon">'+classIcons[level]+'</div><div class="title">Class '+level+'</div><div class="sub">'+(key==="primary"?"Let’s explore & play!":key==="middle"?"Learn • Discover • Achieve":"Prepare for your future") +'</div><span class="class-open">Explore →</span>';card.onclick=()=>selectClass(level);grid.appendChild(card);});}
function selectClass(level){currentClass=level;currentStream=null;if(level>=11){renderStreamGrid();showScreen("screenStreams");return;}document.getElementById("txtSubjectHeader").innerText="Class "+level+" — "+currentBoard+" Subjects";renderSubjectGrid();showScreen("screenSubjects");}
function getSubjects(){let subjects=(curriculum.classes[String(currentClass)]||{}).subjects||[];if(currentClass>=11&&currentStream!=="science")return [];return subjects;}
function renderSubjectGrid(){const grid=document.getElementById("subjectGrid");grid.innerHTML="";const subjects=getSubjects();if(!subjects.length){grid.innerHTML='<div class="empty-state"><div class="empty-icon">📚</div><h3>अभी subjects/files उपलब्ध नहीं हैं</h3><p>इस class के लिए repository में अभी कोई subject folder या lesson file दर्ज नहीं है। curriculum.json में subject जोड़ने पर यहाँ दिखाई देगा।</p></div>';return;}
 subjects.forEach(sub=>{const card=document.createElement("button");card.type="button";card.className="card-item";card.style.borderLeft="4px solid "+(sub.color||"#0284C7");card.innerHTML='<div class="icon">'+(sub.icon||"📘")+'</div><div class="title" style="color:'+(sub.color||"#0284C7")+'">'+sub.name+'</div><div class="sub">'+(sub.chapters||[]).length+' chapters · '+(sub.files||[]).length+' extra files</div>';card.onclick=()=>selectSubject(sub.id);grid.appendChild(card);});}
function selectSubject(id){currentSubject=getSubjects().find(s=>s.id===id);if(!currentSubject)return;document.getElementById("txtChapterHeader").innerText="Class "+currentClass+" · "+currentSubject.name;renderChapterList();showScreen("screenChapters");}
function renderChapterList(){const list=document.getElementById("chapterList");list.innerHTML="";
 const extras=currentSubject.files||[];if(extras.length){const block=document.createElement("section");block.className="resource-group";block.innerHTML='<h3>📂 Subject Resources</h3>';extras.forEach((f,i)=>block.appendChild(resourceButton(f,"File "+(i+1),"📄")));list.appendChild(block);}
 const chapters=currentSubject.chapters||[];if(!chapters.length){const empty=document.createElement("div");empty.className="empty-state";empty.textContent="इस subject में अभी chapter files नहीं जोड़ी गई हैं।";list.appendChild(empty);return;}
 chapters.forEach((ch,index)=>{const card=document.createElement("section");card.className="chapter-card chapter-expanded";const info=document.createElement("div");info.className="chapter-info";info.innerHTML='<h3>'+(ch.title||("Chapter "+(ch.number||index+1)))+'</h3><p>'+(ch.lessonFiles||[]).length+' lesson file(s) · '+(ch.testFiles||[]).length+' test file(s)</p>';card.appendChild(info);
 const resources=document.createElement("div");resources.className="chapter-resources";(ch.lessonFiles||[]).forEach((f,i)=>resources.appendChild(resourceButton(f,"Lesson "+(i+1),"📖")));(ch.testFiles||[]).forEach((f,i)=>resources.appendChild(resourceButton(f,"Test "+(i+1),"📝")));
 if(!resources.children.length){const p=document.createElement("p");p.className="empty-note";p.textContent="इस chapter में अभी कोई file नहीं है।";resources.appendChild(p);}card.appendChild(resources);list.appendChild(card);});
}
function resourceButton(path,label,icon){const b=document.createElement("button");b.type="button";b.className="resource-button";b.innerHTML='<span>'+icon+' '+label+'</span><small>Open ↗</small>';b.addEventListener("click",()=>openContentFile(path));return b;}
async function openContentFile(path){showScreen("screenViewer");const box=document.getElementById("viewerContainer");box.innerHTML='<div class="loading-box"><div class="spinner"></div><p>GitHub से file लोड हो रही है…</p></div>';const url=REPO_BASE_URL+path.split("/").map(encodeURIComponent).join("/");try{const res=await fetch(url);if(!res.ok)throw new Error("HTTP "+res.status);const html=await res.text();box.innerHTML=html;}catch(err){box.innerHTML='<div class="empty-state"><h3>📄 File load नहीं हुई</h3><p>'+path+'</p><p>GitHub पर file path और नाम जाँचें।</p><button class="resource-button" onclick="navigateBack()">← Back to chapters</button></div>';console.error(err);}}
function renderSstSubBooks(){const grid=document.getElementById("sstSubBookGrid");grid.innerHTML="";sstSubBooks.forEach(book=>{const card=document.createElement("button");card.type="button";card.className="card-item";card.style.borderLeft="4px solid "+book.color;card.innerHTML='<div class="icon">'+book.icon+'</div><div class="title">'+book.name+'</div>';card.onclick=()=>{const sub=getSubjects().find(s=>s.id==="sst_"+book.id);if(sub)selectSubject(sub.id);else{grid.insertAdjacentHTML("beforeend",'<p class="empty-note">इस SST book की files अभी उपलब्ध नहीं हैं।</p>');}};grid.appendChild(card);});}
function showScreen(id){document.querySelectorAll(".screen-view").forEach(s=>s.classList.remove("active"));document.getElementById(id).classList.add("active");window.scrollTo({top:0,behavior:"smooth"});}
function navigateBack(){const active=document.querySelector(".screen-view.active");if(!active)return;switch(active.id){case"screenViewer":showScreen("screenChapters");break;case"screenChapters":showScreen("screenSubjects");break;case"screenSstSubBooks":showScreen("screenSubjects");break;case"screenSubjects":if(currentClass>=11)showScreen("screenStreams");else showScreen("screenClasses");break;case"screenStreams":showScreen("screenClasses");break;case"screenClasses":showScreen("screenCategories");break;case"screenCategories":showScreen("screenBoard");document.getElementById("btnNavBack").style.display="none";break;default:showScreen("screenCategories");document.getElementById("btnNavBack").style.display="none";}}
