// ASSETS 由构建脚本写入；登录由 Sites 处理。
export default {
  async fetch(request) {
    const url=new URL(request.url);
    if(url.pathname==='/api/session') {
      if(request.method!=='GET') return new Response(null,{status:405});
      const id=request.headers.get('oai-authenticated-user-id');
      const email=request.headers.get('oai-authenticated-user-email');
      let name=null;
      if(id&&email) {
        const full=request.headers.get('oai-authenticated-user-full-name');
        try {name=full&&request.headers.get('oai-authenticated-user-full-name-encoding')==='percent-encoded-utf-8'?decodeURIComponent(full):email;}
        catch {name=email;}
      }
      return Response.json({available:true,user:name},{headers:{'Cache-Control':'no-store'}});
    }
    if(!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405});
    let path;
    try {path=decodeURIComponent(url.pathname);} catch {return new Response(null,{status:400});}
    if(path==='/') path='/index.html';
    const asset=Object.hasOwn(ASSETS,path)?ASSETS[path]:null;
    if(!asset) return new Response('未找到页面',{status:404});
    const bytes=Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0));
    return new Response(request.method==='HEAD'?null:bytes,{headers:{
      'Content-Type':asset.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'
    }});
  }
};
