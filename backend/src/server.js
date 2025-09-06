const express = require('express');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');
const db = require('./db');
const authRoutes = require('./routes/authRoutes');
const apiRoutes = require('./routes/apiRoutes');
const authMiddleware = require('./middleware/authMiddleware');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(cookieParser());
app.use(cors({
  origin: 'http://localhost:3000', // Adjust to match your frontend origin
  credentials: true,
}));

// Set JWT Secret explicitly for consistency
process.env.JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';

// ✅ API Routes must be defined BEFORE static routes to prevent conflicts
app.use('/api', authRoutes);
app.use('/api', apiRoutes);

// ✅ Serve static assets from frontend
app.use('/css', express.static(path.join(__dirname, '..', '..', 'frontend', 'css')));
app.use('/js', express.static(path.join(__dirname, '..', '..', 'frontend', 'js')));
app.use('/images', express.static(path.join(__dirname, '..', '..', 'frontend', 'images')));

// ✅ Serve HTML pages from frontend/public
app.use('/', express.static(path.join(__dirname, '..', '..', 'frontend', 'public')));

// ✅ Protect dashboard.html with authMiddleware
app.get('/dashboard.html', authMiddleware, (req, res) => {
    const dashboardPath = path.join(__dirname, '..', '..', 'frontend', 'dashboard.html');
    
    if (!fs.existsSync(dashboardPath)) {
        console.error("❌ dashboard.html not found at:", dashboardPath);
        return res.status(404).send("dashboard.html not found");
    }

    res.sendFile(dashboardPath);
});

// ✅ Root route → serve login.html explicitly
app.get('/', (req, res) => {
    const loginPath = path.join(__dirname, '..', '..', 'frontend', 'public', 'login.html');
    
    if (!fs.existsSync(loginPath)) {
        console.error("❌ login.html not found at:", loginPath);
        return res.status(404).send("login.html not found");
    }

    res.sendFile(loginPath);
});

// Connect to MySQL and start server
db.getConnection()
    .then(() => {
        console.log('✅ Successfully connected to MySQL database.');
        app.listen(PORT, () => {
            console.log(`🚀 Server running at http://localhost:${PORT}`);
            console.log(`👉 Open http://localhost:${PORT}/ in your browser`);
        });
    })
    .catch(err => {
        console.error('❌ Failed to connect to MySQL:', err.message);
        process.exit(1);
    });
