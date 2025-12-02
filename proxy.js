const http = require('http');
const https = require('https');
const url = require('url');

const PORT = 8888;

const server = http.createServer((clientReq, clientRes) => {
  console.log(`[${new Date().toISOString()}] ${clientReq.method} ${clientReq.url}`);

  // Parse URL target
  const targetUrl = url.parse(clientReq.url);
  
  // Tentukan protocol (http atau https)
  const protocol = targetUrl.protocol === 'https:' ? https : http;
  
  const options = {
    hostname: targetUrl.hostname,
    port: targetUrl.port || (targetUrl.protocol === 'https:' ? 443 : 80),
    path: targetUrl.path,
    method: clientReq.method,
    headers: clientReq.headers
  };

  // Forward request ke target
  const proxyReq = protocol.request(options, (proxyRes) => {
    // Forward response headers
    clientRes.writeHead(proxyRes.statusCode, proxyRes.headers);
    
    // Forward response body
    proxyRes.pipe(clientRes);
  });

  // Handle errors
  proxyReq.on('error', (err) => {
    console.error('Proxy request error:', err.message);
    clientRes.writeHead(502, { 'Content-Type': 'text/plain' });
    clientRes.end('Bad Gateway: ' + err.message);
  });

  // Forward request body
  clientReq.pipe(proxyReq);
});

server.listen(PORT, 'localhost', () => {
  console.log(`🚀 HTTP Proxy Server running on http://localhost:${PORT}`);
  console.log(`📡 Ready to forward traffic via SSH tunnel`);
});

server.on('error', (err) => {
  console.error('Server error:', err);
});