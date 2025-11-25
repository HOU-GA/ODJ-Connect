const http = require('http');
const httpProxy = require('http-proxy');

const proxy = httpProxy.createProxyServer({
  target: 'http://localhost:3000',
  changeOrigin: true
});

// Gérer les routes SPA (Single Page Application)
proxy.on('proxyReq', function(proxyReq, req, res, options) {
  console.log('🔄 Proxy:', req.method, req.url, '-> localhost:3000' + req.url);
});

const server = http.createServer((req, res) => {
  // Servir l'application React directement
  proxy.web(req, res);
});

server.listen(80, '0.0.0.0', () => {
  console.log(`
🎉 PROXY ODJ-CONNECT DÉMARRÉ !

📍 AVANT (avec port) :
   http://localhost:3000
   http://127.15.25.123:3000
   http://10.3.55.125:3000
   http://172.19.0.23:3000
   http://10.2.49.216:3000

📍 MAINTENANT (sans port) :
   http://localhost
   http://127.15.25.123
   http://10.3.55.125
   http://172.19.0.23
   http://10.2.49.216

⚡ Toutes ces URLs pointent vers → http://localhost:3000
  `);
});