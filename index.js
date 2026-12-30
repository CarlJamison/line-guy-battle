const express = require('express');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http);
const host = process.env.HOST || '0.0.0.0';
const port = Number(process.env.PORT) || 3000;
const { v4: uuidv4 } = require('uuid');

app.use(express.static(__dirname + '/public'));
app.get('/config.js', (req, res) => {
  const showFps = /^(1|true|yes|on)$/i.test(process.env.FPS_COUNTER || '');
  const lowPower = /^(1|true|yes|on)$/i.test(process.env.LOW_POWER || '');
  const renderFps = Math.min(60, Math.max(15, Number(process.env.RENDER_FPS) || (lowPower ? 30 : 60)));
  const gameHz = Math.min(60, Math.max(15, Number(process.env.GAME_HZ) || (lowPower ? 30 : 60)));
  const particleLimit = Math.min(100, Math.max(10, Number(process.env.PARTICLE_LIMIT) || (lowPower ? 30 : 100)));
  res.type('application/javascript').send(
    `window.LINE_GUY_CONFIG = ${JSON.stringify({ showFps, lowPower, renderFps, gameHz, particleLimit })};`
  );
});
app.get('/health', (req, res) => {
  res.json({ ok: true });
});
app.get('/nipplejs.js', (req, res) => {
  res.sendFile(__dirname + '/node_modules/nipplejs/dist/nipplejs.js');
});
app.get('/qrcode.js', (req, res) => {
  res.sendFile(__dirname + '/node_modules/qrcode/build/qrcode.js');
});

var view = io.of("/view");
var controllers = io.of("/controller")

view.on('connection', socket => {
  socket.on('pong', msg => {
    controllers.to(msg).emit('pong');
  });

  socket.emit('register', socket.id);
})

controllers.on('connection', socket => {
  var id = socket.handshake.auth.id;
  var socketId = socket.handshake.auth.socketId;
  if(!id){
    id = uuidv4();
    socket.emit('register', id)
  }

  socket.on('fire', msg => {
    getView(socketId).emit('fire', { action: msg.action, id });
  });

  socket.on('ping', msg => {
    getView(socketId).emit('ping', { socketId: socket.id, id: id });
  });

  socket.on('direction change', msg => {
    msg.id = id;
    getView(socketId).emit('direction change', msg);
  });
});

http.listen(port, host, () => {
  console.log(`Socket.IO server running at http://${host}:${port}/`);
});

function shutdown() {
  io.close(() => {
    http.close(() => process.exit(0));
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

function getView(id){
  return view
    .to(id);
}
