// Every scene is a pure function of time, so it can be paused, sought and tested at any moment.
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x
export const mix=(a,b,k)=>a+(b-a)*k
export const flat=k=>k
export const inOut=k=>k<.5?4*k*k*k:1-(2-2*k)**3/2
export const out=k=>1-(1-k)**4
export const into=k=>k*k*k
// Small overshoot. Used only when paper lands or a part snaps into place.
export const land=k=>1+2.25*(k-1)**3+1.25*(k-1)**2
export const ramp=(t,a,b,ease=inOut)=>ease(clamp((t-a)/(b-a)))
// 1 while the clock is between a and b, with soft edges.
export const during=(t,a,b,edge=.28)=>Math.min(ramp(t,a,a+edge,out),1-ramp(t,b-edge,b,into))
// Piecewise path through [time, value] stops. Values are numbers or arrays of numbers.
export function track(t,stops,ease=inOut){
 if(t<=stops[0][0])return stops[0][1]
 for(let i=1;i<stops.length;i++){
  const [b,to]=stops[i],[a,from]=stops[i-1]
  if(t>b)continue
  const k=ease(clamp((t-a)/(b-a||1)))
  return Array.isArray(to)?to.map((v,j)=>mix(from[j],v,k)):mix(from,to,k)
 }
 return stops.at(-1)[1]
}
export const typed=(text,t,start,speed=15)=>[...text].slice(0,Math.max(0,Math.floor((t-start)*speed))).join('')
