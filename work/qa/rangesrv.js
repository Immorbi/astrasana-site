const http=require('http'),fs=require('fs'),path=require('path');const root=process.argv[2],port=+process.argv[3];
const T={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4','.webm':'video/webm','.glb':'model/gltf-binary','.json':'application/json','.woff2':'font/woff2'};
http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.stat(f,(e,st)=>{if(e){r.writeHead(404);return r.end();}
const ct=T[path.extname(f)]||'application/octet-stream',rg=q.headers.range;
if(rg){const m=/bytes=(\d*)-(\d*)/.exec(rg);let s=m[1]?+m[1]:0,en=m[2]?+m[2]:st.size-1;r.writeHead(206,{'Content-Type':ct,'Content-Range':`bytes ${s}-${en}/${st.size}`,'Accept-Ranges':'bytes','Content-Length':en-s+1});fs.createReadStream(f,{start:s,end:en}).pipe(r);}
else{r.writeHead(200,{'Content-Type':ct,'Content-Length':st.size,'Accept-Ranges':'bytes'});fs.createReadStream(f).pipe(r);}});}).listen(port);
