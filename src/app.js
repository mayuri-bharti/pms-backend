import express from 'express';
import cors from 'cors';

import userRoutes from './routes/userRoute.js';
import categoryRoutes from './routes/categoryRoute.js';
import productRoutes from './routes/productRoute.js';

// const app = express();
// app.use(cors({
//   origin: 'http://localhost:4200'
// }));
// app.use(express.json());

const app = express();

app.use(cors({
  origin: [
    'http://localhost:4200',
    'https://product-mange-system.vercel.app'
  ]
}));

app.use(express.json());


// Directly use routes
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);

app.get('/', (req, res) => res.send('Backend is running...'));

export default app;
