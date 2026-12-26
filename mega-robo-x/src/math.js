import {counts} from './level.js'
export function seeded(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
export function problem({limit,mixed},rng=Math.random){
  const int=n=>Math.floor(rng()*n)
  const minus=mixed && rng()<.5
  const total=minus?1+int(limit):2+int(limit-1)
  const part=1+int(minus?total:total-1)
  const a=minus?total:total-part, b=part, result=minus?total-part:total
  const pool=Array.from({length:limit+1},(_,k)=>k).filter(k=>k!==result)
  const choices=[]
  for(let k=0;k<3;k++) choices.push(pool.splice(int(pool.length),1)[0])
  choices.splice(int(4),0,result)
  return {a,b,op:minus?'-':'+',result,choices}
}
export function balls({a,b,op}){
  return Array.from({length:op==='+'?a+b:a},(_,i)=>({
    group:op==='+' && i>=a?1:0, crossed:op==='-' && i>=a-b
  }))
}
export function quiz(kind,settings,rng){
  return {kind,total:counts[kind],done:0,question:problem(settings,rng),wrong:[],help:false}
}
export function attempt(q,index,settings,rng){
  if(q.question.choices[index]!==q.question.result){
    if(!q.wrong.includes(index)) q.wrong.push(index)
    q.help=true
    return 'retry'
  }
  if(++q.done===q.total) return 'done'
  q.question=problem(settings,rng)
  q.help=false
  q.wrong=[]
  return 'next'
}
