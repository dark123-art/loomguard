/*ENGINE*/
const RAD=Math.PI/180;
function model(p){const vo=p.vo/3.6,vl=p.vl/3.6,vc=p.vc/3.6;if(vo<=vl+0.5)return{impossible:true};
 const rel=p.gb+p.Ll+p.ga+4.5,t=1+rel/(vo-vl),dO=vo*t,dC=vc*t,need=dO+dC+30;return{impossible:false,t,dO,dC,need,margin:p.S-need,rel}}
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function needs(cfg,N=800){const r=rng(7),g=()=>Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(6.2832*r()),out=[];
 for(let i=0;i<N;i++){const vl=Math.max(25,cfg.al+8*g()),vo=vl+15+20*r(),vc=Math.min(100,Math.max(20,cfg.ac+12*g()));
  const m=model({vo,vl,vc,S:0,gb:10+20*r(),ga:10+15*r(),Ll:r()<0.3?12:4.5});out.push(m.need)}return out.sort((a,b)=>a-b)}
function pSq(ns,S){let lo=0,hi=ns.length;while(lo<hi){const m=(lo+hi)>>1;if(ns[m]>S)hi=m;else lo=m+1}return(ns.length-lo)/ns.length}
function resample(pts){const k=Math.cos(pts[0].lat*RAD)*111320,kl=111320,xy=pts.map(p=>({x:(p.lon-pts[0].lon)*k,y:(p.lat-pts[0].lat)*kl}));
 const out=[xy[0]];let need=10,cur=xy[0];
 for(let i=1;i<xy.length;i++){let a=cur,b=xy[i],d=Math.hypot(b.x-a.x,b.y-a.y);
  while(d>=need){const f=need/d;a={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};out.push(a);d=Math.hypot(b.x-a.x,b.y-a.y);need=10}
  need-=d;cur=b}
 return{xy:out,toLL:q=>({lat:pts[0].lat+q.y/kl,lon:pts[0].lon+q.x/k})}}
function radius(a,b,c){const A=Math.abs((b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y))/2,x=Math.hypot(b.x-c.x,b.y-c.y),y=Math.hypot(a.x-c.x,a.y-c.y),z=Math.hypot(a.x-b.x,a.y-b.y);return A<1e-6?Infinity:x*y*z/(4*A)}
function sight(R,m,smax){return Math.min(smax,R<=m/2?10:2*Math.sqrt(2*R*m-m*m))}
function fixFor(minS,p){return minS<120?'Continuous no-overtaking line, signs and reflective studs':p>=0.6?'No-overtaking line plus speed advisory; consider a short passing lane':'Advisory sign and edge reflectors; review overtaking markings'}
function analyse(pts,cfg){const rs=resample(pts),xy=rs.xy,ns=needs(cfg),segs=[];
 for(let i=0;i<xy.length;i++){const a=xy[Math.max(0,i-3)],c=xy[Math.min(xy.length-1,i+3)],R=(i<3||i>xy.length-4)?Infinity:radius(a,xy[i],c),S=sight(R,cfg.am,cfg.as);segs.push({q:xy[i],R,S,p:pSq(ns,S)})}
 const st=[];let cur=null;
 segs.forEach((s,i)=>{if(s.p>=0.25){if(!cur){cur={a:i,b:i,ps:[],minS:1e9}}cur.b=i;cur.ps.push(s.p);cur.minS=Math.min(cur.minS,s.S)}else if(cur){st.push(cur);cur=null}});
 if(cur)st.push(cur);
 const stretches=st.map(c=>{const mean=c.ps.reduce((x,y)=>x+y,0)/c.ps.length,mid=segs[(c.a+c.b)>>1].q,len=(c.b-c.a+1)*10;return{len,mean,max:Math.max(...c.ps),minS:c.minS,loc:rs.toLL(mid),fix:fixFor(c.minS,mean),score:mean*len,a:c.a,b:c.b}}).sort((x,y)=>y.score-x.score);
 return{segs,stretches,total:xy.length*10}}
function sampleRoad(){const prof=[[600,0],[200,150],[500,0],[150,-80],[400,0],[250,200],[300,0]];let x=0,y=0,h=0.3;const pts=[];
 for(const[L,R]of prof)for(let s=0;s<L;s+=5){pts.push({lat:12.8723+y/111320,lon:80.2185+x/(111320*Math.cos(12.8723*RAD))});h+=R?5/R:0;x+=5*Math.cos(h);y+=5*Math.sin(h)}return pts}
function parseTrace(t){const pts=[];if(/<trkpt/i.test(t)){(t.match(/<trkpt[^>]*>/gi)||[]).forEach(m=>{const a=/lat="([^"]+)"/i.exec(m),o=/lon="([^"]+)"/i.exec(m);if(a&&o)pts.push({lat:+a[1],lon:+o[1]})})}
 else t.split(/\r?\n/).forEach(l=>{const m=l.match(/(-?\d+\.?\d*)[,\s;]+(-?\d+\.?\d*)/);if(m&&Math.abs(+m[1])<=90&&Math.abs(+m[2])<=180)pts.push({lat:+m[1],lon:+m[2]})});return pts}
