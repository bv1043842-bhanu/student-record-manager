import {db} from '../server/db.js';
import {body,send,user,wrap,HttpError} from '../server/common.js';
function validate(v){const name=typeof v.name==='string'?v.name.trim():'';const email=typeof v.email==='string'?v.email.trim():'';const course=typeof v.course==='string'?v.course.trim():'';if(!name||name.length>100||!email||email.length>150||!/^\S+@\S+\.\S+$/.test(email)||!course||course.length>80)throw new HttpError(400,'Enter a valid name, email and course');return [name,email,course];}
export default wrap(async(req,res)=>{
 await user(req);
 const p=db();
 if(req.method==='GET'){const [rows]=await p.execute('SELECT id,name,email,course FROM students ORDER BY id DESC LIMIT 500');return send(res,200,rows);}
 const v=await body(req);
 if(req.method==='POST'){const [r]=await p.execute('INSERT INTO students (name,email,course) VALUES (?,?,?)',validate(v));return send(res,201,{id:r.insertId});}
 const id=Number(v.id);if(!Number.isSafeInteger(id)||id<1)throw new HttpError(400,'Invalid record ID');
 if(req.method==='PUT'){const [r]=await p.execute('UPDATE students SET name=?,email=?,course=? WHERE id=?',[...validate(v),id]);if(!r.affectedRows)throw new HttpError(404,'Record not found');return send(res,200,{ok:true});}
 if(req.method==='DELETE'){const [r]=await p.execute('DELETE FROM students WHERE id=?',[id]);if(!r.affectedRows)throw new HttpError(404,'Record not found');return send(res,200,{ok:true});}
 throw new HttpError(405,'Method not allowed');
});
