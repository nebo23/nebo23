import fs from 'node:fs'
import {createHash} from 'node:crypto'
import subset from 'subset-font'
import * as icons from 'simple-icons'
import {createRequire} from 'node:module'
// Embed the original Devicon vector paths directly in each stack card.
const savedStack=fs.existsSync('cards/studio-refined-brand-stack-dark.svg')?'cards/studio-refined-brand-stack-dark.svg':fs.existsSync('cards/studio-brand-stack-dark.svg')?'cards/studio-brand-stack-dark.svg':'cards/ruby-brand-stack-dark.svg'
const cachedLogos=fs.existsSync(savedStack)?[...fs.readFileSync(savedStack,'utf8').matchAll(/<!--art-->([\s\S]*?)<!--endart-->/g)].map(m=>m[1]):[]
const artwork=['python','postgresql','linux']
const logos=cachedLogos.length===3?cachedLogos:await Promise.all(artwork.map(async name=>{
  const url='https://raw.githubusercontent.com/devicons/devicon/v2.16.0/icons/'+name+'/'+name+'-original.svg'
  const image=await fetch(url)
  if(!image.ok)throw Error(name+' logo: '+image.status)
  const svg=await image.text()
  const body=svg.slice(svg.indexOf('>',svg.indexOf('<svg'))+1,svg.lastIndexOf('</svg>'))
  if(!body.includes('<path')||/<script|<image|<foreignObject|onload=/i.test(body))throw Error('Invalid artwork: '+name)
  return body.replaceAll('id="','id="'+name+'-').replaceAll('url(#','url(#'+name+'-').replaceAll('href="#','href="#'+name+'-')
}))
function brand(i,x){
  const j=[0,2,6].indexOf(i)
  if(j>=0)return '<g transform="translate('+(x+40)+' 106) scale(0.4375)"><!--art-->'+logos[j]+'<!--endart--></g>'
  const logo=icons['si'+['Python','Fastapi','Postgresql','React','Docker','Nginx','Linux','Git'][i]]
  const path='<path fill="#'+logo.hex+'" d="'+logo.path+'"/>'
  const base=i===1?'<circle cx="12" cy="12" r="11" fill="white"/>':i===5?'<rect x="5" y="4" width="14" height="16" fill="white"/>':''
  return '<g transform="translate('+(x+42)+' 108) scale(2.1667)">'+base+path+'</g>'
}
const font=fs.readFileSync(createRequire(import.meta.url).resolve('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2'))
const user='nebo23', home='https://github.com/'+user
const response=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+process.env.GH_TOKEN},body:JSON.stringify({query:
'{user(login:"nebo23"){contributionsCollection{totalCommitContributions totalIssueContributions totalPullRequestContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel weekday}}}} repositories(first:100,privacy:PUBLIC,isFork:false,ownerAffiliations:[OWNER],orderBy:{field:PUSHED_AT,direction:DESC}){totalCount nodes{name description pushedAt stargazerCount primaryLanguage{name color} languages(first:50,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}'})})
const result=await response.json()
if(result.errors)throw Error(result.errors[0].message)
const {contributionsCollection:c,repositories:r}=result.data.user
// Quantized portrait. Zero is the background, 1 through 6 are luminance levels.
const pixels=`0000000000000000004244500000000000000000
0000000000000042221111222340000000000000
0000000000004111111111111111300000000000
0000000000041111111111111111130000000000
0000000000311111111111111111113000000000
0000000003111111111111111111112000000000
0000000002111111111111111111111300000000
0000000031111111112211111111111100000000
0000000031111123344444433311111130000000
0000000021113345444444444432111130000000
0000000021134444444444444334421120000000
0000000021244444444444443334441120000000
0000000021344444444444444334442120000000
0000000021444454444444444444443120000000
0000000021543222223444322222344120000000
0000000031431111111343211111133130000000
0000000041111554321111111344541140000000
0000000021111566531111111345651140000000
0000000021111466531111111345641130000000
0000000021111466531111111445641130000000
0000000041111365531131111445631140000000
0000000002111255532453111445621200000000
0000000003321255534555311444323300000000
0000000004433223324433421222334400000000
0000000005444432221222122334444500000000
0000000005444444433211223444444500000000
0000000000444455444323344444444000000000
0000000000544454443333334444445000000000
0000000000044443222211222244440000000000
0000000000044443344333333334440000000000
0000000000054444332222223334340000000000
0000000000053444321111122334350000000000
0000000000053444433322333343350000000000
0000000000054334444444444433350000000000
0000000000054323333333333323350000000000
0000000000054432221111122223350000000000
0000000000434433211111112233435000000000
0000000053114443321111112234311400000000
0000005311111233322111122222111224600000
0000431122111111111111111111111221235000`.replaceAll("\n", "")
const projects=['tracking_sys','vboard','Gymak','nebo23'].map(name=>r.nodes.find(p=>p.name===name)).filter(Boolean)
for(const repo of r.nodes)if(projects.length<4&&!projects.includes(repo))projects.push(repo)
const bytes=new Map()
for(const p of r.nodes)for(const {size,node} of p.languages.edges)bytes.set(node.name,(bytes.get(node.name)||0)+size)
const langs=[...bytes].sort((a,b)=>b[1]-a[1]),sum=langs.reduce((a,b)=>a+b[1],0)
if(langs.length>6)langs.push(['Other',langs.splice(5).reduce((a,b)=>a+b[1],0)])
let acc=0
const percent=langs.map(([name,n])=>{const start=Math.round(acc);acc+=100*n/sum;return [name,Math.round(acc)-start]}).filter(x=>x[1])
const cal=c.contributionCalendar,days=cal.weeks.flatMap(w=>w.contributionDays)
let best=[],run=[]
for(const d of days){if(d.contributionCount)run.push(d);else run=[];if(run.length>best.length)best=run.slice()}
if(!days.at(-1).contributionCount)for(let i=days.length-2;i>=0&&days[i].contributionCount;i--)run.unshift(days[i])
const links=[['Instagram','https://instagram.com/znabilx','Instagram'],['YouTube','https://www.youtube.com/@nabil.ahmed1','Youtube'],['Ghawy','https://ghawy.ai','Globe'],['LinkedIn','https://www.linkedin.com/in/nabilahmedx/','Linkedin']]
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
fs.mkdirSync('cards',{recursive:true})
for(const mode of ['dark','light'])fs.rmSync('cards/header-'+mode+'.svg',{force:true})
// Render the channel artwork once for both themes at twice the display resolution.
import sharp from 'sharp'
fs.rmSync('cards/channel.webp',{force:true})
fs.rmSync('cards/channel-art.webp',{force:true})
const overlay=Buffer.from(`<svg width="2560" height="480" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="shade"><stop stop-color="#08070D"/><stop offset=".38" stop-color="#08070D" stop-opacity="0.08"/><stop offset=".65" stop-color="#08070D" stop-opacity="0"/><stop offset="1" stop-color="#08070D" stop-opacity=".9"/></linearGradient></defs>
<rect width="2560" height="480" fill="url(#shade)"/>
<g fill="white" font-family="DejaVu Sans,sans-serif">
<rect x="2180" y="40" width="338" height="80" rx="40" fill="#090A10" fill-opacity=".84" stroke="#FFFFFF" stroke-opacity=".65" stroke-width="2"/>
<text x="2214" y="93" font-size="36">View channel</text><path d="M2462 91L2484 69M2462 69H2484V91" stroke="#FF626A" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="5"/></g></svg>`)
const mask=Buffer.from('<svg width="2560" height="480" xmlns="http://www.w3.org/2000/svg"><rect width="2560" height="480" rx="48" fill="white"/></svg>')
await sharp('../youtube_banner_full_bleed_2560x1440.png').extract({left:0,top:442,width:2560,height:480}).composite([{input:overlay},{input:mask,blend:'dest-in'}]).webp({quality:93}).toFile('cards/channel-corner.webp')
let readme='',preview=''
for(const dark of [true,false]){
const mode=dark?'dark':'light'
const [bg,edge,ink,muted,...q]=(dark?'110F13 34272D FFF6F2 C1ABB1 29191F 5A1720 9A1E2C EA303D FF626A':'FFFAF8 EAD7D5 200F13 705157 F1E2DD F7C6BF F08A80 E1141A 9A0B10').split(' ').map(x=>'#'+x)
const text=(x,y,v,size=24,color=ink,anchor='start')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" text-anchor="'+anchor+'">'+esc(v)+'</text>'
const box=(x,y,w,h,color,r=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>'
const anim=(html,delay=0,type='pop')=>'<g style="animation-name:'+type+';animation-delay:'+delay+'ms">'+html+'</g>'
const title=v=>box(40,37,15,15,q[3])+text(70,55,v,26)
const icon=(id,x,y,size)=>'<g transform="translate('+x+' '+y+') scale('+size/24+')" fill="'+q[4]+'">'+(id==='Linkedin'?'<path d="M2 8h4v14H2zM4 1a2.4 2.4 0 1 0 .01 4.8A2.4 2.4 0 0 0 4 1M9 8h4v2q2-3 5-2.4Q22 8 22 14v8h-4v-8q0-3-2-3t-3 3v8H9z"/>':icons['si'+id]?'<path d="'+icons['si'+id].path+'"/>':'<path fill="none" stroke="'+q[4]+'" d="M2 12h20M12 2a10 10 0 1 0 .01 0M12 2q-9 10 0 20q9-10 0-20"/>')+'</g>'
let html=''
async function card(id,w,h,body,alt,url='',end=true){
const chars=body.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&gt;','>').replaceAll('&lt;','<')
const data=await subset(font,chars,{targetFormat:'woff2'})
const style='@font-face{font-family:JB;src:url(data:font/woff2;base64,'+data.toString('base64')+') format("woff2")}text{font-family:JB,monospace}g[style]{transform-box:fill-box;transform-origin:center;animation-duration:14s;animation-iteration-count:infinite;animation-fill-mode:backwards}@keyframes pop{0%,94%,100%{opacity:0;transform:scale(.2)}4%,85%{opacity:1;transform:scale(1)}}@keyframes flip{0%,95%,100%{opacity:0;transform:scaleX(0)}6%,86%{opacity:1;transform:scaleX(1)}}@keyframes drop{0%,95%,100%{opacity:0;transform:translateY(-32px)}4%,85%{opacity:1;transform:translateY(0)}}@keyframes glow{0%,94%,100%{opacity:0}5%,86%{opacity:1}12%{filter:brightness(1.8)}18%{filter:brightness(1)}}@media(prefers-reduced-motion:reduce){g[style]{animation:none!important}}'
fs.rmSync('cards/'+id+'-'+mode+'.svg',{force:true})
fs.rmSync('cards/ocean-'+id+'-'+mode+'.svg',{force:true})
if(id==='stack'){fs.rmSync('cards/ruby-stack-'+mode+'.svg',{force:true});id='brand-stack'}
fs.rmSync('cards/ruby-'+id+'-'+mode+'.svg',{force:true})
if(['link1','projects'].includes(id)){
  fs.rmSync('cards/studio-'+id+'-'+mode+'.svg',{force:true})
  id='nav-'+id
}
if(id==='brand-stack'||/^(nav-)?link[0-3]$/.test(id)){
  fs.rmSync('cards/studio-'+id+'-'+mode+'.svg',{force:true})
  id='refined-'+id
}
id='studio-'+id
const svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'"><title>'+esc(alt)+'</title><style>'+style+'</style><rect x="1" y="1" width="'+(w-2)+'" height="'+(h-2)+'" rx="24" fill="'+bg+'" stroke="'+edge+'" stroke-width="2"/>'+body+'</svg>'
fs.writeFileSync('cards/'+id+'-'+mode+'.svg',svg)
const width=w===1280?100:w===630?49:24
const path='profile/cards/'+id+'-'
const wrap=s=>url?'<a href="'+url+'">'+s+'</a>':s
if(dark)readme+=wrap('<picture><source media="(prefers-color-scheme: light)" srcset="'+path+'light.svg"><img width="'+width+'%" alt="'+esc(alt)+'" src="'+path+'dark.svg"></picture>')+(end?'\n\n':' ')
html+=wrap('<img width="'+width+'%" src="cards/'+id+'-'+mode+'.svg">')+(end?'<br>':' ')
}
const tones=(dark?'24100F 4B0D12 85121A C6262D F95854 FF9C88 FFE1C8':'F1E2DD F9BBB3 F28076 E94140 BE1217 850D13 46090B').split(' ')
let hero=times(1600,i=>{const x=i%40,y=Math.floor(i/40),v=pixels[i];return anim(box(40+8.5*x,40+8.5*y,7.4,7.4,'#'+tones[v==='0'?0:dark?Number(v):7-Number(v)],1.4),14*(x+y))})
const letters=[[17,25,25,21,19,19,17],[14,17,17,31,17,17,17],[30,17,17,30,17,17,30],[31,4,4,4,4,4,31],[16,16,16,16,16,16,31]]
hero+=text(448,80,'Nabil Ahmed',29,ink)+text(1220,80,'@nebo23',24,muted,'end')
hero+=times(203,i=>{const x=i%29,y=Math.floor(i/29),on=x%6<5&&(letters[Math.floor(x/6)][y]&(16>>(x%6))),tile=color=>box(448+x*26.8,114+y*26.8,23,23,color,4);return tile(q[(i*293%97)%7<2?1:0])+ (on?anim(tile(q[4]),500+48*x,'glow'):'')})
await card('portrait',1280,420,hero+anim(text(448,357,'Full-stack developer',30)+text(1220,357,'APIs / Computer vision',23,muted,'end'),1400),'Nabil Ahmed | Full-stack developer | APIs and computer vision')
function socialMark(id){
  if(id==='Instagram')return '<defs><linearGradient id="ig" x1="0" y1="1" x2="0.8" y2="0"><stop stop-color="#FFCA55"/><stop offset=".46" stop-color="#FF355B"/><stop offset="1" stop-color="#9338EF"/></linearGradient></defs>'+box(26,27,42,42,'url(#ig)',12)+'<g fill="none" stroke="white" stroke-width="2.8"><rect x="33" y="34" width="28" height="28" rx="8"/><circle cx="47" cy="48" r="6.7"/></g><circle cx="55.5" cy="39.5" r="1.9" fill="white"/>'
  if(id==='Youtube')return box(23,31,48,34,'#FF0033',10)+'<path fill="white" d="M42 40L56 48L42 56Z"/>'
  if(id==='Linkedin')return box(26,27,42,42,'#0A66C2',8)+icon(id,31,32,32).replace(q[4],'#FFFFFF')
  return box(26,27,42,42,'#C52B41',12)+'<g fill="none" stroke="white" stroke-width="2.2"><circle cx="47" cy="48" r="14"/><ellipse cx="47" cy="48" rx="6.5" ry="14"/><path d="M33 48H61M36 40H58M36 56H58"/></g>'
}
for(const [i,[name,url,id]] of links.entries()){
  const arrowMark='<path d="M257 55L272 40M257 40H272V55" stroke="'+muted+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
  await card('link'+i,300,95,anim(socialMark(id),140*i,'flip')+text(87,57,name,25)+arrowMark,name,url,i===3)
}
const accent=dark?'#FF646A':'#AC1826'
const surface=dark?'#21181C':'#F8E9E6'
const line=(d,color=accent,width=4)=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round" fill="none"/>'
const arrow=(x,y)=>'<g transform="translate('+x+' '+y+')">'+line('M0 18L18 0M2 0H18V16',accent,3)+'</g>'
const feature={
  tracking_sys:['Tracking System','Analytics','Trace a campaign from the first click','to a sale, refund or repeat visit.','FastAPI / PostgreSQL'],
  vboard:['VBoard','Computer vision','Draw with a fingertip and erase with','a gesture, using a webcam.','OpenCV / MediaPipe'],
  Gymak:['Gymak','Fitness','Log sets and weights. Compare lifts','across workouts.','FastAPI / React Native'],
  nebo23:['Profile engine','Automation','Turn GitHub activity into animated','SVG cards that refresh daily.','Node.js / GitHub Actions']
}
function illustration(id){
  const frame=box(0,0,134,106,surface,17)
  if(id==='tracking_sys')return frame+times(7,i=>{const h=[12,22,18,37,32,46,58][i];return anim(box(15+i*15,87-h,10,h,i>4?q[3]:q[2],2),130*i)})+line('M18 57L46 44L64 47L87 23L99 27L115 12',ink,3)
  if(id==='vboard')return frame+line('M15 35V15H35M99 15H119V35M119 71V91H99M35 91H15V71',muted,3)+anim(line('M28 69Q48 23 53 39T67 60T92 31',accent,5),350,'flip')+box(86,25,13,13,ink,7)
  if(id==='Gymak')return frame+line('M15 53H119',ink,7)+times(4,i=>anim(box([24,41,80,97][i],i===0||i===3?32:21,13,i===0||i===3?42:64,accent,5),i*160,'drop'))
  return frame+times(35,i=>anim(box(20+i%7*14,20+Math.floor(i/7)*14,11,11,['0110110','1111111','1111111','0111110','0001000'][Math.floor(i/7)][i%7]==='1'?accent:q[1],2),i*32))
}
await card('projects',1280,88,title('Selected work')+text(1190,55,'All repositories',24,accent,'end')+arrow(1212,33),'Selected work | Browse all repositories',home+'?tab=repositories')
for(const [i,p] of projects.entries()){
  const [name,kind,a,b,tools]=feature[p.name]||[p.name,'Repository','View source on GitHub.','',p.primaryLanguage?.name||'Source']
  const body='<g transform="translate(34 31)">'+illustration(p.name)+'</g>'+text(193,63,'0'+(i+1)+' / '+kind,21,accent)+text(193,111,name,33)+arrow(568,43)+text(36,186,a,24)+text(36,221,b,24)+box(36,249,558,1,edge)+box(37,278,14,14,p.primaryLanguage?.color||accent,7)+text(65,291,tools,21,muted)+text(590,291,'/'+p.name,19,muted,'end')
  await card('project'+i,630,320,body,name+' | '+a+' '+b,home+'/'+p.name,i%2===1)
}
if(dark)readme+='<a href="https://www.youtube.com/@nabil.ahmed1"><img width="100%" src="profile/cards/channel-corner.webp" alt="Watch Nabil Ahmed on YouTube"></a>\n\n'
html+='<img width="100%" src="cards/channel-corner.webp"><br>'
await card('about',1280,221,title('Beyond the code')+text(1232,54,'ghawy.ai',23,accent,'end')+text(40,116,'I build learning tools for Arabic speakers.',30)+text(40,172,'Ghawy teaches AI and automation in Arabic through hands-on lessons.',26,muted)+arrow(1208,147),'Explore Ghawy, an Arabic platform for AI and automation.', 'https://ghawy.ai')
const stack=['Python','FastAPI','PostgreSQL','React','Docker','Nginx','Linux','Git']
await card('stack',1280,261,title('Tech stack')+times(8,i=>{const x=40+i*152;return anim(box(x,86,136,141,edge,20)+box(x+1.5,87.5,133,138,dark?'#19181E':'#FFFFFF',19)+'<g transform="translate('+(x+68)+' 137) scale('+[1,1,1,1.06,1.17,1.02,1.05,.96][i]+') translate('+(-x-68)+' -134)">'+brand(i,x)+'</g>'+text(x+68,204,stack[i],19,ink,'middle'),190*i,'flip')}),stack.join(', '))
const stats=[c.totalCommitContributions,c.totalPullRequestContributions,c.totalIssueContributions,r.nodes.reduce((a,b)=>a+b.stargazerCount,0),r.totalCount],labels=['Commits','PRs','Issues','Stars','Repos']
await card('stats',630,420,title('GitHub stats')+text(40,90,'Past year / lifetime stars and repos',20,muted)+times(5,i=>{const n=Math.ceil(10*Math.log1p(stats[i])/Math.log1p(Math.max(...stats))),x=90+112*i;return times(10,j=>box(x-34,329-j*20,68,16,q[0])+(j<n?anim(box(x-34,329-j*20,68,16,q[2+Math.floor(j/4)]),i*135+j*105,'drop'):''))+anim(text(x,332-n*20,stats[i],25,ink,'middle'),n*105+i*135)+text(x,385,labels[i],20,muted,'middle')}),stats.map((v,i)=>labels[i]+' '+v).join(', '),'',false)
const colors=[q[3],q[4],dark?'#B39AFB':'#7654C4','#D7A843',muted,ink],cells=percent.flatMap(([,n],i)=>Array(n).fill(colors[i]))
await card('languages',630,420,title('Languages')+text(590,54,'BY CODE SIZE',18,muted,'end')+times(100,i=>anim(box(40+i%10*28,99+Math.floor(i/10)*28,24,24,cells[i]||q[0]),16*i))+times(percent.length,i=>{const y=130+44*i;return box(350,y-17,17,17,colors[i])+text(378,y,percent[i][0].slice(0,11),19)+text(593,y,percent[i][1]+'%',19,muted,'end')}),percent.map(a=>a.join(' ')+'%').join(', '))
const range=a=>a.length?a[0].date+' / '+a.at(-1).date:'No active days'
const greens=(dark?'18232E 0E4429 006D32 26A641 39D353':'E5EDF2 9BE9A8 40C463 30A14E 216E39').split(' ').map(v=>'#'+v)
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const step=21, left=95,top=138
let grid=box(39,38,16,16,greens[4])+text(72,57,cal.totalContributions.toLocaleString('en-US')+' contributions in the last year',29)+text(1238,54,range(days),21,muted,'end')
let lastMonthX=-5
cal.weeks.forEach((w,x)=>{
  const first=w.contributionDays.find(d=>d.date.endsWith('-01'))
  if(first&&x-lastMonthX>=3&&x<cal.weeks.length-1){
    grid+=text(left+x*step,115,months[Number(first.date.slice(5,7))-1],19,muted)
    lastMonthX=x
  }
  for(const d of w.contributionDays){
    const level=['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE'].indexOf(d.contributionLevel)
    const k=best.indexOf(d),xx=left+x*step,yy=top+d.weekday*step
    const tile=box(xx,yy,17,17,greens[Math.max(level,0)],4)
    grid+=anim(tile,x*21+d.weekday*12)
    if(k>=0)grid+=anim(box(xx+4,yy+4,9,9,dark?'#BBF7D0':'#073D2B',2),1300+Math.floor(k*1400/best.length),'glow')
  }
})
;['Mon','Wed','Fri'].forEach((s,i)=>grid+=text(38,top+36+42*i,s,19,muted))
grid+=box(40,316,1200,1,edge)+text(40,363,'Current',21,muted)+text(152,364,run.length+' days',26,dark?greens[4]:greens[3])+text(40,396,range(run),18,muted)+text(406,363,'Longest',21,muted)+text(518,364,best.length+' days',26,dark?greens[4]:greens[3])+text(406,396,range(best),18,muted)
grid+=text(992,364,'Less',19,muted)+times(5,i=>box(1054+i*23,348,18,18,greens[i],4))+text(1180,364,'More',19,muted)
await card('streak',1280,432,grid,'Contributions '+cal.totalContributions+', current streak '+run.length+', longest '+best.length)
await card('footer',1280,164,text(40,56,'$ git push origin main',25)+times(60,i=>box(40+20*i,95,16,16,q[0])+anim(box(40+20*i,95,16,16,q[2+Math.floor(i/20)]),30*i))+anim(text(1235,56,'Everything up-to-date',23,q[4],'end'),1900), 'Git push origin main. Everything up-to-date.')
preview+='<section style="background:'+bg+';padding:20px;max-width:900px;margin:auto">'+html+'</section>'
}
fs.writeFileSync('../README.md',readme)
fs.writeFileSync('preview.html','<!doctype html><meta charset="utf-8"><title>Profile preview</title>'+preview)
