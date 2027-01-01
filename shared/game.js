export const W = 18, H = 11;
// # is solid terrain; spaces are traversable.
export const map = [
  '##################',
  '#                #',
  '#   #   #        #',
  '#                #',
  '#       #        #',
  '#                #',
  '#       #    ##  ##',
  '#########    ## ##',
  '########     #   ##',
  '#########  ###   ##',
  '#########  ########',
];
export const solid = (x,y) => x<0 || y<0 || x>=W || y>=H || map[y][x]==='#';
export const dirs = {up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export function eggSurface(body,index) {
  if(index===null || !body[index]) return null;
  return body[index];
}
// Keep the egg in world coordinates and settle it after each snake step.
function settleEgg(egg,body,delivered,dx) {
  if(!egg || delivered) return {egg,eggIndex:null,carrying:false,delivered};
  const occupied=(x,y)=>body.some(([bx,by])=>bx===x && by===y);
  let [x,y]=egg;
  // Push sideways when the snake reaches the egg from the side.
  if(occupied(x,y) && dx && !solid(x+dx,y) && !occupied(x+dx,y)) x+=dx;
  // A snake moving upward into the egg can lift it onto its back.
  while(occupied(x,y)) y--;
  if(solid(x,y)) return null;
  while(!solid(x,y+1) && !occupied(x,y+1) && !(x===15 && y+1===7 && !delivered)) y++;
  const grounded=solid(x,y+1);
  const done=x===10 && y===10 && grounded;
  const index=body.findIndex(([bx,by])=>bx===x && by===y+1);
  const burst=!done && grounded && index<0;
  return {egg:done||burst?null:[x,y],burst:burst?[x,y]:null,eggIndex:done||index<0?null:index,carrying:!done && !burst && index>=0,delivered:delivered||done};
}
export function initial(randomize=true) {
  let body=[[6,3],[5,3],[4,3],[3,3],[2,3],[1,3],[1,4],[1,5],[2,5],[3,5],[4,5]];
  if(randomize) {
    for(let attempt=0;attempt<100;attempt++) {
      const candidate=[[6,3],[5,3]];
      while(candidate.length<body.length) {
        const [x,y]=candidate[candidate.length-1];
        const options=Object.values(dirs).map(([dx,dy])=>[x+dx,y+dy])
          .filter(([nx,ny])=>!solid(nx,ny) && !(nx===7 && ny===3)
            && !(nx===15 && ny===7)
            && !candidate.some(([bx,by])=>bx===nx && by===ny));
        if(!options.length) break;
        candidate.push(options[Math.floor(Math.random()*options.length)]);
      }
      if(candidate.length!==body.length) continue;
      const [ex,ey]=candidate[5];
      if(solid(ex,ey-1) || candidate.some(([x,y])=>x===ex && y===ey-1)) continue;
      body=candidate;
      break;
    }
  }
  const [ex,ey]=body[5];
  return {body, trail:[], dir:'right', queued:'right', egg:[ex,ey-1], eggIndex:5, carrying:true, delivered:false, score:0, won:false, lost:false, paused:false};
}
export function steer(s,d) {
  if (!dirs[d] || s.won) return s;
  if (s.lost) return steer(initial(),d);
  const a=dirs[s.dir], b=dirs[d];
  const reverse=a[0]===-b[0] && a[1]===-b[1];
  return {...s,queued:d,reverse,paused:false};
}
export function tick(s) {
  if(s.paused || s.won || s.lost || s.burst) return s;
  if(s.reverse){
    const [dx,dy]=dirs[s.queued];
    const trail=s.trail || [];
    const prior=trail[trail.length-1];
    const retrace=prior && prior[0][0]===s.body[0][0]+dx && prior[0][1]===s.body[0][1]+dy;
    const body=retrace ? prior : s.body.map(([x,y])=>[x+dx,y+dy]);
    if(body.some(([x,y])=>solid(x,y) || (x===15 && y===7 && !s.delivered))) return s;
    const settled=settleEgg(s.egg,body,s.delivered,dx);
    if(!settled) return s;
    return {...s,...settled,body,trail:retrace?trail.slice(0,-1):[],reverse:false,dir:s.dir,score:settled.delivered?1:0};
  }
  const [dx,dy]=dirs[s.queued], [hx,hy]=s.body[0];
  const p=[hx+dx,hy+dy];
  const goal=p[0]===15 && p[1]===8;
  const occupied=s.body.slice(0,-1).some(([x,y])=>x===p[0] && y===p[1]);
  if(solid(...p) || occupied || (p[0]===15 && p[1]===7 && !s.delivered)) return s;
  const body=[p,...s.body]; body.pop();
  const settled=settleEgg(s.egg,body,s.delivered,dx);
  if(!settled) return s;
  return {...s,...settled,body,trail:[...(s.trail || []),s.body],reverse:false,dir:s.queued,score:settled.delivered?1:0,won:goal && settled.delivered};
}
