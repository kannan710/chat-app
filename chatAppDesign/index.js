import express from 'express';
import {createServer} from 'http';
import { Server } from 'socket.io';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const app = express();
const server = createServer(app);
const PORT_NUMBER = 3000;
const __dirname = dirname(fileURLToPath(import.meta.url));

let users = [];

const io = new Server(server);

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/views/app.html');
});

app.use(express.static('public'));
    
io.on('connection', (socket) => {

    socket.on('newuser', (mess) => {
        // socket.broadcast.emit('update', mess + ' has joined');
        users.push({name: mess, socketId: socket.id});
        // console.log(users);
        socket.emit('renderUsers', users); //client
        socket.broadcast.emit('update', {
            name: mess,
            socketId: socket.id,
            type: 'join',
        }); //others except client
    });
    socket.on('message', (mess) => {
        socket.broadcast.emit('message', mess);
    });
    socket.on('left', (mess) => {
        users = users.filter(user => user.name !== mess);
        // socket.broadcast.emit('update', mess + ' has lefted');
        // console.log(users);
        socket.broadcast.emit('update', {
            name: mess,
            socketId: socket.id,
            type: 'left',
        });
    });

    socket.on('disconnect', () => {
        const user = users.find(user => user.socketId === socket.id);
        users = users.filter(user => user.socketId !== socket.id);
        // socket.broadcast.emit('update', mess + ' has lefted');
        // console.log(users);
        socket.broadcast.emit('update', {
            name: user.name,
            socketId: socket.id,
            type: 'left',
        });
        // console.log(reason);
    })

});

server.listen(PORT_NUMBER, () => {
    console.log(`server runs on port ${PORT_NUMBER}`);
});
