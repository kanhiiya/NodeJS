export const dbConfig = {
  url: process.env.DATABASE_URL,
  logging: process.env.NODE_ENV === 'development',
};
