import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './src/routes/authRoutes.js';
import userRoutes from './src/routes/userRoutes.js';
dotenv.config();

const app = express();
app.use(express.json());

// CORS: batasi origin
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  methods: ['GET','POST','PUT','DELETE'],
}));

app.use(helmet());

// optional: simple logger for dev
app.use((req,res,next) => { console.log(req.method, req.url); next(); });

// routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// global error handler (simple)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
