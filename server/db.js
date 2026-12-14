import mysql from 'mysql2/promise';

export function createDb() {
    if (!process.env.DATABASE_URL) {
        throw new Error('DATABASE_URL is missing');
    }

    const u = new URL(process.env.DATABASE_URL);

    if (u.protocol !== 'mysql:') {
        throw new Error('Expected mysql:// URL');
    }

    const local = [
        'localhost',
        '127.0.0.1',
        '[::1]'
    ].includes(u.hostname);

    if (local && process.env.VERCEL) {
        throw new Error('Cloud deployment needs remote MySQL');
    }

    const ssl = local ? undefined : {
        rejectUnauthorized: true,
        ...(process.env.DB_SSL_CA ? {
            ca: process.env.DB_SSL_CA.replace(/\\n/g, '\n')
        } : {})
    };

    return mysql.createPool({
        host: u.hostname,
        port: Number(u.port || 3306),
        user: decodeURIComponent(u.username),
        password: decodeURIComponent(u.password),
        database: decodeURIComponent(u.pathname.slice(1)),
        ssl,
        allowPublicKeyRetrieval: local && !process.env.VERCEL,
        connectionLimit: 1,
        waitForConnections: true,
        queueLimit: 10,
        connectTimeout: 10000,
        idleTimeout: 10000,
        maxIdle: 1
    });
}

let pool;

export function db() {
    return pool ??= createDb();
}