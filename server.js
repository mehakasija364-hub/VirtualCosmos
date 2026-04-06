console.log("Starting server...");

const express = require('express');
const http = require('http');
const { Server } = require('socket.io'); // IMPORTANT syntax
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

// attach socket
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

let users = {}; // store users

// when user connects
io.on('connection', (socket) => {
  console.log("User connected:", socket.id);

  // give random position
  users[socket.id] = {
    x: Math.random() * 500,
    y: Math.random() * 500,
  };
console.log("All users:", users);
  // send all users
  io.emit('updateUsers', users);

  // movement event
  socket.on('move', (data) => {
    users[socket.id] = data;
    io.emit('updateUsers', users);
  });

  // disconnect
  socket.on('disconnect', () => {
    console.log("User disconnected:", socket.id);
    delete users[socket.id];
    io.emit('updateUsers', users);
  });
});
app.get('/', (req, res) => {
  res.send("Backend is running 🚀");
});
// start server
server.listen(3000, () => {
  console.log("Server running on port 3000");
});
