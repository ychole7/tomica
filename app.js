const $=s=>document.querySelector(s);let cars=[],ocrWorker=null;
async function initTomica(){
try{const r=await fetch("./data/cars.json");if(!r.ok)throw Error();cars=(await r.json()).map(c=>({...c,owned:0,wish:false}));}
catch(e){document.querySelector("main").innerHTML='<p class="notice">도감 데이터를 불러오지 못했어요. data/cars.json을 확인해 주세요.</p>';return;}
const KEY="tomica-collection-v2";
try{const saved=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem("tomica-collection-v1")||"{}");cars.forEach(c=>{const v=saved[c.id]||saved[c.number];if(v){c.owned=Number.isInteger(v.owned)&&v.owned>=0?v.owned:0;c.wish=typeof v.wish==="boolean"?v.wish:false;}});}catch(e){}
let filter="전체",current="home";
function save(){const obj=Object.fromEntries(cars.map(c=>[c.id,{owned:c.owned,wish:c.wish}]));try{localStorage.setItem(KEY,JSON.stringify(obj));localStorage.setItem("tomica-custom-cars-v1",JSON.stringify(cars.filter(c=>c.custom)));}catch(e){alert("저장 공간이 부족합니다. 백업 후 다시 시도해 주세요.");}}
function stats(){const n=cars.filter(c=>c.owned>0).length,p=cars.length?Math.round(n/cars.length*100):0;$("#ownedCount").textContent=n+"대";$("#totalCount").textContent="등록 차량 "+cars.length+"대";$("#progressText").textContent=p+"%";$("#progressBar").style.width=p+"%";$("#catalogCount").textContent=cars.length+"대";$("#garageCount").textContent=n+"대";}
function card(c){return `<article class="car-card"><div class="car-art" data-open="${c.id}"><span class="number">No.${c.number}</span>${c.emoji}</div><h3>${c.name}</h3><p>${c.maker} · ${c.series}</p><div class="card-actions"><button class="mini" data-own="${c.id}">${c.owned?"✓ 보유 "+c.owned:"＋ 보유 등록"}</button><button class="heart ${c.wish?"on":""}" data-wish="${c.id}">♥</button></div></article>`;}
function catalog(){const q=$("#searchInput").value.trim().toLowerCase();let a=cars.filter(c=>(filter==="전체"||c.series===filter)&&[c.name,c.maker,c.number,c.series].some(v=>(v||"").toLowerCase().includes(q)));const sort=$("#sortSelect").value;if(sort==="name")a.sort((x,y)=>x.name.localeCompare(y.name,"ko"));if(sort==="owned")a.sort((x,y)=>y.owned-x.owned);if(sort==="number")a.sort((x,y)=>x.number.localeCompare(y.number));$("#carGrid").innerHTML=a.map(card).join("")||'<p class="hint">검색 결과가 없어요.</p>';$("#resultLabel").textContent="검색 결과 "+a.length+"대";}
function garage(){const a=cars.filter(c=>c.owned>0);$("#garageCars").innerHTML=a.map(c=>`<span title="${c.name}">${c.emoji}</span>`).join("")||'<p style="color:white">아직 차고가 비어 있어요!</p>';$("#garageList").innerHTML=a.map(c=>`<div class="list-item"><span class="emoji">${c.emoji}</span><div style="flex:1"><b>${c.number?"No."+c.number+" ":""}${c.name}</b><small>${c.custom?"직접 등록 · ":""}보유 수량 ${c.owned}대</small></div><button class="mini" data-own="${c.id}">＋ 1대</button></div>`).join("");}
function series(){const names=["일반","프리미엄","드림","한정판"];$("#seriesList").innerHTML=names.map((s,i)=>{const a=cars.filter(c=>c.series===s),n=a.filter(c=>c.owned>0).length;return `<div class="series-item" data-series="${s}"><div><b>${["🚗","✨","🎈","⭐"][i]} ${s} 토미카</b><small>${n} / ${a.length}대 보유 · 등록 데이터 기준</small></div><span class="series-icon">›</span></div>`;}).join("");}
function wishlist(){$("#wishList").innerHTML=cars.filter(c=>c.wish).map(c=>`<div class="list-item"><span class="emoji">${c.emoji}</span><div style="flex:1"><b>${c.number?"No."+c.number+" ":""}${c.name}</b><small>${c.custom?"직접 등록 · ":""}${c.series} · ${c.maker}</small></div><button class="mini" data-own="${c.id}">보유 등록</button></div>`).join("")||'<p class="hint">위시리스트가 비어 있어요.</p>';}
function detail(id){const c=cars.find(x=>x.id===id);if(!c)return;$("#detailContent").innerHTML=`<div class="detail-hero">${c.emoji}</div><span class="count-pill">No.${c.number} · ${c.series} 토미카</span><h1 class="detail-title">${c.name}</h1><p class="hint">${c.maker}</p><div class="specs"><div><b>시리즈</b><span>${c.series}</span></div><div><b>제조사</b><span>${c.maker}</span></div><div><b>발매일</b><span>${c.releaseDate||"확인 필요"}</span></div><div><b>스케일</b><span>${c.scale||"확인 필요"}</span></div><div><b>보유 수량</b><span>${c.owned}대</span></div></div><div class="detail-buttons"><button class="primary" data-own="${c.id}">${c.owned?"보유 수량 +1":"내 차고에 추가"}</button><button class="secondary" data-wish="${c.id}">${c.wish?"위시 해제":"♡ 위시리스트"}</button></div><p class="hint">※ 테스트용 샘플 데이터입니다. 공식 정보는 검증 후 반영합니다.</p>`;show("detail");}
window.openTomicaSettings=()=>show("settings");
function show(id){current=id;document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.go===id));if(id==="catalog")catalog();if(id==="garage")garage();if(id==="series")series();if(id==="wishlist")wishlist();if(id==="settings"){}window.scrollTo(0,0);}
function backup(){const data={format:"tomica-collection-backup",version:2,exportedAt:new Date().toISOString(),items:Object.fromEntries(cars.map(c=>[c.id,{owned:c.owned,wish:c.wish}])),customCars:cars.filter(c=>c.custom)};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="tomica-collection-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function restore(file){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result),items=d.items||d; if(Array.isArray(d.customCars)){const known=new Set(cars.map(c=>c.id));d.customCars.forEach(c=>{if(c&&c.id&&c.custom&&!known.has(c.id)){cars.push({...c,owned:0,wish:false});known.add(c.id);}});}if(!items||typeof items!=="object"||Array.isArray(items)||Object.keys(items).length===0)throw Error();let n=0;cars.forEach(c=>{const v=items[c.id]||items[c.number];if(v&&typeof v==="object"){if(Number.isInteger(v.owned)&&v.owned>=0)c.owned=v.owned;if(typeof v.wish==="boolean")c.wish=v.wish;n++;}});if(n===0)throw Error();save();stats();garage();wishlist();catalog();alert(n+"개 차량의 수집 정보를 복원했어요.");}catch(e){alert("올바른 토미카 백업 파일이 아닙니다.");}};r.readAsText(file);}
const settingsButton=document.querySelector(".topbar [data-go=\"settings\"]");if(settingsButton){settingsButton.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();show("settings");});}
document.addEventListener("click",e=>{const go=e.target.closest("[data-go]");if(go){show(go.dataset.go);return;}const own=e.target.closest("[data-own]");if(own){const c=cars.find(x=>x.id===own.dataset.own);if(c){c.owned++;if(current==="wishlist")c.wish=false;save();stats();catalog();garage();wishlist();if(current==="detail")detail(c.id);}return;}const w=e.target.closest("[data-wish]");if(w){const c=cars.find(x=>x.id===w.dataset.wish);if(c){c.wish=!c.wish;save();catalog();wishlist();if(current==="detail")detail(c.id);}return;}const o=e.target.closest("[data-open]");if(o){detail(o.dataset.open);return;}const s=e.target.closest("[data-series]");if(s){filter=s.dataset.series;document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("selected",x.dataset.filter===filter));show("catalog");return;}const showCustom=e.target.closest("#showCustomForm");if(showCustom){$("#customCarForm").hidden=false;$("#customCarName").focus();return;}const cancelCustom=e.target.closest("#cancelCustomCar");if(cancelCustom){$("#customCarForm").hidden=true;return;}const saveCustom=e.target.closest("#saveCustomCar");if(saveCustom){const name=$("#customCarName").value.trim(),number=$("#customCarNumber").value.trim(),maker=$("#customCarMaker").value.trim();if(!name){alert("차량 이름을 입력해 주세요.");return;}const id="custom-"+Date.now();cars.push({id,number,name,maker:maker||"미상",series:"미분류",releaseDate:null,scale:null,emoji:"🚗",custom:true,owned:1,wish:false});save();stats();garage();catalog();$("#garageSearch").value="";$("#garageSearchResults").innerHTML="";$("#customCarPrompt").hidden=true;$("#customCarForm").hidden=true;$("#customCarName").value="";$("#customCarNumber").value="";$("#customCarMaker").value="";alert(name+"을(를) 내 차고에 추가했어요.");return;}const scan=e.target.closest("#scanCar");if(scan){$("#bottomPhoto").click();return;}const ocr=e.target.closest("#readBottom");if(ocr){readBottomPhoto();return;}const custom=e.target.closest("[data-add-custom]");if(custom){const id=custom.dataset.addCustom,c=cars.find(x=>x.id===id);if(c){c.owned++;save();stats();garage();catalog();alert(c.name+"을(를) 내 차고에 등록했어요.");}return;}});
$("#searchInput").addEventListener("input",catalog);const gs=$("#garageSearch");if(gs)gs.addEventListener("input",()=>{const q=gs.value.trim().toLowerCase();const matches=q?cars.filter(c=>[c.name,c.number,c.maker].some(v=>(v||"").toLowerCase().includes(q))).slice(0,8):[];$("#garageSearchResults").innerHTML=q?(matches.length?matches.map(c=>`<div class="list-item"><span class="emoji">${c.emoji}</span><div style="flex:1"><b>${c.number?"No."+c.number+" ":""}${c.name}</b><small>${c.series}</small></div><button class="mini" data-add-custom="${c.id}">등록 +1</button></div>`).join(""):'<p class="hint">검색 결과가 없어요.</p>'):"";$("#customCarPrompt").hidden=!q||matches.length>0;$("#customCarForm").hidden=true;});$("#sortSelect").addEventListener("change",catalog);$("#filterChips").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;filter=b.dataset.filter;document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("selected",x===b));catalog();});
const exp=$("#exportBackup"),imp=$("#importBackup");if(exp)exp.addEventListener("click",backup);if(imp)imp.addEventListener("change",e=>{if(e.target.files[0])restore(e.target.files[0]);e.target.value="";});
try{const custom=JSON.parse(localStorage.getItem("tomica-custom-cars-v1")||"[]");if(Array.isArray(custom))cars.push(...custom.map(c=>({...c,custom:true,owned:0,wish:false})));const saved=JSON.parse(localStorage.getItem(KEY)||"{}");cars.forEach(c=>{const v=saved[c.id]||saved[c.number];if(v){c.owned=Number.isInteger(v.owned)&&v.owned>=0?v.owned:c.owned;c.wish=typeof v.wish==="boolean"?v.wish:c.wish;}});}catch(e){}
stats();catalog();garage();series();wishlist();if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
function addFromFields(){
 const num=$("#manualNumber").value.trim(),name=$("#manualName").value.trim();
 if(!num){alert("차량 하단의 No. 또는 번호를 입력해 주세요.");return;}
 const found=cars.find(c=>String(c.number).toLowerCase()===num.toLowerCase()||c.id===("tomica-"+num));
 if(found){found.owned++;save();stats();garage();catalog();alert(found.name+" 차량을 차고에 등록했어요.");return;}
 if(!name){alert("도감에서 찾지 못했어요. 차량 이름도 입력해 주세요.");return;}
 const id="custom-"+Date.now();cars.push({id,number:num,name,maker:"확인 필요",series:"미분류",releaseDate:null,scale:null,emoji:"🚗",custom:true,owned:1,wish:false});
 save();stats();garage();catalog();$("#manualNumber").value="";$("#manualName").value="";alert("새 차량을 내 차고에 등록했어요.");
}
async function readBottomPhoto(){
 const file=$("#bottomPhoto").files[0];if(!file){$("#scanStatus").textContent="먼저 토미카 바닥 사진을 선택해 주세요.";return;}
 const status=$("#scanStatus");status.textContent="사진을 선명하게 보정하고 글자를 읽는 중이에요…";
 try{
  if(!window.Tesseract){
   await new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";script.onload=resolve;script.onerror=()=>reject(Error("문자 인식 모듈을 불러오지 못했어요. 인터넷 연결이나 콘텐츠 차단 설정을 확인해 주세요."));document.head.appendChild(script);});
  }
  if(!window.Tesseract)throw Error("문자 인식 모듈이 준비되지 않았어요.");
  if(!ocrWorker){
   status.textContent="문자 인식 엔진을 처음 준비하고 있어요. 잠시만 기다려 주세요…";
   ocrWorker=await Tesseract.createWorker("eng",1,{logger:m=>{
    if(m.status==="loading tesseract core")status.textContent="문자 인식 엔진 불러오는 중…";
    else if(m.status==="initializing tesseract")status.textContent="문자 인식 엔진 초기화 중…";
    else if(m.status==="loading language traineddata")status.textContent="영문 인식 데이터 다운로드 중…";
    else if(m.status==="initializing api")status.textContent="문자 인식 준비 완료…";
    else if(m.status==="recognizing text")status.textContent="사진 속 글자를 분석 중… "+Math.round((m.progress||0)*100)+"%";
   }});
  }
  const bitmap=await createImageBitmap(file);
  const scale=Math.min(3,Math.max(2,1800/Math.max(bitmap.width,bitmap.height)));
  const canvas=document.createElement("canvas");canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
  const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
  for(let i=0;i<pixels.data.length;i+=4){const v=(pixels.data[i]*0.299+pixels.data[i+1]*0.587+pixels.data[i+2]*0.114);const n=Math.max(0,Math.min(255,(v-128)*1.65+145));pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=n;}
  ctx.putImageData(pixels,0,0);
  status.textContent="사진 보정 완료. 글자를 분석하고 있어요…";
  await ocrWorker.setParameters({tessedit_pageseg_mode:"6",preserve_interword_spaces:"1"});
  const first=await ocrWorker.recognize(canvas,{logger:m=>{if(m.status==="recognizing text")status.textContent="사진 속 글자를 분석 중… "+Math.round((m.progress||0)*100)+"%";}});
  const text=(first.data.text||"").trim();
  $("#ocrText").value=text||"(읽힌 글자가 없습니다)";
  const patterns=[/(?:TOMICA\s*)?NO\.?\s*[:#-]?\s*0*(\d{1,4})/i,/\b(\d{3})\b/];
  let no=null;for(const pattern of patterns){no=text.match(pattern);if(no)break;}
  const scaleMatch=text.match(/1\s*[:/]\s*(\d{2,3})/);
  if(no)$("#manualNumber").value=no[1];
  let message=no?"번호 "+no[1]+"로 읽었어요.":"번호를 자동으로 찾지 못했어요.";
  if(scaleMatch)message+=" 스케일 1/"+scaleMatch[1]+"도 읽혔어요.";
  if(no){const found=cars.find(c=>String(c.number).replace(/^0+/,"")===String(no[1]).replace(/^0+/,""));if(found){$("#manualName").value=found.name;message+=" 도감에서 "+found.name+"을 찾았어요.";}else message+=" 도감에 없는 번호일 수 있어요.";}
  status.textContent=message+" 인식 결과를 확인한 뒤 등록해 주세요.";
 }catch(err){ocrWorker=null;status.textContent="사진 인식에 실패했어요: "+((err&&err.message)||"문자 인식 모듈 오류")+". 잠시 후 다시 시도하거나 번호를 직접 입력해 주세요."; }
}
}
initTomica();