import {db} from '../server/db.js';
import {body,send,user,wrap,HttpError} from '../server/common.js';
import {verifyPassword,makeToken,digest,cookie,tokenFrom} from '../server/security.js';
export default wrap(async(req,res)=>{
 if(req.method==='GET')return send(res,200,{user:await user(req)});
 if(req.method==='POST'){
  const {username,password}=await body(req);
  if(typeof username!=='string'||typeof password!=='string'||username.length>80||password.length>256)throw new HttpError(400,'Invalid credentials');
  const [rows]=await db().execute('SELECT id,username,password_hash FROM users WHERE username=?',[username.trim()]);
  if(!rows.length||!verifyPassword(password,rows[0].password_hash))throw new HttpError(401,'Invalid username or password');
  const token=makeToken();
  await db().execute('DELETE FROM sessions WHERE expires_at<=NOW()');
  await db().execute('INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,DATE_ADD(NOW(), INTERVAL 8 HOUR))',[digest(token),rows[0].id]);
  res.setHeader('Set-Cookie',cookie(token,28800));
  return send(res,200,{user:{id:rows[0].id,username:rows[0].username}});
 }
 if(req.method==='DELETE'){
  const token=tokenFrom(req);if(token)await db().execute('DELETE FROM sessions WHERE token_hash=?',[digest(token)]);
  res.setHeader('Set-Cookie',cookie('',0));return send(res,200,{ok:true});
 }
 throw new HttpError(405,'Method not allowed');
});
