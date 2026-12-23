const $=s=>document.querySelector(s), modal=$('dialog'), city=$('#city'), genre=$('#genre'), query=$('#query')
const paths={
 ticket:'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4z M15 5v2m0 4v2m0 4v2',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 filter:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 down:'M6 9l6 6 6-6',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',close:'M6 6l12 12M6 18L18 6',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',save:'M5 4q0-1 1-1h12q1 0 1 1v17l-7-5-7 5z'
}
function icon(name,fill=false){
 return `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="${fill?'currentColor':'none'}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`
}
$('#brand').innerHTML=icon('ticket')+'Flickseat'
for(const [label,symbol] of [['search','search'],['location','pin'],['filter','filter']]){
 const el=$('.'+label)
 el.insertAdjacentHTML('afterbegin',icon(symbol))
 if(label!='search')el.insertAdjacentHTML('beforeend',icon('down'))
}
// Fictional program and local demo data
const films=[
 ['Orbit','Sci-Fi','2h 28m','PG-13','8.9','Stranded beyond the edge of our solar system, a lone astronaut follows a mysterious signal home.'],
 ['Night Shift','Thriller','1h 56m','R','8.4','A detective has until sunrise to find the one witness who could bring down a city.'],
 ['June & July','Romance','1h 48m','PG','8.1','Two strangers share a summer on the coast and a secret that could change their plans.'],
 ['The Hollow','Horror','1h 44m','R','7.8','Every autumn, a house appears in the woods. This year, someone is waiting inside.'],
 ['Sprout','Animation','1h 32m','G','8.6','A tiny forest guardian sets out to bring the rain back to a thirsty jungle.']
]
films.forEach(f=>genre.add(new Option(f[1])))
let view=0, featured=0, saved=[], tickets=[]
try{
 saved=JSON.parse(localStorage.flickSaved||'[]')
 tickets=JSON.parse(localStorage.flickTickets||'[]')
}catch{}
function persist(){
 try{localStorage.flickSaved=JSON.stringify(saved);localStorage.flickTickets=JSON.stringify(tickets)}catch{}
}
function go(v){
 view=v;query.value='';genre.selectedIndex=0;render()
}
query.oninput=()=>{if(view===2)view=0;render()}
genre.onchange=render
function bookmark(i,cls){
 const marked=saved.includes(i)
 return `<button class="${cls}" aria-label="${marked?'Remove from':'Add to'} watchlist, ${films[i][0]}" aria-pressed="${marked}" onclick="toggle(${i})">${icon('save',marked)}</button>`
}
function toggle(i){
 saved=saved.includes(i)?saved.filter(x=>x!==i):[...saved,i]
 persist();render()
}
function slide(i){
 featured=(i+films.length)%films.length
 const [name,type,length,rating,score,story]=films[featured]
 $('.hero').innerHTML=`<div class="art ${featured?'':'first'}" style="--photo:var(--p${featured})"></div>
 <div><div class="kicker">FEATURED MOVIE</div>
 <h1 class="${featured?'':'orbit'}">${featured?name:'ORBIT'}</h1>
 <div class="row meta"><b>${icon('star',true)}${score}</b> • ${type} • ${length} <span>${rating}</span></div>
 <p>${story}</p><div class="row"><button class="primary" onclick="book(${featured})">${icon('ticket')}Book tickets</button>${bookmark(featured,'glass')}</div></div>
 <div class="row dots">${films.map(([title],j)=>`<button class="${featured===j?'active':''}" aria-label="Show ${title}" onclick="slide(${j})"></button>`).join('')}</div>
 <div class="row arrows">${['left','right'].map((s,k)=>`<button class="round" aria-label="${k?'Next':'Previous'} movie" onclick="slide(featured${k?'+':'-'}1)">${icon(s)}</button>`).join('')}</div>`
}
function render(){
 const term=query.value.trim().toLowerCase()
 document.querySelectorAll('nav button').forEach((el,i)=>el.classList.toggle('active',i===view))
 $('.hero').hidden=!!(view||term||genre.selectedIndex)
 $('.filter').hidden=view===2
 $('#heading').textContent=[term?'Search results':'Now showing','Watchlist','My tickets'][view]
 slide(featured)
 let html=''
 if(view===2) html=tickets.map(ticketHTML).join('')
 else films.forEach(([name,type,length],i)=>{
  if((view&&!saved.includes(i))||!name.toLowerCase().includes(term)||(genre.selectedIndex&&type!==genre.value))return
  html+=`<article><button class="movie" onclick="book(${i})"><span class="poster" style="--photo:var(--p${i})"></span>${name}<small>${type} · ${length}</small></button>${bookmark(i,'save')}</article>`
 })
 $('#results').className=html&&view!==2?'grid':''
 $('#results').innerHTML=html||`<div class="empty">${view===2?'No tickets yet.':view&&!saved.length?'Bookmark a movie to save it here.':'No movies match your filters.'}<button onclick="go(0)">Browse all movies</button></div>`
}
const times=['1:00 PM','4:00 PM','7:00 PM','10:00 PM']
let film,days,day,time,seats
function book(i){
 film=i
 days=Array.from({length:5},(_,j)=>{
  const date=new Date()
  date.setDate(date.getDate()+j)
  return date.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})
 })
 choose(0,2);modal.showModal()
}
function topBar(title){
 return `<div class="row between"><h2 id="title">${title}</h2><button class="close" aria-label="Close" onclick="modal.close()">${icon('close')}</button></div>`
}
function options(values,dates){
 return '<div class="options row">'+values.map((v,j)=>`<button class="${j===(dates?day:time)?'active':''}" onclick="choose(${dates?j:day},${dates?time:j})">${dates?(j?v.split(',')[0]:'Today')+'<br>'+v.split(',')[1]:v}</button>`).join('')+'</div>'
}
function showKey(){return [film,city.value,days[day],times[time]].join('|')}
function choose(d,t){
 day=d;time=t;seats=[]
 const taken=tickets.filter(x=>x.key===showKey()).flatMap(x=>x.seats)
 let grid=''
 for(let n=0;n<40;n++){
  const id='ABCDE'[Math.floor(n/8)]+(n%8+1)
  const busy=taken.includes(id)||(n*7+film+day*3+time)%13<3
  grid+=`<button class="seat" aria-pressed="false" ${busy?'disabled':''} onclick="pick(this)">${id}</button>`
 }
 modal.innerHTML=topBar(films[film][0])+`
 <div class="muted">Flickseat ${city.value} · Screen ${film+1} · $12 per seat</div>
 <h3>Choose a date</h3>${options(days,true)}
 <h3>Showtime</h3>${options(times,false)}
 <div class="screen">SCREEN</div><div class="seats">${grid}</div>
 <div class="row key"><i></i>Available<i></i>Selected<i></i>Taken</div>
 <div class="summary row between" aria-live="polite"><span id="selection">Select your seats</span><b id="total">$0</b></div>
 <button class="primary" id="confirm" disabled onclick="reserve()">Confirm demo booking</button>
 <small style="text-align:center">Simulation only. No payment or real reservation.</small>`
}
function pick(el){
 const id=el.textContent
 seats=seats.includes(id)?seats.filter(x=>x!==id):[...seats,id]
 el.setAttribute('aria-pressed',seats.includes(id))
 $('#selection').textContent=seats.join(', ')||'Select your seats'
 $('#total').textContent='$'+12*seats.length
 $('#confirm').disabled=!seats.length
}
function safe(value){return String(value).replaceAll("&","&amp;").replaceAll("<","&lt;")}
function ticketHTML(ticket){
 const [i,place,date,hour]=ticket.key.split('|').map(safe)
 return `<div class="ticket"><b>${films[i][0]}</b><br>Flickseat ${place} · Screen ${Number(i)+1}<br>${date} · ${hour}<br>Seats ${safe(ticket.seats.join(', '))} · $${ticket.seats.length*12}<small>Demo ticket · Not valid for admission</small></div>`
}
function reserve(){
 if(!seats.length)return
 tickets.unshift({key:showKey(),seats})
 persist()
 modal.innerHTML=topBar('Demo booking confirmed')+ticketHTML(tickets[0])+'<button class="primary" onclick="modal.close();go(2)">View my tickets</button>'
}
render()
