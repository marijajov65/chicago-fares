import {writeFile} from 'node:fs/promises'
const key=process.env.SERPAPI_KEY
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Chicago'}).format(new Date())
const date=n=>new Date(Date.parse(today)+86400000*n).toISOString().slice(0,10)
const friday=(5-new Date(today).getUTCDay()+7)%7||7
const routes=[
 ['Sun','Miami','MIA',1,4],['Sun','Orlando','MCO',friday,3],
 ['Sun','San Juan','SJU',friday+7,3],['Sun','Cancún','CUN',friday,4],
 ['Europe','Zagreb','ZAG',35,14],['Europe','Belgrade','BEG',35,14]]
let remaining=8
async function search(params){
 if(remaining--<=0)throw Error('Budget reached')
 const q=new URLSearchParams({engine:'google_flights',api_key:key,currency:'USD',type:'1',...params})
 const res=await fetch('https://serpapi.com/search.json?'+q,{signal:AbortSignal.timeout(45000)})
 if(!res.ok)throw Error('Provider unavailable')
 const data=await res.json()
 if(data.error)throw Error('Search failed')
 return [...data.best_flights||[],...data.other_flights||[]].filter(x=>Number.isFinite(x.price)&&x.flights?.length).sort((a,b)=>a.price-b.price)
}
const ends=f=>[f.flights[0].departure_airport,f.flights.at(-1).arrival_airport]
const leg=f=>ends(f).map(p=>p.id+' '+p.time.slice(11,16)).join(' → ')+(f.flights.length===1?' · nonstop':' · 1 stop')
const rows=[],candidates=[]
for(const [group,city,airports,offset,nights] of routes){
 const row={group,city,airports,start:date(offset),end:date(offset+nights),status:'Search manually'}
 rows.push(row)
 if(!key)continue
 const params={departure_id:'ORD,MDW',arrival_id:airports,outbound_date:row.start,return_date:row.end,stops:group==='Sun'?'1':'2'}
 try{
 const out=(await search(params)).find(f=>f.departure_token)
 row.status=out?'Return unchecked':'No match'
 if(out)candidates.push({out,params,row,score:out.price/(group==='Sun'?300:550)})
 }catch{row.status='Search failed'}
}
for(const {out,params,row} of candidates.sort((a,b)=>a.score-b.score).slice(0,2)){
 try{
 const [a,b]=ends(out)
 const back=(await search({...params,departure_token:out.departure_token})).find(f=>{
 const [c,d]=ends(f)
 return c.id===b.id&&d.id===a.id&&c.time.startsWith(row.end)
 })
 if(back&&a.time.startsWith(row.start))Object.assign(row,{price:back.price,from:a.id,to:b.id,out:leg(out),back:leg(back),status:'Both legs found'})
 }catch{row.status='Return check failed'}
}
if(key&&rows.every(r=>r.status==='Search failed'))throw Error('All requests failed. Check API access and quota.')
await writeFile('site/data.js','window.board='+JSON.stringify({today,checked:key?new Date().toISOString():null,rows})+';')
