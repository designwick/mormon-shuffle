const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
// Only the reviewed subset of the Restoration Deck is public.
const deck={1:'Joseph Smith',18:'Emma Smith',21:'Eliza R. Snow',31:'Butch Cassidy',42:'Urim & Thummim',45:'Egyptian Papyri',46:'Tar & Feathers',52:'Faith Crisis',54:'Angry Mob'}
const groups=[[18,21,31],[46,42,45],[54,52]]
const fanIds=[18,54,1,21,31,42,45,46,52]
const cardSource=i=>'assets/restoration-'+i+'.png'
const dialog=$('#viewer')
let category=0,offset=0,selected=0,series=fanIds,hand=[45,54,1]
function card(i,list){
 const b=document.createElement('button')
 b.className='card'; b.setAttribute('aria-label','Inspect '+deck[i])
 const frame=document.createElement('span'), img=new Image()
 frame.className='print-frame'
 img.src=cardSource(i)
 img.alt=deck[i]
 frame.append(img)
 b.append(frame)
 b.onclick=()=>{stopCards();series=list;selected=list.indexOf(i);show();dialog.showModal()}
 return b
}
function show(){let i=series[selected];$('dialog img').src=cardSource(i);$('dialog img').alt=deck[i]+' prototype card';$('dialog span').textContent=deck[i]}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function deal(announce=false){ $('#fan').replaceChildren(...hand.map(i=>card(i,hand)));if(announce)$('#announcement').textContent=hand.map(i=>deck[i]).join(', ') }
deal()
function shuffle(manual=false){
 // Fan order is left, right, center. Keep one of each type.
 hand=[groups[1],groups[2],[1,...groups[0]]].map((slot,index)=>{
  const choices=slot.filter(id=>id!==hand[index])
  return choices[Math.floor(Math.random()*choices.length)]
 })
 deal(manual)
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)all('#fan button').forEach((b,i)=>b.animate([{transform:'translate(0, 8%) rotate(6deg)',opacity:.55},{}],{duration:420+i*60,easing:'ease-out'}))
}
const filtered=()=>groups[category]
function render(){
 let list=filtered(),n=Math.min(list.length,innerWidth<640?2:innerWidth<980?3:5)
 $('#cards').style.setProperty('--columns',n)
 $('#cards').replaceChildren(...Array.from({length:n},(_,j)=>card(list[(offset+j)%list.length],list)))
 $('#categoryText').textContent=[
  'Some of these people might be your ancestors. A few were married to multiple of your ancestors.',
  'Remember the lesson where a kid dressed up in the armor of God? Think of these as the cardboard helmet and tinfoil breastplate for your Followers.',
  'One minute you have nine Followers. The next, an Angry Mob shows up. This is how a perfectly good congregation falls apart in one turn.'
 ][category]
 $('#count').textContent=list.length+' prototype cards · Select a card to enlarge'
 all('.carousel .circle').forEach(b=>b.style.visibility=n===list.length?'hidden':'')
}
function move(d){stopCards();if(dialog.open){selected=(selected+d+series.length)%series.length;show()}else{offset=(offset+d+filtered().length)%filtered().length;render()}}
all('.prev').forEach(b=>b.onclick=()=>move(-1));all('.next').forEach(b=>b.onclick=()=>move(1))
dialog.onkeydown=e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}
all('.filters button').forEach((b,i)=>b.onclick=()=>{stopCards();category=i;offset=0;all('.filters button').forEach(el=>el.setAttribute('aria-pressed',el===b));render()})
const art=[['lucifer','Lucifer - Work in Progress'],['conference','General Conference · Study'],['stone','Seer Stone - Work in Progress']]
let slide=0
let artRequest=0
async function illustrate(d){
 const request=++artRequest
 slide=(slide+d+art.length)%art.length
 const [file,label]=art[slide], next=new Image()
 next.src='assets/'+file+'.webp'
 next.alt=label+' by Igzell'
 try{await next.decode()}catch{return}
 if(request!==artRequest)return
 const frame=$('.art-window'), current=$('#painting')
 frame.querySelector('.outgoing')?.remove()
 current.removeAttribute('id')
 current.className='outgoing'
 current.setAttribute('aria-hidden','true')
 next.id='painting'
 frame.prepend(next)
 $('#credit').textContent=label
 if(motion.matches){current.remove();return}
 const animation=current.animate(
  [{transform:'translateX(0)'},{transform:'translateX(-100%)'}],
  {duration:850,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'}
 )
 animation.onfinish=()=>current.remove()
}
// Each section gets a full interval when it comes into view. Manual browsing stops it.
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function autoCycle(target,control,delay,advance){
 const section=$(target), button=$(control)
 let visible=false, stopped=motion.matches, timer
 function sync(){
  clearInterval(timer)
  button.setAttribute('aria-label',(stopped?'Resume ':'Pause ')+button.dataset.action)
  button.classList.toggle('paused',stopped)
  if(visible && !stopped && !document.hidden && !dialog.open)
   timer=setInterval(advance,delay)
 }
 function stop(){stopped=true;sync()}
 button.onclick=()=>{stopped=!stopped;sync()}
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(section)
 document.addEventListener('visibilitychange',sync)
 dialog.addEventListener('close',sync)
 motion.addEventListener('change',()=>{if(motion.matches)stop()})
 sync()
 return stop
}
const stopCards=autoCycle('#fan','#autoCards',5000,()=>shuffle())
const stopArt=autoCycle('.art-window','#autoArt',5000,()=>illustrate(1))
$('#fan').addEventListener('focusin',stopCards)
$('#fan').addEventListener('pointerdown',stopCards)
$('#shuffleBtn').onclick=()=>{stopCards();shuffle(true)}
$('#artPrev').onclick=()=>{stopArt();illustrate(-1)}
$('#artNext').onclick=()=>{stopArt();illustrate(1)}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false)}
function updateClock(){
 const now=new Date(), d=Math.round((Date.UTC(2027,3,6)-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/86400000)
 $('#clock').textContent=d>0?d+' day'+(d===1?'':'s')+' until launch':d===0?'Launch day':'April 6, 2027'
}
updateClock();setInterval(updateClock,60000)
// Keep local review copies offline and leave the hosted link available if Kit is blocked.
if (location.protocol === 'https:' || location.hostname === 'localhost') {
 const slot = $('#kit-form')
 const observer = new MutationObserver(() => {
  if (!slot.querySelector('form input[type=email]')) return
  $('#signup-link').hidden = true
  observer.disconnect()
 })
 observer.observe(slot, {childList:true, subtree:true})
 const embed = document.createElement('script')
 embed.async = true
 embed.dataset.uid = 'ff62c13e31'
 embed.src = 'https://mormon-shuffle.kit.com/ff62c13e31/index.js'
 slot.append(embed)
} else if (location.protocol === 'file:') {
 $('#signup-link').replaceWith('Preview only · Signup is available on the live website.')
}
let seed=43
function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
let rays=''
for(let i=0;i<90;i++){
 let r=237+random()*79+(i%5===0?31:0)
 rays+='<path transform="rotate('+i*4+')" d="M-1 150L0 '+r+' 1 150Z" fill="#edc27d" opacity="'+(.22+random()*.46)+'"/>'
}
for(let r of [244,249,284])rays+='<circle r="'+r+'" fill="none" stroke="#ebc682" opacity=".4" stroke-width=".8" '+(r===284?'stroke-dasharray="2 6"':'')+'/>'
$('#halo svg').innerHTML=rays
// Slightly stagger the softer rays so they don't all align at once.
$('#counterHalo svg').innerHTML=Array.from({length:43},(_,i)=>{
 const angle=(i+.5)*360/43 + (random()-.5)*1.6
 const length=254+random()*75
 return '<path transform="rotate('+angle+')" d="M-1.6 150L0 '+length+' 1.6 150Z" fill="#ffda92" opacity="'+(.18+random()*.22)+'"/>'
}).join('')
// The fixed anchor, diagonal angle and animated scale each have their own coordinate space.
const points=[[-177,-270,15],[194,-270,12],[327,53,13],[-321,82,10],[281,231,14],[-82,-260,8],[-287,219,11],[306,148,7]]
const spark='M0 -1 C.09 -.21 .18 -.09 1 0 C.18 .09 .09 .21 0 1 C-.09 .21 -.18 .09 -1 0 C-.18 -.09 -.09 -.21 0 -1Z'
function flicker(duration,delay){
 return '<path d="'+spark+'" style="animation-duration:'+duration+'s;animation-delay:-'+delay+'s"/>'
}
$('#sparkles').innerHTML=points.map(([x,y,r],i)=>{
 const main=flicker(1.6+i*.15,.7+i*.63)
 const extra='<g transform="rotate(45) scale(.74)">'+flicker(1.13+i*.11,1+i*.25)+'</g>'
 return '<g transform="translate('+x+' '+y+') scale('+r+')" fill="#f5d99a">'+extra+main+'</g>'
}).join('')
const pine=new Image()
pine.onload=landscape
pine.src='assets/pine.png'
function landscape(){
 const w=$('#land').offsetWidth,h=$('#land').offsetHeight
 function layer(id){
  const c=$(id);c.width=w*2;c.height=h*2
  const ctx=c.getContext('2d');ctx.scale(2,2);return ctx
 }
 const sky=layer('#sky'),ctx=layer('#land')
 seed=194
 for(let i=0;i<w*h/2400;i++){
  const x=w*random(),y=h*random()
  sky.fillStyle='rgba(250,222,167,'+(random()*.55+.08)+')'
  sky.beginPath();sky.arc(x,y,random()*1.2,0,7);sky.fill()
 }
 const scale=Math.min(1,w/960+.35)
 const edge=t=>Math.pow(Math.abs(t-.49)*2,2)
 for(let j=0;j<2;j++){
  let drift=0
  const ridge=[]
  ctx.fillStyle=['#385660','#0b212a'][j]
  ctx.beginPath();ctx.moveTo(0,h)
  for(let x=0;x<=w;x++){
   const t=x/w
   drift=drift*.968+(random()-.5)*1.8
   const y=h-scale*((j?17:58)+edge(t)*(j?49:90)+Math.sin(t*18+j*3)*10+Math.sin(t*45+j)*5+drift)
   ctx.lineTo(x,y);ridge.push(y)
  }
  ctx.lineTo(w,h);ctx.fill()
  if(pine.naturalWidth){
   const tint=document.createElement('canvas');tint.width=220;tint.height=330
   const brush=tint.getContext('2d');brush.drawImage(pine,0,0,220,330)
   brush.globalCompositeOperation='source-in';brush.fillStyle=ctx.fillStyle;brush.fillRect(0,0,220,330)
   for(let x=0;x<w;x+=3+Math.floor(random()*7)){
    const size=scale*(j?1:.48)*(14+random()**2*95)*(.2+edge(x/w))
    ctx.drawImage(tint,x-size/3,ridge[x]-.83*size,size*2/3,size)
   }
  }
 }
}
function resize(){render();landscape()}
resize();addEventListener('resize',resize);document.fonts.ready.then(landscape)
