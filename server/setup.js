import {db} from './db.js';
import {hashPassword} from './security.js';
const username=process.env.ADMIN_USERNAME?.trim(),password=process.env.ADMIN_PASSWORD;
if(!username||username.length>80||!password||password.length<12||password.length>256||password.startsWith('REPLACE_'))throw new Error('Choose ADMIN_USERNAME and a unique ADMIN_PASSWORD (12+ characters) in .env.local');
const p=db();
try{
 await p.execute('CREATE TABLE IF NOT EXISTS users (id INT AUTO_INCREMENT PRIMARY KEY,username VARCHAR(80) NOT NULL UNIQUE,password_hash VARCHAR(180) NOT NULL)');
 await p.execute('CREATE TABLE IF NOT EXISTS sessions (token_hash CHAR(64) PRIMARY KEY,user_id INT NOT NULL,expires_at DATETIME NOT NULL,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE)');
 await p.execute('CREATE TABLE IF NOT EXISTS students (id INT AUTO_INCREMENT PRIMARY KEY,name VARCHAR(100) NOT NULL,email VARCHAR(150) NOT NULL,course VARCHAR(80) NOT NULL)');
 await p.execute('INSERT INTO users(username,password_hash) VALUES (?,?) ON DUPLICATE KEY UPDATE password_hash=?',[username,hashPassword(password),hashPassword(password)]);
 await p.execute('DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE username=?)',[username]);
 console.log('MySQL tables ready. Demo user created/updated:',username);
}catch(e){console.error('Setup failed:',e.code||e.message);process.exitCode=1;}finally{await p.end();}
