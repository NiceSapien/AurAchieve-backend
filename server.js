// Welcome to the main file. Simply run node server.js and you'll be good to go. Also, make sure to edit .env.example before running!

const express = require('express');
const compression = require('compression');
const dotenv = require('dotenv');
const taskRoutes = require('./routes/taskRoutes');
const socialBlockerRoutes = require('./routes/socialblockRoutes');
//const notificationRoutes = require('./routes/notifyRoutes');
//const timetableRoutes = require('./routes/timetableRoutes');
const studyPlanRoutes = require('./routes/studyPlanRoutes');
const userRoutes = require('./routes/userRoutes');
// const admin = require('firebase-admin');
const habitRoutes = require('./routes/habitRoutes');

const badHabitRoutes = require('./routes/badHabitRoutes');
const auraPageRoutes = require('./routes/auraPageRoutes');
const memoryLanesRoutes = require('./routes/memoryLanesRoutes');
const publicMemoryRoutes = require('./routes/publicMemoryRoutes');
const storageRoutes = require('./routes/storageRoutes');
const { isB2Configured, MEDIA_BASE_URL } = require('./services/storageService');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// const serviceAccount = require(process.env.SERVICEACCOUNT);

/*admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});*/

const ALLOWED_ORIGINS = new Set(
    (process.env.CORS_ORIGINS || 'https://aurachieve.vercel.app')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)
);

// Middleware
app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && ALLOWED_ORIGINS.has(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    }

    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }

    next();
});
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Basic Route
app.get('/', (req, res) => {
    res.json({
         appwriteEndpoint: process.env.APPWRITE_ENDPOINT, 
         appwriteProjectId: process.env.APPWRITE_PROJECT_ID,
         memoryLanesBucketId: process.env.MEMORYLANES_STORAGE_BUCKET_ID,
         profileBucketId: process.env.APPWRITE_BUCKET_ID,
         storageProvider: isB2Configured() ? 'b2' : 'appwrite',
         mediaBaseUrl: MEDIA_BASE_URL || null
    });
});
// API Routes
app.use('/api/user', userRoutes)
app.use('/api/tasks', taskRoutes);
app.use('/api/social-blocker', socialBlockerRoutes);
app.use('/api/study-plan', studyPlanRoutes);
app.use('/api/habit', habitRoutes);
app.use('/api/bad-habit', badHabitRoutes);
app.use('/api/aura-page', auraPageRoutes);
app.use('/api/memory-lanes', memoryLanesRoutes);
app.use('/api/public', publicMemoryRoutes);
app.use('/api/storage', storageRoutes);
// app.use('/api/notifications', notificationRoutes);

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
        console.log('Appwrite Endpoint:', process.env.APPWRITE_ENDPOINT);
        console.log('Appwrite Project ID:', process.env.APPWRITE_PROJECT_ID);
    });
}

module.exports = app;
