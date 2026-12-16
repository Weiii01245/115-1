'use strict';
const http = require('node:http');
const fs = require('node:fs/promises');
const {createReadStream} = require('node:fs');
const {pipeline} = require('node:stream/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const os = require('node:os');
const root = __dirname;
const port = Number(process.env.PORT || 4173);
const rooms = new Map();
const lifetime = 4 * 60 * 60 * 1000;
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.pdf':'application/pdf','.otf':'font/otf'};

function json(response, status, data) {
  response.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  response.end(JSON.stringify(data));
}
async function body(request) {
  let result = '';
  for await (const chunk of request) {
    result += chunk;
    if (Buffer.byteLength(result) > 64000) throw Error('Body too large');
  }
  return JSON.parse(result || '{}');
}
function addresses() {
  const values = new Set(['127.0.0.1']);
  for (const network of Object.values(os.networkInterfaces())) {
    for (const address of network || []) {
      if (address.family === 'IPv4' && !address.internal) values.add(address.address);
    }
  }
  return [...values].map(address => 'http://' + address + ':' + port);
}
function getRoom(code) {
  const room = rooms.get(code);
  if (room && Date.now() - room.created < lifetime) return room;
  rooms.delete(code);
  return null;
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const endpoint = url.pathname;
    if (endpoint === '/api/session' && request.method === 'POST') {
      for (const [code, room] of rooms) if (Date.now() - room.created >= lifetime) rooms.delete(code);
      if (rooms.size >= 100) return json(response, 503, {error:'Session limit'});
      let code;
      do { code = crypto.randomBytes(3).toString('hex').toUpperCase(); } while (rooms.has(code));
      const room = {code, owner:crypto.randomBytes(24).toString('hex'), viewers:new Set(), created:Date.now(), lastSeen:0, items:[]};
      rooms.set(code, room);
      return json(response, 201, {code, owner:room.owner, links:addresses().map(base => base + '/phone.html?code=' + code)});
    }
    if (endpoint === '/api/pair' && request.method === 'POST') {
      const data = await body(request);
      const room = getRoom(String(data.code || '').toUpperCase());
      if (!room) return json(response, 404, {error:'Pairing code not found'});
      const token = crypto.randomBytes(24).toString('hex');
      room.viewers.add(token);
      room.lastSeen = Date.now();
      return json(response, 200, {code:room.code, viewer:token});
    }
    if (endpoint === '/api/messages' && request.method === 'GET') {
      const room = getRoom(url.searchParams.get('code'));
      if (!room || !room.viewers.has(request.headers['x-viewer-token'])) return json(response, 403, {error:'Pair again'});
      room.lastSeen = Date.now();
      return json(response, 200, {items:room.items});
    }
    if (endpoint === '/api/status' && request.method === 'GET') {
      const room = getRoom(url.searchParams.get('code'));
      if (!room || room.owner !== request.headers['x-owner-token']) return json(response, 403, {error:'Pair again'});
      return json(response, 200, {connected:Date.now()-room.lastSeen < 12000});
    }
    if (endpoint === '/api/messages' && request.method === 'POST') {
      const data = await body(request);
      const room = getRoom(data.code);
      if (!room || room.owner !== request.headers['x-owner-token']) return json(response, 403, {error:'Pair again'});
      if (!Array.isArray(data.items)) return json(response, 400, {error:'Invalid items'});
      room.items = data.items.slice(0,30).map(item => ({
        id:String(item.id || '').slice(0,40), topic:String(item.topic || '').slice(0,20),
        title:String(item.title || '').slice(0,120), address:String(item.address || '').slice(0,160),
        text:String(item.text || '').slice(0,1200),
        image:/^assets\/[a-z0-9/-]+\.png$/i.test(item.image) ? item.image : ''
      }));
      return json(response, 200, {accepted:room.items.length, connected:Date.now()-room.lastSeen < 12000});
    }
    if (endpoint.startsWith('/api/')) return json(response,404,{error:'Not found'});
    if (!['GET','HEAD'].includes(request.method)) return json(response,405,{error:'Method not allowed'});
    let relative = decodeURIComponent(endpoint).replace(/^\/+/, '');
    if (!relative) relative = 'index.html';
    const allowed = ['index.html','footage-demo.html','dadaocheng-demo.html','phone.html','window-landing-standalone-next.html','_archive/window-landing-standalone-next.html'].includes(relative) || relative.startsWith('assets/');
    const target = path.resolve(root, relative);
    if (!allowed || !types[path.extname(target).toLowerCase()] || !target.startsWith(root + path.sep)) return json(response,403,{error:'Forbidden'});
    const {size} = await fs.stat(target);
    const headers = {'Content-Type':types[path.extname(target).toLowerCase()], 'Cache-Control':'no-cache', 'Accept-Ranges':'bytes'};
    let start = 0, end = size - 1, status = 200;
    if (request.headers.range) {
      const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
      if (!range || (!range[1] && !range[2])) {
        response.writeHead(416, {'Content-Range':'bytes */' + size});
        return response.end();
      }
      if (range[1]) {
        start = Number(range[1]);
        end = range[2] ? Math.min(Number(range[2]), end) : end;
      } else {
        const suffix = Number(range[2]);
        start = suffix > 0 ? Math.max(0, size - suffix) : size;
      }
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= size) {
        response.writeHead(416, {'Content-Range':'bytes */' + size});
        return response.end();
      }
      status = 206;
      headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
    }
    headers['Content-Length'] = size ? end - start + 1 : 0;
    response.writeHead(status, headers);
    if (request.method === 'HEAD' || !size) return response.end();
    await pipeline(createReadStream(target, {start, end}), response);
  } catch (error) {
    if (!response.headersSent) json(response, error.code === 'ENOENT' ? 404 : 400, {error:'Unable to process request'});
    else response.end();
  }
});
server.listen(port, '0.0.0.0', () => {
  console.log('ClearCue demo: ' + addresses().join('\n'));
  console.log('Keep this process running while presenting. Ctrl+C stops the server.');
});
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
