require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const { createServer } = require('http');
const { Server } = require('socket.io');
const connectDB = require('./utils/db');

// Import routes
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const recommendationRoutes = require('./routes/recommendations');
const authRoutes = require('./routes/auth');        // NEW
const userRoutes = require('./routes/users');       // NEW
const adminRoutes = require('./routes/admin');      // NEW

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }
});

// Connect to MongoDB
connectDB();

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Public Routes (No auth required)
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);

// Protected Routes (Auth required)
app.use('/api/orders', orderRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/users', userRoutes);

// Admin Routes (Admin only)
app.use('/api/admin', adminRoutes);

// Set io instance for socket events
app.set('io', io);

// Socket.IO
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);
  
  socket.on('track-order', (orderId) => {
    socket.join(`order-${orderId}`);
  });
  
  socket.on('disconnect', () => {
    console.log('❌ Client disconnected');
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});