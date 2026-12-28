import {AbsoluteFill, Sequence, Img, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig, continueRender, delayRender, Easing} from 'remotion';
import {useEffect, useState} from 'react';
import P from './posters.json';

const C={bg:'#0C0A18',ink:'#F8F7FF',mute:'#C7C2E4',lime:'#DAFF55',vio:'#4B33C4',edge:'#2F2953'};
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'};

const useFonts=()=>{
  const [h]=useState(()=>delayRender('fonts'));
  useEffect(()=>{
    const f=[['Black',900],['Bold',700],['Medium',500]].map(([n,w])=>new FontFace('T',`url(${staticFile(`fonts/thmanyahsans-${n}.woff2`)})`,{weight:String(w)}));
    Promise.all(f.map(x=>x.load())).then(a=>{a.forEach(x=>document.fonts.add(x));continueRender(h)});
  },[]);
};

// kinetic words: each word springs in, staggered
const Words=({text,start=0,size=110,color=C.ink,em=[],stagger=4,weight=900})=>{
  const f=useCurrentFrame(),{fps}=useVideoConfig();
  return <div style={{display:'flex',flexWrap:'wrap',justifyContent:'center',gap:`0 ${size*0.28}px`,direction:'rtl',lineHeight:1.15}}>
    {text.split(' ').map((w,i)=>{
      const s=spring({frame:f-start-i*stagger,fps,config:{damping:13,stiffness:180}});
      return <span key={i} style={{display:'inline-block',fontSize:size,fontWeight:weight,color:em.includes(i)?C.lime:color,
        opacity:s,transform:`translateY(${(1-s)*size*0.7}px) scale(${0.7+0.3*s})`,filter:`blur(${(1-s)*8}px)`}}>{w}</span>;})}
  </div>;
};

