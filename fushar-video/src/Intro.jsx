import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
export const Intro=()=>{
  const f=useCurrentFrame(),{fps}=useVideoConfig();
  const s=spring({frame:f,fps,config:{damping:12}});
  const t=interpolate(f,[25,45],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <AbsoluteFill style={{background:'#0C0A18',justifyContent:'center',alignItems:'center',fontFamily:'sans-serif',direction:'rtl'}}>
    <div style={{width:260,height:260,borderRadius:'50%',background:'#DAFF55',transform:`scale(${s})`}}/>
    <div style={{marginTop:80,color:'#F8F7FF',fontSize:110,fontWeight:900,opacity:t,transform:`translateY(${(1-t)*40}px)`}}>فشار TV</div>
  </AbsoluteFill>;
};
