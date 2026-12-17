import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { readFile, realpath, stat } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { extname, resolve, sep } from 'node:path'

const root=fileURLToPath(new URL('./',import.meta.url))
const fingerprint=createHash('sha256').update(resolve(root).toLowerCase()).digest('hex')
const host='127.0.0.1'
const noBrowser=process.argv.includes('--no-browser')
const at=process.argv.indexOf('--port')
const first=at<0?5173:Number(process.argv[at+1])
if(!Number.isInteger(first)||first<1024||first>65525)throw Error('Choose a port from 1024 through 65525')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2','.mp3':'audio/mpeg','.txt':'text/plain; charset=utf-8'}
function open(url){
  console.log('Corgi Dreams  '+url)
  if(noBrowser)return
  const browser=spawn('explorer.exe',[url],{windowsHide:true,detached:true,stdio:'ignore'})
  browser.on('error',()=>console.log('Open the address above in your browser.'))
  browser.unref()
}
async function launch(){
  const allowed=await realpath(root)
  await stat(resolve(allowed,'index.html'))
  for(let port=first;port<first+10;port++){
    const url='http://'+host+':'+port+'/'
    try{
      const response=await fetch(url+'__corgi_dreams',{signal:AbortSignal.timeout(800)})
      if(response.ok && await response.text()===fingerprint){
        console.log('Reusing the running game.')
        open(url)
        return
      }
      continue
    }catch(error){if(error.cause?.code!=='ECONNREFUSED')continue}
    const server=createServer(async(req,res)=>{
      try{
        const path=decodeURIComponent(new URL(req.url,url).pathname)
        if(path==='/__corgi_dreams'){res.writeHead(200,{'Content-Type':'text/plain'});res.end(fingerprint);return}
        const file=await realpath(resolve(allowed,'.'+(path==='/'?'/index.html':path)))
        if(!file.startsWith(allowed+sep)){res.writeHead(403);res.end();return}
        const data=await readFile(file)
        res.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream','Cache-Control':'no-cache'})
        res.end(req.method==='HEAD'?undefined:data)
      }catch(error){
        res.writeHead(error instanceof URIError?400:404)
        res.end('File unavailable')
      }
    })
    try{
      await new Promise((accept,reject)=>{
        server.once('error',reject)
        server.listen(port,host,accept)
      })
    }catch(error){if(error.code==='EADDRINUSE')continue;throw error}
    console.log('Keep this window open while playing. Press Ctrl+C to stop the server.')
    open(url)
    return
  }
  throw Error('No available local game port.')
}
launch().catch(error=>{console.error(error.message);process.exitCode=1})
