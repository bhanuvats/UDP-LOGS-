// index.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const dgram = require('dgram');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files from the 'public' directory (put index.html there)
app.use(express.static(path.join(__dirname, 'public')));

// UDP server configuration
const UDP_PORT = process.env.UDP_PORT || 41234;
const udpServer = dgram.createSocket('udp4');

udpServer.on('error', (err) => {
    console.error(`UDP server error:\n${err.stack}`);
    udpServer.close();
});

udpServer.on('message', (msg, rinfo) => {
    const rawData = msg.toString();
    const logEntry = {
        time: new Date().toISOString(),
        from: `${rinfo.address}:${rinfo.port}`,
        data: rawData
    };
    console.log(`UDP message: ${JSON.stringify(logEntry)}`);
    // Broadcast to all connected Socket.IO clients
    io.emit('udp-log', logEntry);
});

udpServer.on('listening', () => {
    const address = udpServer.address();
    console.log(`UDP server listening on ${address.address}:${address.port}`);
});

udpServer.bind(UDP_PORT);

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('Client connected');
    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

// Start Express + HTTP server
const HTTP_PORT = process.env.PORT || 3000;
server.listen(HTTP_PORT, () => {
    console.log(`HTTP server running on http://localhost:${HTTP_PORT}`);
});