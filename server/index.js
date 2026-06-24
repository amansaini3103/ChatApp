import express from 'express';
import {Server} from "socket.io";
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3500;

const app = express();
app.use(express.static(path.join(__dirname,'public')))
const expressServer = app.listen(PORT,()=>{
  console.log(`listening on port ${PORT} `)
})

const UsersState = {
  users:[],
  setUsers:function(newUsersArray){
    this.users = newUsersArray;
  }
}
const ADMIN = 'Admin';

const io = new Server(expressServer,{
   cors:{
    // origin:process.env.NODE_ENV ==='production'?false:["http://localhost:5500","http://127.0.0.1:5500"],
    origin: "https://chatapp-0sok.onrender.com/"
   }
})

io.on('connection', (socket) => {
  console.log(`User ${socket.id} connected`)
  // Send a welcome message to the newly connected client
  socket.emit('message',buildMsg(ADMIN,"Welcome to chat App!"))

  socket.on('enterRoom',({name,room})=>{
    //leave previous room
    const prevRoom = getUser(socket.id)?.room;
    if(prevRoom){
      socket.leave(prevRoom);
      socket.broadcast.to(prevRoom).emit('message',buildMsg(ADMIN,`${name} has left the room`))
    }

    const user = activateUser(socket.id,name,room);
    

    if(prevRoom){
      io.to(prevRoom).emit('userList',{
        users:getUsersInRoom(prevRoom),
      })
    }

    //join new room
    socket.join(room);

    //user who joined the room
    socket.emit('message',buildMsg(ADMIN,`Welcome to ${user.room} room!`))

    //to  everyone else
      socket.broadcast.to(user.room).emit('message', buildMsg(ADMIN,`${user.name} has joined the room`))

    //update user list for all clients in the room
    io.to(user.room).emit('userList',{
      users:getUsersInRoom(user.room),
    })

    //update room list for everyone
    io.emit('roomList',{
      rooms:getAllActiveRooms(user.room)
    })
  })
   
  
  

  // Listen for disconnection events
  socket.on('disconnect', () => {
    const user = getUser(socket.id);
    userLeavesApp(socket.id);

    if(user){
      io.to(user.room).emit('message',buildMsg(ADMIN,`${user.name} has  left the room`))

      io.to(user.room).emit('userList',{
        users:getUsersInRoom(user.room),
      })

      io.emit('roomList',{
      rooms:getAllActiveRooms()
    })
    }
    console.log(`User ${socket.id} disconnected`)
    
  })

  // Listen for incoming messages from clients
  socket.on('message', ({name,text}) => {
    const room= getUser(socket.id)?.room;
    if(room){
      io.to(room).emit('message',buildMsg(name,text))
    }
  })

  // Listen for activity events
  socket.on('activity',(name)=>{
    const room= getUser(socket.id)?.room;
    if(room){
      socket.broadcast.to(room).emit('activity',name)
    }
    
  })

})
function buildMsg(name,text){
  return {
    name,
    text,
    time:new Intl.DateTimeFormat('default',{
      hour:'numeric',
      minute:'numeric',
      second:'numeric'
    }).format(new Date())
  }
}
function activateUser(id,name,room){
  const user = {id,name,room}
  UsersState.setUsers([
    ...UsersState.users.filter(u=>u.id !== id),
    user
  ])
  return user;
}
function userLeavesApp(id){
  UsersState.setUsers(UsersState.users.filter(u=>u.id !== id))
}
function getUser(id){
  return UsersState.users.find(u=>u.id === id)
}
function getUsersInRoom(room){
  return UsersState.users.filter(u=>u.room === room)
}
function getAllActiveRooms(){
  return [...new Set(UsersState.users.map(u=>u.room))]
}