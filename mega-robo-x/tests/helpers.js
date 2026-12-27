import {game,step,answer,startStage} from '../src/game.js'
import {seeded} from '../src/math.js'
export function start(id='ice'){
  const g=game(undefined,seeded(75))
  startStage(g,id)
  return g
}
export function solve(g){
  const q=g.math.question
  answer(g,q.choices.indexOf(q.result))
}
export const tap=(g,key)=>step(g,{[key]:true,pressed:{[key]:true}})
