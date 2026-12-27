export function percent(total:number,done:number){return total<=0?0:Math.min(100,Math.max(0,Math.round(done*100/total)))}
export function label(total:number,done:number){return total<=0?'暂无场景':done>=total?'全部完成':done+'/'+total+' 已练'}
