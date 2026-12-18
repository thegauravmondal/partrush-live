const http=require("http"),fs=require("fs"),path=require("path"),os=require("os"),{WebSocketServer}=require("ws");
const PORT=process.env.PORT||3000,HTML=path.join(__dirname,"index.html");
const srv=http.createServer((q,r)=>{if(q.url==="/"||q.url.startsWith("/?")){r.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});fs.createReadStream(HTML).pipe(r)}else{r.writeHead(404);r.end()}});
const wss=new WebSocketServer({server:srv,maxPayload:8192}),shops=new Map();
const send=(w,m)=>w.readyState===1&&w.send(JSON.stringify(m)),all=m=>wss.clients.forEach(w=>send(w,m)),list=()=>[...shops.values()];
wss.on("connection",w=>{send(w,{t:"shops",l:list()});
w.on("message",b=>{let m;try{m=JSON.parse(b)}catch{return}
if(m.t==="join"&&m.d&&typeof m.d.n==="string"){const id=w.sid||(w.sid=Math.random().toString(36).slice(2,8));
shops.set(id,{sid:id,n:m.d.n.slice(0,40),a:String(m.d.a||"Nagpur").slice(0,30),km:shops.has(id)?shops.get(id).km:2+Math.round(Math.random()*120)/10,g:shops.has(id)?shops.get(id).g:Math.round(Math.random()*360),
stock:(Array.isArray(m.d.stock)?m.d.stock:[]).slice(0,20).map(x=>({f:String(x.f).slice(0,10),l:String(x.l).slice(0,60),q:Math.max(0,+x.q||0)}))});
send(w,{t:"me",sid:id});all({t:"shops",l:list()})}
else if(["req","rep","stage"].includes(m.t)&&m.d)all({t:m.t,d:m.d})});
w.on("close",()=>{if(w.sid&&shops.delete(w.sid))all({t:"shops",l:list()})})});
srv.listen(PORT,()=>{console.log("PartRush live on port "+PORT);for(const l of Object.values(os.networkInterfaces()))for(const i of l)if(i.family==="IPv4"&&!i.internal)console.log("Phones on the same Wi-Fi: http://"+i.address+":"+PORT+"/?shop")});
