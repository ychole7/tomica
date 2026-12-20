const cars=[
{id:"001",name:"닛산 스카이라인 GT-R (R34)",maker:"닛산",series:"일반",year:"1999년 6월",scale:"1/62",emoji:"🚙",owned:1,wish:false},
{id:"002",name:"모리타 소방차",maker:"모리타",series:"일반",year:"2000년 2월",scale:"1/ prism",emoji:"🚒",owned:1,wish:false},
{id:"003",name:"히타치 굴삭기",maker:"히타치",series:"일반",year:"2001년 4월",scale:"1/ ಪ್ರತ",emoji:"🚜",owned:0,wish:true},
{id:"004",name:"토요타 크라운 경찰차",maker:"토요타",series:"일반",year:"2002년 1월",scale:"1/ 도감",emoji:"🚓",owned:0,wish:false},
{id:"005",name:"런던버스",maker:"기타",series:"일반",year:"2003년 5월",scale:"1/76",emoji:"🚌",owned:0,wish:true},
{id:"006",name:"덤프트럭",maker:"이스즈",series:"일반",year:"2004년 8월",scale:"1/ 도감",emoji:"🚚",owned:1,wish:false},
{id:"101",name:"토요타 GR 수프라",maker:"토요타",series:"프리미엄",year:"2020년 7월",scale:"1/60",emoji:"🏎️",owned:0,wish:true},
{id:"102",name:"람보르기니 레부엘토",maker:"람보르기니",series:"프리미엄",year:"2024년 3월",scale:"1/ 도감",emoji:"🚗",owned:0,wish:false},
{id:"201",name:"도라에몽 버스",maker:"캐릭터",series:"드림",year:"2021년 9월",scale:"1/ 도감",emoji:"🚐",owned:0,wish:false},
{id:"301",name:"레트로 클래식 카",maker:"기타",series:"한정판",year:"발매 정보 확인 필요",scale:"미확인",emoji:"🚘",owned:0,wish:false}
];
// Keep collection choices on this device between visits.
try {
  const saved = JSON.parse(localStorage.getItem("tomica-collection-v1") || "{}");
  cars.forEach(c => {
    if (saved[c.id]) {
      c.owned = Number.isInteger(saved[c.id].owned) ? saved[c.id].owned : c.owned;
      c.wish = typeof saved[c.id].wish === "boolean" ? saved[c.id].wish : c.wish;
    }
  });
} catch (_) {}
function saveCollection() {
  const saved = Object.fromEntries(cars.map(c => [c.id, {owned:c.owned, wish:c.wish}]));
  try { localStorage.setItem("tomica-collection-v1", JSON.stringify(saved)); } catch (_) {}
}
let filter="전체", current="home", selected=null;
const $=s=>document.querySelector(s);
const ownedTotal=()=>cars.reduce((n,c)=>n+c.owned,0);
function updateStats(){const n=cars.filter(c=>c.owned>0).length,total=cars.length,p=Math.round(n/total*100);$("#ownedCount").textContent=n+"대";$("#totalCount").textContent="등록 차량 "+total+"대";$("#progressText").textContent=p+"%";$("#progressBar").style.width=p+"%";$("#catalogCount").textContent=total+"대";$("#garageCount").textContent=n+"대"}
function carCard(c){return `<article class="car-card"><div class="car-art" data-open="${c.id}"><span class="number">No.${c.id}</span>${c.emoji}</div><h3>${c.name}</h3><p>${c.maker} · ${c.series}</p><div class="card-actions"><button class="mini" data-own="${c.id}">${c.owned?"✓ 보유 "+c.owned:"＋ 보유 등록"}</button><button class="heart ${c.wish?"on":""}" data-wish="${c.id}" aria-label="위시리스트">♥</button></div></article>`}
function renderCatalog(){let q=$("#searchInput").value.trim().toLowerCase(),list=cars.filter(c=>(filter==="전체"||c.series===filter)&&[c.name,c.maker,c.id,c.series].some(v=>v.toLowerCase().includes(q)));const sort=$("#sortSelect").value;if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name,"ko"));if(sort==="owned")list.sort((a,b)=>b.owned-a.owned);$("#carGrid").innerHTML=list.map(carCard).join("")||'<p class="hint">검색 결과가 없어요.</p>';$("#resultLabel").textContent=`검색 결과 ${list.length}대`}
function renderGarage(){let list=cars.filter(c=>c.owned>0);$("#garageCars").innerHTML=list.map(c=>`<span title="${c.name}">${c.emoji}</span>`).join("")||'<p style="color:white">아직 차고가 비어 있어요!</p>';$("#garageList").innerHTML=list.map(c=>`<div class="list-item"><span class="emoji">${c.emoji}</span><div><b>No.${c.id} ${c.name}</b><small>보유 수량 ${c.owned}대</small></div></div>`).join("")}
function renderSeries(){let names=["일반","프리미엄","드림","한정판"];$("#seriesList").innerHTML=names.map((s,i)=>{let list=cars.filter(c=>c.series===s),got=list.filter(c=>c.owned>0).length;return `<div class="series-item" data-series="${s}"><div><b>${["🚗","✨","🎈","⭐"][i]} ${s} 토미카</b><small>${got} / ${list.length}대 보유 · 샘플 데이터 기준</small></div><span class="series-icon">›</span></div>`}).join("")}
function renderWishlist(){$("#wishList").innerHTML=cars.filter(c=>c.wish).map(c=>`<div class="list-item"><span class="emoji">${c.emoji}</span><div style="flex:1"><b>No.${c.id} ${c.name}</b><small>${c.series} · ${c.maker}</small></div><button class="mini" data-own="${c.id}">보유 등록</button></div>`).join("")||'<p class="hint">위시리스트가 비어 있어요.</p>'}
function openDetail(id){selected=cars.find(c=>c.id===id);if(!selected)return;let c=selected;$("#detailContent").innerHTML=`<div class="detail-hero">${c.emoji}</div><span class="count-pill">No.${c.id} · ${c.series} 토미카</span><h1 class="detail-title">${c.name}</h1><p class="hint">${c.maker}</p><div class="specs"><div><b>시리즈</b><span>${c.series}</span></div><div><b>제조사</b><span>${c.maker}</span></div><div><b>발매 정보</b><span>${c.year}</span></div><div><b>스케일</b><span>${c.scale}</span></div><div><b>보유 수량</b><span>${c.owned}대</span></div></div><div class="detail-buttons"><button class="primary" data-own="${c.id}">${c.owned?"보유 수량 +1":"내 차고에 추가"}</button><button class="secondary" data-wish="${c.id}">${c.wish?"위시 해제":"♡ 위시리스트"}</button></div><p class="hint">※ 현재 표시된 차량 정보는 UI 테스트용 샘플입니다. 공식 발매 정보와 사양은 검증 후 반영합니다.</p>`;showPage("detail")}
function showPage(id){current=id;document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.go===id));if(id==="catalog")renderCatalog();if(id==="garage")renderGarage();if(id==="series")renderSeries();if(id==="wishlist")renderWishlist();window.scrollTo(0,0)}
document.addEventListener("click",e=>{let go=e.target.closest("[data-go]");if(go){showPage(go.dataset.go);return}let own=e.target.closest("[data-own]");if(own){let c=cars.find(x=>x.id===own.dataset.own);c.owned++;saveCollection();updateStats();renderCatalog();renderGarage();renderWishlist();if(current==="detail")openDetail(c.id);return}let wish=e.target.closest("[data-wish]");if(wish){let c=cars.find(x=>x.id===wish.dataset.wish);c.wish=!c.wish;saveCollection();renderCatalog();renderWishlist();if(current==="detail")openDetail(c.id);return}let open=e.target.closest("[data-open]");if(open){openDetail(open.dataset.open);return}let ser=e.target.closest("[data-series]");if(ser){filter=ser.dataset.series;document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("selected",x.dataset.filter===filter));showPage("catalog")}});
$("#searchInput").addEventListener("input",renderCatalog);$("#sortSelect").addEventListener("change",renderCatalog);$("#filterChips").addEventListener("click",e=>{let b=e.target.closest("[data-filter]");if(!b)return;filter=b.dataset.filter;document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("selected",x===b));renderCatalog()});
updateStats();renderCatalog();if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));