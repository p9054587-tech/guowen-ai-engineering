// One rule per company. UI, dialogue, replay and exports share the same evaluation.
export const amount=(key,label,start,unit='',max=1000000,min=1,step=1)=>({key,label,start,unit,max,min,step,type:'number'})
export const choice=(key,label,list,initial=0)=>{
  const options=list.split('|')
  return {key,label,start:options[initial],options,type:'select'}
}
export const entry=(key,label,start,multi=false)=>({key,label,start,type:multi?'textarea':'text',max:multi?520:60})
export const words=(s)=>s.split(/[,，、\s]+/).map(v=>v.trim().toUpperCase()).filter(Boolean)
export const unique=(a)=>new Set(a).size===a.length
export const round=(x,p=3)=>Number(x.toFixed(p)).toString()
export const number=(x)=>Number(x).toLocaleString('zh-CN',{maximumFractionDigits:5})
export function model(n,title,question,path,method,test,fields,fix,edge,run) {
  const first=Object.fromEntries(fields.map(f=>[f.key,f.start]))
  const samples=[first,{...first,...fix},{...first,...fix,...edge}]
  return {n,id:'gw-'+String(n).padStart(2,'0'),title,question,path:path.split('|'),method,test,fields,samples,run}
}
export function report(issues,rows,draft,viz={}) {
  const problems=issues.filter(Boolean)
  return {issues:problems,rows,draft:typeof draft==='function'?draft(problems):draft,viz,ok:!problems.length}
}
export function evaluate(m,state){
  const parsed={},invalid=[]
  for(const f of m.fields){
    const value=String(state[f.key]??'').trim().normalize('NFC')
    if(f.type==='number'){
      const num=Number(value)
      if(value===''||!Number.isFinite(num)||num<f.min||num>f.max||Math.abs(Math.round(num/f.step)-num/f.step)>0.00001)invalid.push(`${f.label}需在 ${f.min} 至 ${f.max} ${f.unit} 之间${f.step===1?'，请填整数':'，最小刻度 '+f.step}`)
      parsed[f.key]=num
    }else if(f.type==='select'){
      if(!f.options.includes(value))invalid.push('请重新选择'+f.label)
      parsed[f.key]=value
    }else{
      if(!value||value.length>f.max||/[\u0000-\u0009\u000B-\u001F\u007F<>]/.test(value))invalid.push('请检查'+f.label+'，内容不能为空或包含特殊标记')
      parsed[f.key]=value
    }
  }
  if(invalid.length)return {...report(invalid,[['输入检查','需修正'],['规则执行','已暂停']],'请先修改无效字段，再生成工单。'),invalid:true}
  const r=m.run(parsed)
  return {...r,parsed}
}
export const ask=(items,done)=>items.length?'请补充确认以下事项。'+items.join('。')+'。':done
export const mismatch=(a,b)=>a.trim().toUpperCase()!==b.trim().toUpperCase()
export const no='待确认'
