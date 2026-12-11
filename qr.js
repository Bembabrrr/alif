'use strict';
/* QR code (mode octet, correction M, versions 1 à 10), dessiné hors ligne */
function qrMatrix(text){
  const ECM=[0,10,16,26,18,24,16,18,22,22,26],NBM=[0,1,1,1,2,2,4,4,4,5,5];
  const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z};
  const rsDiv=d=>{const r=new Array(d).fill(0);r[d-1]=1;let root=1;for(let i=0;i<d;i++){for(let j=0;j<d;j++){r[j]=mul(r[j],root);if(j+1<d)r[j]^=r[j+1]}root=mul(root,2)}return r};
  const rsRem=(data,dv)=>{const r=dv.map(()=>0);for(const b of data){const f=b^r.shift();r.push(0);dv.forEach((c,i)=>r[i]^=mul(c,f))}return r};
  const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
  const dcw=v=>Math.floor(raw(v)/8)-ECM[v]*NBM[v];
  const bytes=[...new TextEncoder().encode(text)];let v=1;for(;v<=10;v++)if(4+(v<10?8:16)+bytes.length*8<=dcw(v)*8)break;if(v>10)return null;
  const bits=[],put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push((x>>>i)&1)};put(4,4);put(bytes.length,v<10?8:16);bytes.forEach(b=>put(b,8));
  const cap=dcw(v)*8;put(0,Math.min(4,cap-bits.length));put(0,(8-bits.length%8)%8);for(let p=0xEC;bits.length<cap;p^=0xEC^0x11)put(p,8);
  const data=[];for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=(b<<1)|bits[i+j];data.push(b)}
  const nb=NBM[v],ec=ECM[v],rw=Math.floor(raw(v)/8),nsb=nb-rw%nb,sbl=Math.floor(rw/nb),dv=rsDiv(ec),blocks=[];
  for(let i=0,k=0;i<nb;i++){const dl=sbl-ec+(i<nsb?0:1),d=data.slice(k,k+dl);k+=dl;const e=rsRem(d,dv);if(i<nsb)d.push(0);blocks.push(d.concat(e))}
  const all=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==sbl-ec||j>=nsb)all.push(b[i])});
  const N=v*4+17,M=[],F=[];for(let y=0;y<N;y++){M.push(new Array(N).fill(false));F.push(new Array(N).fill(false))}
  const set=(x,y,d)=>{M[y][x]=d;F[y][x]=true};
  for(let i=0;i<N;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  const finder=(x,y)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),xx=x+dx,yy=y+dy;if(xx>=0&&xx<N&&yy>=0&&yy<N)set(xx,yy,d!==2&&d!==4)}};
  finder(3,3);finder(N-4,3);finder(3,N-4);
  if(v>1){const n=Math.floor(v/7)+2,step=Math.ceil((v*4+4)/(n*2-2))*2,al=[6];for(let p=N-7;al.length<n;p-=step)al.splice(1,0,p);
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){if((i===0&&j===0)||(i===0&&j===n-1)||(i===n-1&&j===0))continue;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(al[i]+dx,al[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}}
  const fmt=m=>{const d=m;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412,g=i=>((b>>>i)&1)===1;
    for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
    for(let i=0;i<8;i++)set(N-1-i,8,g(i));for(let i=8;i<15;i++)set(8,N-15+i,g(i));set(8,N-8,true)};
  fmt(0);
  if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(v<<12)|r;for(let i=0;i<18;i++){const t=((b>>>i)&1)===1,a=N-11+i%3,c=Math.floor(i/3);set(a,c,t);set(c,a,t)}}
  let i=0;for(let r=N-1;r>=1;r-=2){if(r===6)r=5;for(let vt=0;vt<N;vt++)for(let j=0;j<2;j++){const x=r-j,up=((r+1)&2)===0,y=up?N-1-vt:vt;if(!F[y][x]&&i<all.length*8){M[y][x]=((all[i>>>3]>>>(7-(i&7)))&1)===1;i++}}}
  const mask=m=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(F[y][x])continue;const inv=[(x+y)%2===0,y%2===0,x%3===0,(x+y)%3===0,(Math.floor(x/3)+Math.floor(y/2))%2===0,x*y%2+x*y%3===0,(x*y%2+x*y%3)%2===0,((x+y)%2+x*y%3)%2===0][m];if(inv)M[y][x]=!M[y][x]}};
  const pen=()=>{let p=0;const line=get=>{let run=1,s='';for(let k=0;k<N;k++){const c=get(k);s+=c?'1':'0';if(k>0){if(c===get(k-1)){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}p+=40*(s.match(/(?=10111010000|00001011101)/g)||[]).length};
    for(let y=0;y<N;y++)line(k=>M[y][k]);for(let x=0;x<N;x++)line(k=>M[k][x]);
    let dark=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(M[y][x])dark++;if(x<N-1&&y<N-1){const c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}}
    return p+Math.floor(Math.abs(dark*20-N*N*10)/(N*N))*10};
  let best=0,bp=1e9;for(let m=0;m<8;m++){mask(m);fmt(m);const p=pen();if(p<bp){bp=p;best=m}mask(m)}
  mask(best);fmt(best);return M}
function qrUrl(text){const M=qrMatrix(text);if(!M)return '';const s=8,q=4,N=M.length,c=document.createElement('canvas');c.width=c.height=(N+2*q)*s;const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(M[y][x])g.fillRect((x+q)*s,(y+q)*s,s,s);return c.toDataURL('image/png')}
