import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const launch=fileURLToPath(new URL('../../game/corgi-dreams-server.mjs',import.meta.url))
const game=fileURLToPath(new URL('../../game/',import.meta.url))
const child=spawn(process.execPath,[launch,'--no-browser','--port','5329'],{windowsHide:true,stdio:['ignore','pipe','pipe']})
let output=''
child.stdout.on('data',data=>{output+=data})
child.stderr.on('data',data=>{output+=data})
try{
  for(let i=0;i<100 && !output.includes('http://127.0.0.1:');i++)await new Promise(resolve=>setTimeout(resolve,50))
  const url=output.match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0]
  assert.ok(url,output)
  const index=await fetch(url).then(r=>r.text())
  assert.ok(index.includes('Corgi Dreams'))
  assert.ok(index.includes('assets/corgi-dreams.ico'))
  for(const name of await readdir(game+'assets/')){
    const response=await fetch(url+'assets/'+encodeURIComponent(name))
    assert.equal(response.status,200,name)
    assert.ok((await response.arrayBuffer()).byteLength>0,name)
  }
  assert.equal((await fetch(url+'sheep.svg')).status,200)
  assert.equal((await fetch(url+'%2e%2e%2fdevelopment/package.json')).status,403)
  const reused=spawn(process.execPath,[launch,'--no-browser','--port','5329'],{windowsHide:true,stdio:['ignore','pipe','pipe']})
  let reuse=''
  reused.stdout.on('data',data=>{reuse+=data})
  assert.equal((await once(reused,'close'))[0],0)
  assert.ok(reuse.includes('Reusing the running game.'))
  console.log('Runtime launcher, all assets, path protection and server reuse passed.')
}finally{
  if(child.exitCode===null){child.kill();await once(child,'close')}
}
