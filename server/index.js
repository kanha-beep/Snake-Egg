import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

const app=express();
app.use(cors());
app.use(express.json({limit:'8kb'}));
const Score=mongoose.model('Score',new mongoose.Schema({
  name:{type:String,required:true,maxlength:24},
  eggs:{type:Number,required:true,min:0,max:1},
  won:{type:Boolean,required:true}
},{timestamps:true}));
app.get('/api/scores',async (_req,res)=>{
  try{res.json(await Score.find().sort({won:-1,eggs:-1,createdAt:1}).limit(20).select('name eggs won createdAt -_id'));}
  catch{res.status(503).json({error:'Database unavailable'});}
});
app.post('/api/scores',async (req,res)=>{
  const {name,eggs,won}=req.body || {};
  if(typeof name!=='string' || !name.trim() || name.trim().length>24 || !Number.isInteger(eggs) || eggs<0 || eggs>1 || typeof won!=='boolean' || (won && eggs!==1))
    return res.status(400).json({error:'Invalid score'});
  try{await Score.create({name:name.trim(),eggs,won});res.status(201).json({ok:true});}
  catch{res.status(503).json({error:'Database unavailable'});}
});
try{
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/heart_snake');
  app.listen(process.env.PORT || 5000, '0.0.0.0',()=>console.log('Score API listening'));
}catch(e){console.error('MongoDB connection failed:',e.message);process.exit(1);}
