import {createServer} from "node:http"
import express from "express";
import { Server } from "socket.io";
import 'dotenv/config';

const PORT = process.env.PORT || 3000;

const app = express();
const server = createServer(app);

const io = new Server(server,{
    cors:{
        origin: process.env.FRONTEND_URL || "http://localhost:5173"
    }
});

const ROOM = process.env.ROOM_NAME;

io.on("connection",(socket)=>{
    console.log("A User Connected",socket.id);

    socket.on("joinRoom", async (userName)=>{
        console.log(`${userName} is joined the group.`)
        await socket.join(ROOM)

        // send to all
        // io.to(ROOM).emit('roomNotice',userName);

        // broadcast
        socket.to(ROOM).emit("roomNotice", userName);
    })

    socket.on("chatMessage",(msg)=>{
        socket.to(ROOM).emit("chatMessage", msg);
    })

})

app.get("/",(req,res)=>{
    res.send(`<h1>Hello world from server</h1>`);
})

server.listen(PORT,()=>{
    console.log(`server is running on ${PORT}`)
})
