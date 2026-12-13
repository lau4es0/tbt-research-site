// Run with node artwork/illustrations.mjs. All geometry is deterministic.
// The model plates use the same pigment pairs as the page, read from its CSS.
import {readFileSync,writeFileSync} from 'node:fs';
const css=readFileSync(new URL('../src/styles/global.css',import.meta.url),'utf8');
const colors=Object.fromEntries([...css.matchAll(/--color-([a-z-]+): (#[0-9a-f]+);/g)].map(m=>[m[1],m[2]]));
const ink=colors['ink-muted'], paper=colors.vellum, soft=c=>colors[c+'-soft'];
let seed=417;
const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const {sin,cos,PI,hypot}=Math, round=x=>+x.toFixed(1);
const path=(d,stroke,fill='none',width=1.5,extra='')=>`<path d="${d}" stroke="${stroke}" fill="${fill}" stroke-width="${width}" ${extra}/>`;
const oval=(x,y,a,b,fill,stroke='none',w=1,more='')=>`<ellipse cx="${round(x)}" cy="${round(y)}" rx="${round(a)}" ry="${round(b)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${more}/>`;
const dot=(x,y,r,c)=>oval(x,y,r,r,c);
const group=(x,y,body,rot=0,k=1)=>`<g transform="translate(${round(x)} ${round(y)}) rotate(${round(rot)}) scale(${k})">${body}</g>`;
const fade=(o,s)=>`<g opacity="${o}">${s}</g>`;
function contour(points) {
  const mid=i=>points[i].map((a,k)=>round((a+points[(i+1)%points.length][k])/2)).join(' ');
  return 'M'+mid(points.length-1)+points.map((p,i)=>'Q'+p.map(round).join(' ')+' '+mid(i)).join('')+'Z';
}
function blob(r,n=14,j=.2) {
  return contour(Array.from({length:n},(_,i)=>{
    const a=2*PI*i/n, R=r*(1+j*(rand()-.5));
    return [R*cos(a),R*sin(a)];
  }));
}
function field(n,r,c) {
  return fade(.58,repeat(n,()=>{const a=rand()*2*PI,R=r*Math.sqrt(rand());return dot(cos(a)*R,sin(a)*R,.45+rand()*.86,c)}));
}
// Line and wash, with crescents in the shadow of the cell membrane.
function cell(t,r,immune=false) {
  const c=colors[t], d=blob(r,immune?44:17,immune?.14:.24);
  const N=immune?.68:.45;
  return path(d,c,soft(t),1.7)+
    fade(.13,path(`M${-.91*r} ${.23*r} Q0 ${1.29*r} ${.92*r} ${-.1*r} Q${.77*r} ${.9*r} 0 ${.96*r} Q${-.78*r} ${.95*r} ${-.91*r} ${.23*r}`,'none',c))+
    (immune?repeat(64,i=>group(0,0,path(`M0 ${-r+3}q-3 -3 1 ${-6-rand()*5}`,c,'none',1.3),i*360/64)):'')+
    field(Math.round(r*.91),r*.87,c)+
    group(-r*.079,-r*.03,path(blob(r*N),c,paper,1.4)+fade(.33,oval(0,1,r*N*.93,r*N*.93,c))+field(Math.round(.45*r),r*N*.83,c)+dot(-r*.145,r*.11,r*.113,c))+
    repeat(Math.floor(r/15),i=>group(0,0,path(`M-7 ${r*.78}q7 4 14 0q-7 -6 -14 0Z`,c,soft(t),1.15),i*360/Math.floor(r/15)+12));
}
// Irregular cell boundaries in a histological section, clipped by neighbours.
function tissue(radius,step,type) {
  const sites=[];
  for(let j=-8;j<=8;j++) for(let i=-8;i<=8;i++){
    const x=(i+.5*(j%2)+(rand()-.5)*.42)*step,y=(j+(rand()-.5)*.44)*step*.878;
    sites.push([x,y]);
  }
  return sites.map(([x,y])=>{
    const d=hypot(x,y)/radius;
    if(d>1+.045*sin(x*.1) || type==='crpc' && d<.22) return '';
    let poly=[[-step,-step],[step,-step],[step,step],[-step,step]];
    for(const [a,b] of sites){
      const dx=a-x,dy=b-y,h=(dx*dx+dy*dy)*.5;
      if(!h||h>step*step*2) continue;
      const side=([u,v])=>u*dx+v*dy-h;
      poly=poly.flatMap((p,i)=>{
        let q=poly[(i+1)%poly.length],u=side(p),v=side(q),out=u<=0?[p]:[];
        if((u>0)!==(v>0))out.push(p.map((k,j)=>k+(q[j]-k)*u/(u-v)));
        return out;
      });
    }
    const t=type==='graft'?(d<.55?'clay':'ochre'):type==='tnbc'?(d<.35?'plum':d<.66?'ochre':'teal'):d<.53?'ochre':'sage';
    const c=colors[t],shape=contour(poly),r=step*(.14+.067*rand());
    return group(x,y,path(shape,c,soft(t),1.25)+fade(round(.1+.24*(y/radius+1)/2),path(shape,'none',c))+
      group(1.2*rand(),rand()-1,oval(0,0,r*1.25,r,c)+dot(-r*.36,-r*.1,r*.32,soft(t)),rand()*180)+
      dot(-r*1.5,r*1.22,.85,c));
  }).join('');
}
// Large, static shapes are cached as images. Moving parts and the live
// circular view are shared by the two instances in ModelArt.astro.
function spheroid(id) {
  const body=group(213,170,tissue(116,20,id));
  if(id==='tnbc') return body;
  return body+group(213,170,path(blob(31),colors.ochre,soft('ochre'),1.4)+field(22,24,colors.ochre));
}
function lymphocyte(){
  return group(135,174,cell('clay',70,true))+group(314,167,cell('plum',98));
}
function glia(){
  const c=colors.plum;
  function branch(x,y,a,len,w,level) {
    let art='',p=x,q=y;
    for(let i=0;i<5;i++) {
      a+=(rand()-.5)*.67;
      const u=p+len*cos(a)*.21,v=q+len*sin(a)*.21;
      art+=path(`M${round(p)} ${round(q)}L${round(u)} ${round(v)}`,c,'none',round(w*(1-i*.1)));
      if(i===2 && level>0) art+=branch(u,v,a+(rand()>.5?1:-1)*.85,len*.5,w*.38,level-1);
      p=u;q=v;
    }
    if(level>0)art+=branch(p,q,a+.51,len*.62,w*.55,level-1)+branch(p,q,a-.42,len*.69,w*.54,level-1);
    else art+=dot(p,q,1+rand()*1.35,c);
    return art;
  }
  return group(218,166,repeat(10,i=>{
    const a=i*PI/5;
    return branch(0,0,a,50+22*Math.abs(cos(a)),8,3);
  })+cell('plum',33));
}
function vessel(){
  // The two rows face each other across the lumen. The larger ochre cell
  // breaks the alignment of its neighbours.
  return repeat(2,j=>group(54,j?230:110,
    repeat(5,i=>{
      const sen=i===3&&!j, c=sen?colors.ochre:colors.teal;
      const profile = sen
        ? 'M0 -4Q16 -29 39 -26T71 -1Q63 23 36 26T0 -4Z'
        : 'M0 -4Q21 -22 44 -17Q65 -13 71 -1Q49 12 26 11Q4 9 0 -4Z';
      return group(i*68,0,path(profile,c,soft(sen?'ochre':'teal'),1.5)+
        oval(34,-2,sen?16:12,sen?10:5.5,c)+oval(32,-3,3,2.1,paper,'none',0,'opacity=".58"')+
        repeat(7,()=>dot(15+rand()*36,(rand()-.55)*(sen?40:19),.74,c)));
    })+path(j?'M-2 28Q45 27 112 29T343 26':'M-2 -29Q55 -33 129 -30T343 -32',colors.teal,'none',1.35)));
}
function graft(){
  const c=colors.clay;
  return group(228,165,
    path('M-126 -9C-149 -75 -53 -109 23 -86S145 -26 113 43S-44 120 -101 66Q-133 44 -126 -9Z',c,soft('clay'),2)+
    group(-7,2,tissue(84,23,'graft'),8,.86)+
    path('M-167 117H165',ink,'none',4)+
    repeat(20,i=>path(`M${-152+16*i} 126v${i%5===0?14:7}`,ink,'none',1.4)));
}
const plates={tnbc:spheroid('tnbc'),crpc:spheroid('crpc'),tcell:lymphocyte(),microglia:glia(),endothelium:vessel(),xenograft:graft()};
for(const [id,body] of Object.entries(plates)){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 340" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  writeFileSync(new URL('../public/img/models/'+id+'.svg',import.meta.url),svg);
}
