import fs from 'node:fs'
import {createHash} from 'node:crypto'
import subset from 'subset-font'
import * as icons from 'simple-icons'
import {createRequire} from 'node:module'
// Embed the original Devicon vector paths directly in each stack card.
const savedStack='cards/ruby-brand-stack-dark.svg'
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
const projects=['tracking_sys','Gymak','vboard','login'].map(name=>r.nodes.find(p=>p.name===name)).filter(Boolean)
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
const links=[['Instagram','https://instagram.com/znabilx','Instagram'],['GitHub',home,'Github'],['Ghawy','https://ghawy.ai','Globe'],['LinkedIn','https://www.linkedin.com/in/nabilahmedx/','Linkedin']]
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
fs.mkdirSync('cards',{recursive:true})
for(const mode of ['dark','light'])fs.rmSync('cards/header-'+mode+'.svg',{force:true})
let readme='',preview=''
for(const dark of [true,false]){
const mode=dark?'dark':'light'
const [bg,edge,ink,muted,...q]=(dark?'140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E':'FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10').split(' ').map(x=>'#'+x)
const text=(x,y,v,size=24,color=ink,anchor='start')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" text-anchor="'+anchor+'">'+esc(v)+'</text>'
const box=(x,y,w,h,color,r=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>'
const anim=(html,delay=0,type='pop')=>'<g style="animation-name:'+type+';animation-delay:'+delay+'ms">'+html+'</g>'
const title=v=>box(40,37,15,15,q[3])+text(70,55,v,26)
const icon=(id,x,y,size)=>'<g transform="translate('+x+' '+y+') scale('+size/24+')" fill="'+q[4]+'">'+(id==='Linkedin'?'<path d="M2 8h4v14H2zM4 1a2.4 2.4 0 1 0 .01 4.8A2.4 2.4 0 0 0 4 1M9 8h4v2q2-3 5-2.4Q22 8 22 14v8h-4v-8q0-3-2-3t-3 3v8H9z"/>':icons['si'+id]?'<path d="'+icons['si'+id].path+'"/>':'<path fill="none" stroke="'+q[4]+'" d="M2 12h20M12 2a10 10 0 1 0 .01 0M12 2q-9 10 0 20q9-10 0-20"/>')+'</g>'
let html=''
async function card(id,w,h,body,alt,url='',end=true){
const chars=body.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&gt;','>').replaceAll('&lt;','<')
const data=await subset(font,chars,{targetFormat:'woff2'})
const style='@font-face{font-family:JB;src:url(data:font/woff2;base64,'+data.toString('base64')+') format("woff2")}text{font-family:JB,monospace}g[style]{transform-box:fill-box;transform-origin:center;animation-duration:12s;animation-iteration-count:infinite;animation-fill-mode:backwards}@keyframes pop{0%,94%,100%{opacity:0;transform:scale(.2)}4%,85%{opacity:1;transform:scale(1)}}@keyframes flip{0%,95%,100%{opacity:0;transform:scaleX(0)}6%,86%{opacity:1;transform:scaleX(1)}}@keyframes drop{0%,95%,100%{opacity:0;transform:translateY(-32px)}4%,85%{opacity:1;transform:translateY(0)}}@keyframes glow{0%,94%,100%{opacity:0}5%,86%{opacity:1}12%{filter:brightness(1.8)}18%{filter:brightness(1)}}@media(prefers-reduced-motion:reduce){g[style]{animation:none!important}}'
fs.rmSync('cards/'+id+'-'+mode+'.svg',{force:true})
fs.rmSync('cards/ocean-'+id+'-'+mode+'.svg',{force:true})
if(id==='stack'){fs.rmSync('cards/ruby-stack-'+mode+'.svg',{force:true});id='brand-stack'}
id='ruby-'+id
const svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'"><title>'+esc(alt)+'</title><style>'+style+'</style><rect x="1" y="1" width="'+(w-2)+'" height="'+(h-2)+'" rx="24" fill="'+bg+'" stroke="'+edge+'" stroke-width="2"/>'+body+'</svg>'
fs.writeFileSync('cards/'+id+'-'+mode+'.svg',svg)
const width=w===1280?100:w===630?49:23
const path='profile/cards/'+id+'-'
const wrap=s=>url?'<a href="'+url+'">'+s+'</a>':s
if(dark)readme+=wrap('<picture><source media="(prefers-color-scheme: light)" srcset="'+path+'light.svg"><img width="'+width+'%" alt="'+esc(alt)+'" src="'+path+'dark.svg"></picture>')+(end?'\n\n':' ')
html+=wrap('<img width="'+width+'%" src="cards/'+id+'-'+mode+'.svg">')+(end?'<br>':' ')
}
const tones=(dark?'24100F 4B0D12 85121A C6262D F95854 FF9C88 FFE1C8':'F1E2DD F9BBB3 F28076 E94140 BE1217 850D13 46090B').split(' ')
let hero=times(1600,i=>{const x=i%40,y=Math.floor(i/40),v=pixels[i];return anim(box(40+8.5*x,40+8.5*y,7.4,7.4,'#'+tones[v==='0'?0:dark?Number(v):7-Number(v)],1.4),14*(x+y))})
const letters=[[17,25,25,21,19,19,17],[14,17,17,31,17,17,17],[30,17,17,30,17,17,30],[31,4,4,4,4,4,31],[16,16,16,16,16,16,31]]
hero+=text(448,80,'@nebo23  /  Nabil Ahmed',24,muted)
hero+=times(203,i=>{const x=i%29,y=Math.floor(i/29),on=x%6<5&&(letters[Math.floor(x/6)][y]&(16>>(x%6))),tile=color=>box(448+x*26.8,114+y*26.8,23,23,color,4);return tile(q[(i*293%97)%7<2?1:0])+ (on?anim(tile(q[4]),500+48*x,'glow'):'')})
await card('portrait',1280,420,hero+anim(text(448,357,'Full-stack developer',30)+text(1220,357,'Egypt',26,muted,'end'),1400),'Nabil Ahmed | Full-stack developer in Egypt')
const messages=['Build social analytics and revenue attribution','Explore backend architecture and web security','Track workouts with Gymak','Make AI education accessible in Arabic with Ghawy']
await card('about',1280,344,title('git log --graph')+times(4,i=>{const y=118+i*59,m=messages[i];return anim((i?box(48,y-65,4,59,q[2]):'')+box(41,y-17,18,18,q[4])+text(85,y,createHash('sha1').update(m).digest('hex').slice(0,7),23,q[4])+text(213,y,(i?'':'(HEAD -> main) ')+m,23)+text(1230,y,['2026-12-15','2026-12-11','2026-12','2026'][i],21,muted,'end'),380*i,'drop')}),messages.join(' / '))
const stack=['Python','FastAPI','PostgreSQL','React','Docker','Nginx','Linux','Git']
await card('stack',1280,261,title('Tech stack')+times(8,i=>{const x=40+i*152;return anim(box(x,89,136,136,dark?'#21191C':'#FFFFFF',14)+brand(i,x)+text(x+68,201,stack[i],19,ink,'middle'),190*i,'flip')}),stack.join(', '))
const stats=[c.totalCommitContributions,c.totalPullRequestContributions,c.totalIssueContributions,r.nodes.reduce((a,b)=>a+b.stargazerCount,0),r.totalCount],labels=['Commits','PRs','Issues','Stars','Repos']
await card('stats',630,420,title('GitHub stats')+text(40,90,'12 months / stars and repos all-time',20,muted)+times(5,i=>{const n=Math.ceil(10*Math.log1p(stats[i])/Math.log1p(Math.max(...stats))),x=90+112*i;return times(10,j=>box(x-34,329-j*20,68,16,q[0])+(j<n?anim(box(x-34,329-j*20,68,16,q[2+Math.floor(j/4)]),i*135+j*105,'drop'):''))+anim(text(x,332-n*20,stats[i],25,ink,'middle'),n*105+i*135)+text(x,385,labels[i],20,muted,'middle')}),stats.map((v,i)=>labels[i]+' '+v).join(', '),'',false)
const colors=[q[3],q[4],dark?'#B39AFB':'#7654C4','#D7A843',muted,ink],cells=percent.flatMap(([,n],i)=>Array(n).fill(colors[i]))
await card('languages',630,420,title('Languages')+times(100,i=>anim(box(40+i%10*28,99+Math.floor(i/10)*28,24,24,cells[i]||q[0]),16*i))+times(percent.length,i=>{const y=130+44*i;return box(350,y-17,17,17,colors[i])+text(378,y,percent[i][0].slice(0,11),19)+text(593,y,percent[i][1]+'%',19,muted,'end')}),percent.map(a=>a.join(' ')+'%').join(', '))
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
await card('projects',1280,92,title('Selected projects')+anim(times(8,i=>box(1012+28*i,34,21,21,q[1+i%4])),200),'Selected projects')
for(const [i,p] of projects.entries()){
const desc=({tracking_sys:'Connect social activity to leads and sales.',Gymak:'Log workouts and track strength over time.'})[p.name]||p.description||('Explore the source code for '+p.name+'.')
const lines=desc.match(/.{1,42}(?:\s|$)|.{1,42}/g)
await card('project'+i,630,235,anim(icon('Github',38,31,32)+text(86,59,p.name,30)+text(590,58,'+ ',26,q[4],'end'),150,'flip')+anim(text(38,112,lines[0],21)+text(38,142,lines[1]||'',21),510)+anim(box(40,182,16,16,p.primaryLanguage?.color||q[3],8)+text(69,197,p.primaryLanguage?.name||'Source',19)+text(590,197,p.languages.edges.slice(1,3).map(e=>'#'+e.node.name).join('  '),17,muted,'end'),880),p.name+' | '+desc,home+'/'+p.name,i%2===1)
}
for(const [i,[name,url,id]] of links.entries())await card('link'+i,300,95,anim(icon(id,39,30,34)+text(94,57,name,26),190*i,'flip'),name,url,i===3)
await card('footer',1280,164,text(40,56,'$ git push origin main',25)+times(60,i=>box(40+20*i,95,16,16,q[0])+anim(box(40+20*i,95,16,16,q[2+Math.floor(i/20)]),30*i))+anim(text(1235,56,'Everything up-to-date',23,q[4],'end'),1900), 'Git push origin main. Everything up-to-date.')
preview+='<section style="background:'+bg+';padding:20px;max-width:900px;margin:auto">'+html+'</section>'
}
fs.writeFileSync('../README.md',readme)
fs.writeFileSync('preview.html','<!doctype html><meta charset="utf-8"><title>Profile preview</title>'+preview)
