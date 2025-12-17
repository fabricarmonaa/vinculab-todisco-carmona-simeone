import 'dotenv/config';

const env = {
  port: Number(process.env.PORT || 3000),
  db: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'vinculab',
  },
  jwtSecret: process.env.JWT_SECRET || 'change-me',
  uploadsDir: new URL('../uploads/cv', import.meta.url).pathname,
};

export default env;
