//Part1: Node Internals (3 Grades):
//1. What is the Node.js Event Loop?
/**
 * Event loop is a mechanism into libuv that deal with Async operations even though JavaScript itself runs on a single thread.
 * Node js executes code on main thread, and if the operation consume time to execute, Event loop send this operations to libuv or os threads to be done, while the main thread keeps running other code.
 */
//2. What is Libuv and What Role Does It Play in Node.js?
/**
 * Libuv is the component that gives Node.js its ability to do asynchronous, non-blocking I/O, even though JavaScript in Node runs on a single thread. Specifically, libuv provides:
 * Cryptography -> [crypto] -> [hash , encrypt] -> time
 * DNS lockup >> [dns] -> www.facebook.com -> 198.179.12
 * Compression >> [gzlib] -> file -> zlib ->
 * async methods I/O [fs] -> readFile >>
 */
//3. How Does Node.js Handle Asynchronous Operations Under the Hood? 
/**
 * Node.js runs JavaScript on a single thread, but it never lets that thread waiting for slow operations (file reads, network calls, etc.). Instead, it delegates the work and picks up the result later. Here's the flow:
1.Your code calls an async operation — Node delegates it to libuv
2.Libuv decides how to handle it:
Operations the OS supports natively as async (like networking) → handled directly via the OS threads
Operations (like file system, crypto, zlib) → sent to libuv's thread pool (4 workers by default), which handle them in a blocking way, but away from the main thread
3.The main thread stays free the whole time, handling other requests/code
4.The Event Loop handled the callback to run on the main thread, at which point your code continues
 */
//4. What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js? 
/**
 * Call Stack where your JavaScript code actually executes sync functions.
 * Event Queue a waiting line for callbacks that are finished and ready to run, but can't yet because the Call Stack isn't empty.
 * Event Loop the mechanism that constantly checks if the Call Stack empty and If yes, take the next callback from the Event Queue and push it onto the Call Stack. It doesn't run code itself it just moves ready callbacks from the queue to the stack.
 */
//5. What is the Node.js Thread Pool and How to Set the Thread Pool Size?
/**
 * The Thread Pool is a set of background worker threads provided by libuv, used to run operations likes
 * * Cryptography -> [crypto] -> [hash , encrypt] -> time
 * DNS lockup >> [dns] -> www.facebook.com -> 198.179.12
 * Compression >> [gzlib] -> file -> zlib ->
 * async methods I/O [fs] -> readFile >>
 * change size: UV_THREADPOOL_SIZE
 * 
 */
//6. How Does Node.js Handle Blocking and Non-Blocking Code Execution?
/*
 1.Synchronous code runs directly on the Call Stack — always blocks, no way around it
2.Async I/O (file access, network, timers) is delegated to libuv, which uses either native OS async mechanisms (networking) or the thread pool (file I/O, crypto, zlib)
3.When finished, the callback goes into the Event Queue, and the Event Loop pushes it onto the Call Stack once it's free
 */
//---------------------------------------------------------------------------
//Part2: Simple CRUD Operations Using Express.js:
const express=require ("express")
const path=require ("node:path")
const fs=require("node:fs")
const app=express();
const filePath=path.join(__dirname,"users.json")
//Add New User
/**
 * read users file
 * get body
 * check email
 * push it to users file
 * write in users file
 */
//Add New User
app.use(express.json())
app.post('/user',(req,res)=>{
    fs.readFile(filePath,{encoding:'utf-8'},(err,data)=>{
        if(err) return res.status(500).json({ message: err.message });
        const users=JSON.parse(data);
        const newUser=req.body;
        const ExistUser =users.find(user=> user.email===newUser.email)
        if(ExistUser){
            return res.status(409).json({ message: "email already exists" })
        }
        const maxId= Math.max(...users.map(user=>user.id),0)
        newUser.id = maxId + 1; 
        users.push(newUser)
        fs.writeFile(filePath,JSON.stringify(users),(e)=>{
            if(e){
                return res.status(500).json({ message: e.message });
            }
            res.status(201).json({ message: "User added successfully" })
        })

    })
})
//update user
/**
 * read users file
 * get body
 * check email
 * modify with body
 * write in users file
 */
app.patch('/user/:id',(req,res)=>{
    fs.readFile(filePath,{encoding: 'utf-8'},(err,data)=>{
        if(err) return res.status(500).json({ message: err.message });
        const users=JSON.parse(data);
        const newData=req.body
        const id = Number(req.params.id)
        const existingIndex = users.findIndex(user => user.id === id)
        if (existingIndex === -1) {
            return res.status(404).json({ message: "User not found" })
        }
        if(newData.email){
            const ExistUser =users.findIndex(user=> user.email===newData.email && user.id !== id)
        if(ExistUser!==-1){
            return res.status(409).json({ message: "email already exists" })
        }
        }
        Object.assign(users[existingIndex], newData)
        fs.writeFile(filePath,JSON.stringify(users),(e)=>{
            if(e){
                return res.status(500).json({ message: e.message });
            }
            res.status(200).json({ message: "User Updated successfully" })
        })


    })
})
//delete user
app.delete('/user/:id?', (req, res) => {
    fs.readFile(filePath, {encoding: 'utf-8'}, (err, data) => {
        if (err) return res.status(500).json({ message: err.message })
        const users = JSON.parse(data)
        const id = req.params.id ? Number(req.params.id) : Number(req.body?.id) //to get id as param or from body
        if (!id){
            return res.status(400).json({ message: "User required" }) //if there is no id from body or url
        }
        const existingIndex = users.findIndex(user => user.id === id)
        if (existingIndex === -1) {
            return res.status(404).json({ message: "User not found" }) //if this id not found as user
        }
        users.splice(existingIndex, 1)
        fs.writeFile(filePath, JSON.stringify(users), (e) => {
            if (e) return res.status(500).json({ message: e.message })
            res.status(200).json({ message: "User deleted successfully" })
        })
    })
})
//get user with name
app.get('/user/getByName', (req, res) => {
    fs.readFile(filePath, {encoding: 'utf-8'}, (err, data) => {
        if (err) return res.status(500).json({ message: err.message })
        const users = JSON.parse(data)
        const name = req.query.name
        if (!name) {
            return res.status(400).json({ message: "Name query parameter is required" })
        }
        const user = users.find(user => user.name === name)
        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }
        res.status(200).json(user)
    })
})
//get all users
app.get('/user', (req, res) => {
    fs.readFile(filePath, {encoding: 'utf-8'}, (err, data) => {
        if (err) return res.status(500).json({ message: err.message })

        const users = JSON.parse(data)
        res.status(200).json(users)
    })
})
//filter user
app.get('/user/filter', (req, res) => {
    fs.readFile(filePath, {encoding: 'utf-8'}, (err, data) => {
        if (err) return res.status(500).json({ message: err.message })
        const users = JSON.parse(data)
        const minAge = Number(req.query.minAge)
        if (!req.query.minAge) {
            return res.status(400).json({ message: "minAge query parameter is required and must be a number" })
        }
        const filteredUsers = users.filter(user => user.age >= minAge)
        if (filteredUsers.length === 0) {
            return res.status(404).json({ message: "No user found" })
        }
        res.status(200).json(filteredUsers)
    })
})
//get user with id
app.get('/user/:id', (req, res) => {
    fs.readFile(filePath, {encoding: 'utf-8'}, (err, data) => {
        if (err) return res.status(500).json({ message: err.message })

        const users = JSON.parse(data)
        const id = Number(req.params.id)

        const user = users.find(user => user.id === id)

        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }

        res.status(200).json(user)
    })
})

app.listen(3000)
