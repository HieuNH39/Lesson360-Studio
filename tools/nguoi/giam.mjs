import { MeshoptSimplifier as S } from 'meshoptimizer';import fs from 'fs';
await S.ready;const [,,inp,out,ti,er]=process.argv;const b=fs.readFileSync(inp);const n=b.readUInt32LE(0),m=b.readUInt32LE(4);
const P=new Float32Array(b.buffer.slice(b.byteOffset+8,b.byteOffset+8+n*12)),A=new Float32Array(b.buffer.slice(b.byteOffset+8+n*12,b.byteOffset+8+n*32)),I=new Uint32Array(b.buffer.slice(b.byteOffset+8+n*32,b.byteOffset+8+n*32+m*12));
const [r,e]=S.simplifyWithAttributes(I,P,3,A,5,[.25,.25,.25,.35,.35],null,Math.floor(I.length/3*(+ti))*3,+er,['LockBorder']);
fs.writeFileSync(out,Buffer.from(r.buffer,r.byteOffset,r.byteLength));
