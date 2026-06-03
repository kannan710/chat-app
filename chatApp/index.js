import express from "express";
import { Server } from "socket.io";
import { dirname } from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";

const app = express();
const server = createServer(app);
const port = 3000;
const __dirname = dirname(fileURLToPath(import.meta.url));

app.use(express.static("public"));

const io = new Server(server);

io.on('connection', (socket) => {
    console.log(socket.id);
    socket.on('newuser', (username) => {
        socket.broadcast.emit("update", username + " joined the conversation");
    });
    socket.on("exituser", (username) => {
        socket.broadcast.emit("update", username + " left the conversation");
    });
    socket.on("chat", (message) => {
        socket.broadcast.emit("chat", message);
    });

})

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/views/index.html");
});

server.listen(port, () => {
    console.log(`Server running on port ${port}`);
});


