const upstream=()=> (process.env.SCORE_API_URL || 'http://127.0.0.1:5000')+'/api/scores';
async function forward(options){
  try{
    const r=await fetch(upstream(),{...options,cache:'no-store'});
    return new Response(await r.text(),{status:r.status,headers:{'Content-Type':'application/json'}});
  }catch{return Response.json({error:'Score service unavailable'},{status:503});}
}
export async function GET(){return forward();}
export async function POST(req){
  return forward({method:'POST',headers:{'Content-Type':'application/json'},body:await req.text()});
}
