// Cycle-level educational reconstruction of Digital_proj.circ (Logisim-evolution 4.1.0).
export const STATES=["Initialize","Check i < N","Load ADATA","Update sum / FIFO","Capture average","Write RAM","Increment i","Done"];
export const SIGNALS=[["iclr","sumclr"],[],["adata"],["sum","fifosh"],["avg"],["wram"],["iinc"],["done"]];
export const byte=n=>Math.max(0,Math.min(255,Math.trunc(Number(n)||0)));
export const binary=(n,w=8)=>Number(n).toString(2).padStart(w,"0");
export function nextState(s,it){
 const a=(s>>2)&1,b=(s>>1)&1,c=s&1,n=Number(!it);
 const d2=(a&!b)|(b&c)|(c&n);
 const d1=(!c&b&!a)|(!b&c)|(c&a);
 const d0=(b&a)|!c|(!b&!a&n);
 return (d2<<2)|(d1<<1)|d0;
}
export class Machine{
 constructor(data=[8,8,8,8]){this.load(data);}
 load(data){if(!Array.isArray(data)||data.length>255||data.some(x=>!Number.isInteger(x)||x<0||x>255))throw Error("Use 0–255 unsigned integer samples, maximum 255 samples.");this.rom=[...data];this.reset();}
 reset(){this.s=0;this.i=0;this.adata=0;this.sum=0;this.avg=0;this.fifo=Array(8).fill(0);this.ram=Array(this.rom.length).fill(null);this.cycle=0;this.trace=[];this.last="Ready";return this;}
 get done(){return this.s===7;}
 get it(){return this.i<this.rom.length;}
 get signals(){return SIGNALS[this.s];}
 tick(){
  if(this.done)return false;
  const s=this.s,it=this.it;let detail="";
  switch(s){
  case 0:this.i=0;this.sum=0;this.fifo.fill(0);detail="Clear counter, accumulator and FIFO";break;
  case 1:detail=it?"Comparator: i < N":"Comparator: i ≥ N";break;
  case 2:this.adata=this.rom[this.i];detail="ADATA ← ROM["+this.i+"] = "+this.adata;break;
  case 3:{const old=this.fifo.shift(),prev=this.sum;this.fifo.push(this.adata);this.sum=prev+this.adata-old;detail=prev+" + "+this.adata+" − "+old+" = "+this.sum;break;}
  case 4:this.avg=this.sum>>>3;detail="Ravg ← "+this.sum+" >> 3 = "+this.avg;break;
  case 5:this.ram[this.i]=this.avg;detail="RAM["+this.i+"] ← "+this.avg;break;
  case 6:this.i++;detail="i ← "+this.i;break;
  }
  this.s=nextState(s,it);this.cycle++;this.last=detail;
  this.trace.push({cycle:this.cycle,state:s,next:this.s,i:this.i,sum:this.sum,avg:this.avg,signals:SIGNALS[s],detail});return true;
 }
 run(){let cap=1540;while(!this.done&&cap-->0)this.tick();if(!this.done)throw Error("Cycle limit exceeded");return this.ram;}
}
export function reference(data){return data.map((_,i)=>Math.floor(data.slice(Math.max(0,i-7),i+1).reduce((a,b)=>a+b,0)/8));}
export function tests(){
 const vectors=[["Original ROM",[8,8,8,8],[1,2,3,4]],["Empty input",[],[]],["One sample",[255],[31]],["All zeros",Array(12).fill(0)],["Constant",Array(16).fill(8)],["Maximum accumulator",Array(16).fill(255)],["Alternating",Array.from({length:20},(_,i)=>i%2?100:0)],["FIFO replacement",[8,16,24,32,40,48,56,64,72],[1,3,6,10,15,21,28,36,44]],["Integer truncation",[1,2,3,4,5,6,7,8]],["255-address boundary",Array.from({length:255},(_,i)=>i)],["Deterministic pseudo-random",Array.from({length:143},(_,i)=>(i*73+19)%256)]];
 const out=vectors.map(([name,data,expected=reference(data)])=>{const m=new Machine(data);const actual=m.run();return {name,pass:JSON.stringify(actual)===JSON.stringify(expected)&&m.cycle===6*data.length+2&&m.i===data.length&&m.trace.every(t=>t.sum>=0&&t.sum<=2040),expected:expected.slice(-4).join(", ")||"empty",actual:actual.slice(-4).join(", ")||"empty",cycles:m.cycle};});
 const m=new Machine([255,17]);m.tick();m.tick();m.tick();m.reset();out.push({name:"Reset / restart",pass:m.cycle===0&&m.i===0&&m.sum===0&&m.fifo.every(x=>x===0)&&JSON.stringify(m.run())===JSON.stringify([31,34]),expected:"31, 34",actual:m.ram.join(", "),cycles:m.cycle});
 const table=Array.from({length:8},(_,s)=>[nextState(s,true),nextState(s,false)]);out.push({name:"FSM reachable transition checks",pass:JSON.stringify(table.map(x=>x[0]))===JSON.stringify([1,2,3,4,5,6,1,7])&&table[1][1]===7&&table[7][1]===7,expected:"0→1→2→3→4→5→6→1; 1→7",actual:table.map(x=>x[0]).join(", "),cycles:0});
 return out;
}
