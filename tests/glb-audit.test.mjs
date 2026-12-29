import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
function parseGLB(path) {
 const b=readFileSync(new URL(path,import.meta.url));
 assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);
 assert.equal(b.readUInt32LE(8),b.length);
 const size=b.readUInt32LE(12); assert.equal(b.toString('ascii',16,20),'JSON');
 const j=JSON.parse(b.toString('utf8',20,20+size));const offset=20+size;
 assert.equal(b.toString('ascii',offset+4,offset+7),'BIN');
 const bin=b.readUInt32LE(offset);assert.equal(offset+8+bin,b.length);
 assert.ok(j.buffers[0].byteLength<=bin);
 for(const a of j.accessors ?? []) if(a.bufferView!==undefined) assert.ok(j.bufferViews[a.bufferView]);
 for(const v of j.bufferViews ?? []) assert.ok((v.byteOffset??0)+v.byteLength<=j.buffers[v.buffer].byteLength);
 for(const n of j.nodes ?? []) if(n.mesh!==undefined) assert.ok(j.meshes[n.mesh]);
 assert.ok(j.meshes.length>0);
 return j;
}

for (const id of ['crimp','buckle','breakaway','snaphook','swivel','keyring','plasticclip'])
 test('GLB : '+id,()=>{const j=parseGLB('../hardware-master/export/'+id+'.glb');const names=j.nodes.map(n=>n.name);
 if(id==='breakaway') assert.ok(names.some(n=>n.includes('HALF_A'))&&names.some(n=>n.includes('HALF_B')));
 else assert.ok(names.some(n=>n.startsWith('ANCHOR_BOTTOM')));
 });
