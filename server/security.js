import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto';
export function hashPassword(p){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(p,salt,64).toString('hex');}
export function verifyPassword(p,stored){try{const [salt,hash]=stored.split(':');const a=Buffer.from(hash,'hex');const b=scryptSync(p,salt,64);return a.length===b.length&&timingSafeEqual(a,b);}catch{return false;}}
export const makeToken=()=>randomBytes(32).toString('hex');
export const digest=t=>createHash('sha256').update(t).digest('hex');
export function tokenFrom(req){const m=(req.headers.cookie||'').match(/(?:^|;\s*)session=([a-f0-9]{64})(?:;|$)/);return m?.[1];}
export function cookie(token,age){return `session=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${process.env.VERCEL?' ; Secure':''}`.replace(' ;',';');}
export function sameOrigin(req){const o=req.headers.origin;if(!o)return true;try{return new URL(o).host===req.headers.host;}catch{return false;}}
