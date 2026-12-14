import {createServer} from 'node:http';
import auth from '../api/auth.js';
import students from '../api/students.js';
createServer((req,res)=>{const path=req.url.split('?')[0];if(path==='/api/auth')return auth(req,res);if(path==='/api/students')return students(req,res);res.statusCode=404;res.end('Not found');}).listen(3001,'127.0.0.1',()=>console.log('API listening on http://127.0.0.1:3001'));
