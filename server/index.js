require('dotenv').config();
const connectDB = require('./config/db');



const express = require('express');
const cors = require('cors');

// Import route handlers
const contactRoutes = require('./routes/contact');
const collaborateRoutes = require('./routes/collaborate');
const visitorRoutes = require('./routes/visitor');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = new Set(configuredOrigins);
if (process.env.NODE_ENV !== 'production') {
  ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:3000']
    .forEach((origin) => allowedOrigins.add(origin));
}
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-key'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route handlers
app.use('/api/contact', contactRoutes);
app.use('/api/collaborate', collaborateRoutes);
app.use('/api/visitors', visitorRoutes);

app.get("/", (req, res) => res.send("Digigrow Backend is alive!"));

// Do not accept requests until the database is ready.
async function startServer() {
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not configured');
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server is listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Startup failed:', error.message);
    process.exit(1);
  }
}
startServer();