const Grain=()=> <AbsoluteFill style={{opacity:.07,mixBlendMode:'overlay',backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`}}/>;
const Glow=({x='50%',y='40%',o=.6})=> <AbsoluteFill style={{background:`radial-gradient(60% 40% at ${x} ${y},${C.vio}${Math.round(o*255).toString(16).padStart(2,'0')},transparent 70%)`}}/>;

const Mark=({size=90})=> <svg viewBox="0 0 48 48" width={size} height={size}><g fill={C.lime}><circle cx="13.8" cy="17.3" r="11.9"/><circle cx="30.6" cy="13.9" r="11.9"/><circle cx="34.1" cy="30.4" r="11.9"/><circle cx="17.3" cy="34.1" r="11.9"/><circle cx="24" cy="24" r="10"/></g><path d="M18.3 15.1L32.1 21.9L22.2 33.7Z" fill={C.bg} stroke={C.bg} strokeWidth="2.4" strokeLinejoin="round"/></svg>;
const Brand=({size=1})=> <div style={{display:'flex',alignItems:'center',gap:16*size,direction:'rtl',color:C.ink,fontWeight:900,fontSize:56*size}}>
  <Mark size={70*size}/><span>فشار</span><span style={{fontSize:24*size,border:`2px solid ${C.lime}`,color:C.lime,borderRadius:8,padding:'0 10px',lineHeight:1.5}}>TV</span></div>;

// ===== Scene 1: HOOK (0-3s) — rapid poster flashes + punch line
const Hook=()=>{
  const f=useCurrentFrame();
  const idx=Math.floor(f/3)%P.length;
  const flash=f<54;
  const shake=f<54?Math.sin(f*2.3)*6:0;
  return <AbsoluteFill style={{background:C.bg}}>
    {flash&&<Img src={staticFile('p/'+P[(idx*7)%P.length])} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',opacity:.55,transform:`scale(${1.15+((f%3)*0.03)}) translateX(${shake}px)`,filter:'saturate(1.2)'}}/>}
    <AbsoluteFill style={{background:'linear-gradient(180deg,#0C0A18cc,#0C0A1866 45%,#0C0A18ee)'}}/>
    <AbsoluteFill style={{justifyContent:'center',alignItems:'center',padding:80}}>
      <Words text="كم منصة تدفع لها كل شهر؟" size={124} em={[1]} stagger={3}/>
      <div style={{marginTop:60,opacity:interpolate(f,[50,62],[0,1],clamp),transform:`scale(${interpolate(f,[50,62],[1.6,1],{...clamp,easing:Easing.out(Easing.back(2))})})`}}>
        <div style={{background:C.lime,color:C.bg,fontWeight:900,fontSize:76,padding:'10px 46px',borderRadius:22}}>خلّها وحدة.</div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ===== Scene 2: 3D logo reveal (3-7s)
const Logo3D=()=>{
  const f=useCurrentFrame(),{fps}=useVideoConfig();
  const s=spring({frame:f,fps,config:{damping:11}});
  const fr=String((f%60)+1).padStart(4,'0');
  return <AbsoluteFill style={{background:C.bg}}>
    <Glow y="42%" o={.75}/>
    {[0,1,2,3].map(i=>{const r=interpolate((f+i*15)%60,[0,60],[300,1400]);return <div key={i} style={{position:'absolute',left:540-r/2,top:780-r/2,width:r,height:r,borderRadius:'50%',border:`2px solid ${C.lime}`,opacity:interpolate(r,[300,1400],[.5,0])}}/>})}
    <AbsoluteFill style={{alignItems:'center',paddingTop:380}}>
      <Img src={staticFile(`logo3d/f_${fr}.png`)} style={{width:800,height:800,transform:`scale(${s})`}}/>
      <div style={{marginTop:20}}><Words text="فشار TV" start={18} size={150} em={[1]}/></div>
      <div style={{marginTop:24,opacity:interpolate(f,[40,55],[0,1],clamp)}}><Words text="ترفيهك كله في مكان واحد" start={40} size={58} color={C.mute} weight={700} stagger={3}/></div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ===== Scene 3: library marquee (7-12s)
const Library=()=>{
  const f=useCurrentFrame();
  const row=(off,dir,y,rot)=>{const list=[...P,...P];const x=(dir*f*5+off)%(list.length/2*270);
    return <div style={{position:'absolute',top:y,left:0,display:'flex',gap:20,transform:`translateX(${-x}px)`,width:'max-content'}}>
      {list.map((p,i)=><Img key={i} src={staticFile('p/'+p)} style={{width:250,height:375,borderRadius:22,objectFit:'cover',boxShadow:'0 20px 40px #000a'}}/>)}</div>};
  return <AbsoluteFill style={{background:C.bg,overflow:'hidden'}}>
    {row(0,1,700,0)}{row(2400,-1,1100,0)}{row(1200,1,1500,0)}
    <AbsoluteFill style={{background:'linear-gradient(180deg,#0C0A18 0,#0C0A18 30%,#0C0A1800 40%,#0C0A1800 85%,#0C0A18)'}}/>
    <AbsoluteFill style={{alignItems:'center',paddingTop:250,padding:'250px 70px 0'}}>
      <Words text="كل منصاتك في اشتراك واحد" size={118} em={[3,4]}/>
      <div style={{marginTop:36}}><Words text="أفلام ومسلسلات بكل مواسمها" start={22} size={56} color={C.mute} weight={700} stagger={3}/></div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ===== Scene 4/5: full-bleed image + kinetic copy
const ImgScene=({src,eb,title,em,sub,live})=>{
  const f=useCurrentFrame(),{durationInFrames:d}=useVideoConfig();
  const z=interpolate(f,[0,150],[1.18,1.0],clamp);
  return <AbsoluteFill style={{background:C.bg,overflow:'hidden'}}>
    <Img src={staticFile(src)} style={{position:'absolute',height:'100%',left:'50%',transform:`translateX(-36%) scale(${z})`,transformOrigin:'center'}}/>
    <AbsoluteFill style={{background:'linear-gradient(180deg,#0C0A18 0,#0C0A1800 30%,#0C0A1800 50%,#0C0A18ee 72%,#0C0A18)'}}/>
    <AbsoluteFill style={{justifyContent:'flex-end',alignItems:'center',padding:'0 70px 300px'}}>
      <div style={{display:'flex',alignItems:'center',gap:14,color:C.lime,fontWeight:700,fontSize:44,marginBottom:26,opacity:interpolate(f,[0,10],[0,1],clamp)}}>
        {live&&<i style={{width:18,height:18,borderRadius:'50%',background:'#FF4D6D',opacity:(f%30)<18?1:.3}}/>}{eb}</div>
      <Words text={title} start={6} size={122} em={em}/>
      <div style={{marginTop:30}}><Words text={sub} start={26} size={52} color={C.mute} weight={700} stagger={3}/></div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ===== Scene 6: offer with count-up (19-23s)
const Offer=()=>{
  const f=useCurrentFrame(),{fps}=useVideoConfig();
  const s=spring({frame:f,fps,config:{damping:12}});
  const n=Math.round(interpolate(f,[10,40],[0,99],{...clamp,easing:Easing.out(Easing.cubic)}));
  return <AbsoluteFill style={{background:C.bg}}>
    <Glow y="48%" o={.7}/>
    <AbsoluteFill style={{justifyContent:'center',alignItems:'center',padding:70}}>
      <Words text="العرض الأوفر" size={70} color={C.lime} weight={900}/>
      <div style={{marginTop:40,width:920,borderRadius:44,border:`3px solid ${C.lime}`,background:'linear-gradient(180deg,#1d1838,#120f24)',padding:'70px 60px 50px',transform:`scale(${s}) rotate(${(1-s)*-6}deg)`,boxShadow:`0 0 120px -30px ${C.lime}`}}>
        <div style={{textAlign:'center',color:C.ink,fontWeight:900,fontSize:84}}>سنة + 3 أشهر</div>
        <div style={{display:'flex',justifyContent:'center',alignItems:'flex-start',gap:14,direction:'ltr',marginTop:10}}>
          <span style={{fontSize:300,fontWeight:900,color:C.ink,lineHeight:.9,letterSpacing:-8}}>{n}</span>
          <span style={{fontSize:64,fontWeight:900,color:C.lime,marginTop:34,direction:'rtl'}}>ر.س</span></div>
        <div style={{marginTop:30,paddingTop:26,borderTop:`1px solid ${C.edge}`,display:'flex',justifyContent:'space-between',direction:'rtl',color:C.mute,fontSize:40,fontWeight:700,opacity:interpolate(f,[40,55],[0,1],clamp)}}>
          <span>يطلع الشهر بـ <b style={{color:C.ink}}>6.6 ر.س</b></span><span>دفعة وحدة</span></div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ===== Scene 7: CTA (23-25s)
const CTA=()=>{
  const f=useCurrentFrame(),{fps}=useVideoConfig();
  const s=spring({frame:f,fps,config:{damping:10}});
  const pulse=1+Math.sin(f/5)*0.03;
  return <AbsoluteFill style={{background:C.bg}}>
    <Glow y="45%" o={.8}/>
    <AbsoluteFill style={{justifyContent:'center',alignItems:'center',gap:60}}>
      <div style={{transform:`scale(${s*1.4})`}}><Brand/></div>
      <Words text="جاهز للسهرة؟" start={6} size={110}/>
      <div style={{transform:`scale(${pulse*spring({frame:f-14,fps})})`,background:C.lime,color:C.bg,fontWeight:900,fontSize:64,padding:'22px 100px',borderRadius:999}}>اشترك الآن</div>
      <div style={{color:C.mute,fontSize:40,fontWeight:700,opacity:interpolate(f,[24,36],[0,1],clamp)}}>تسليم إلكتروني · كل الأجهزة</div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// crossfade wrapper
const Fade=({children,dur})=>{const f=useCurrentFrame();return <AbsoluteFill style={{opacity:interpolate(f,[0,6,dur-6,dur],[0,1,1,0],clamp)}}>{children}</AbsoluteFill>};

export const Ad=()=>{
  useFonts();
  const S=[[0,90,<Hook/>],[90,120,<Logo3D/>],[210,150,<Library/>],
    [360,120,<ImgScene src="ai/stadium.png" eb="مباشر" live title="المباريات لحظة بلحظة" em={[1,2]} sub="الدوريات الكبرى ضمن كل الباقات"/>],
    [480,90,<ImgScene src="ai/tv.png" eb="شاشة وحدة لكل اشتراك" title="على تلفزيونك وجوالك" em={[1]} sub="على كل أجهزتك الذكية"/>],
    [570,120,<Offer/>],[690,60,<CTA/>]];
  return <AbsoluteFill style={{background:C.bg,fontFamily:'T, sans-serif'}}>
    {S.map(([from,dur,el],i)=><Sequence key={i} from={from} durationInFrames={dur}><Fade dur={dur}>{el}</Fade></Sequence>)}
    <Grain/>
  </AbsoluteFill>;
};
