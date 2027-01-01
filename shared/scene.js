import {map,W,H} from './game';
export function scene(s, particles=0, previous=null) {
  const tile=40, width=W*tile, height=H*tile;
  const terrain=map.flatMap((row,y)=>[...row].map((v,x)=>v==='#' ? `<rect x="${x*tile}" y="${y*tile}" width="40" height="40" fill="url(#rock)"/>` : '')).join('');
  const points=s.body.map(([x,y])=>[x*tile+20,y*tile+20]);
  const line=points.map(p=>p.join(',')).join(' ');
  const bandPoints=(pts,state)=>{
    const center=5;
    return pts.slice(center-1,center+2);
  };
  const band=bandPoints(points,s).map(p=>p.join(',')).join(' ');
  const oldPoints=previous?.body.map(([x,y])=>[x*tile+20,y*tile+20]);
  const animatePoints=(from)=>from ? `<animate attributeName="points" from="${from.map(p=>p.join(',')).join(' ')}" to="${from.length===points.length?line:band}" dur="0.12s" fill="freeze"/>` : '';
  const [hx,hy]=points[0];
  const eggPoint=s.egg ? [s.egg[0]*tile+20,s.egg[1]*tile+30] : null;
  const eggX=eggPoint ? eggPoint[0] : 0;
  const eggY=eggPoint ? eggPoint[1] : 0;
  let oldEgg=null;
  if(previous?.egg && eggPoint) {
    oldEgg=[previous.egg[0]*tile+20,previous.egg[1]*tile+30];
  }
  // Avoid interpolating across walls when the supporting surface changes.
  const [dx,dy]=({up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]})[s.dir];
  const heart=(x,y)=>`<path d="M ${x} ${y+12} C ${x-30} ${y-5} ${x-16} ${y-25} ${x} ${y-12} C ${x+16} ${y-25} ${x+30} ${y-5} ${x} ${y+12}Z" fill="#ef3b9e"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%">
  <defs>
    <pattern id="cave" width="120" height="40" patternUnits="userSpaceOnUse"><rect width="120" height="40" fill="#201824"/><path d="M-30 12 Q0 -1 30 12 T90 12 T150 12 M-30 32 Q0 19 30 32 T90 32 T150 32" fill="none" stroke="#17121c" stroke-width="8"/></pattern>
    <pattern id="rock" width="120" height="40" patternUnits="userSpaceOnUse"><rect width="120" height="40" fill="#573b56"/><path d="M-30 12 Q0 -1 30 12 T90 12 T150 12 M-30 32 Q0 19 30 32 T90 32 T150 32" fill="none" stroke="#493047" stroke-width="6"/><path d="M15 8 l4 3 m52 15 l4 -3" stroke="#704c69" stroke-width="2"/></pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#cave)"/>${terrain}
  <ellipse cx="420" cy="420" rx="24" ry="9" fill="#e3ca72"/>
  ${s.delivered ? '<ellipse cx="420" cy="407" rx="11" ry="15" fill="#fffaf5"/>' : ''}
  ${!s.delivered ? '<g fill="#f2e382"><rect x="600" y="275" width="18" height="12" rx="2"/><rect x="622" y="275" width="18" height="12" rx="2"/></g>' : ''}
  ${s.won ? '' : heart(620,340)}
  ${s.won ? '' : '<g fill="#ff69b5"><path d="M598 329 l3 -4 3 4 -3 4Z"/><path d="M641 350 l2 -3 2 3 -2 3Z"/><circle cx="630" cy="322" r="2"/></g>'}
  <polyline points="${line}" fill="none" stroke="#f3a1a6" stroke-width="33" stroke-linecap="round" stroke-linejoin="round">${animatePoints(oldPoints)}</polyline>
  <polyline points="${band}" fill="none" stroke="#d96a72" stroke-width="33" stroke-linecap="butt" stroke-linejoin="round">${animatePoints(oldPoints ? bandPoints(oldPoints,previous) : null)}</polyline>
  <g transform="translate(${hx} ${hy})">
    ${oldPoints ? `<animateTransform attributeName="transform" type="translate" from="${oldPoints[0].join(' ')}" to="${hx} ${hy}" dur="0.12s" fill="freeze"/>` : ''}
    <circle cx="0" cy="0" r="16" fill="#f3a1a6"/>
    <circle cx="${dx*4}" cy="${dy*4}" r="9" fill="white"/><circle cx="${dx*7}" cy="${dy*7}" r="4" fill="#22202b"/>
  </g>
  ${eggPoint ? `<ellipse cx="${eggX}" cy="${eggY}" rx="9" ry="12" fill="#fffaf5">
    ${oldEgg ? `<animate attributeName="cx" from="${oldEgg[0]}" to="${eggX}" dur="0.25s" fill="freeze"/><animate attributeName="cy" from="${oldEgg[1]}" to="${eggY}" dur="0.25s" fill="freeze"/>` : ''}
  </ellipse>` : ''}
  ${s.burst ? Array.from({length:12},(_,i)=>{
    const x=s.burst[0]*tile+20, y=s.burst[1]*tile+28;
    const tx=x+Math.cos(i*2.4)*(18+i*2), ty=y-12-Math.abs(Math.sin(i*2.4))*28;
    return `<circle cx="${tx}" cy="${ty}" r="${i%3+3}" fill="${i%2 ? '#fffaf5' : '#f3cd65'}"><animate attributeName="cx" from="${x}" to="${tx}" dur="0.5s" fill="freeze"/><animate attributeName="cy" from="${y}" to="${ty}" dur="0.5s" fill="freeze"/><animate attributeName="opacity" from="1" to="0" dur="0.7s" fill="freeze"/></circle>`;
  }).join('') : ''}
  ${s.won ? Array.from({length:24},(_,i)=>`<circle cx="${620+Math.cos(i*2.4)*(15+particles*45)}" cy="${340+Math.sin(i*2.4)*(15+particles*45)}" r="4" fill="${['#fa64b2','#f4e585','#80dfd4'][i%3]}"/>`).join('') : ''}
  </svg>`;
}
