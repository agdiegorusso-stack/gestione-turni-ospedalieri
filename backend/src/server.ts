import express from 'express';
import cors from 'cors';
import apiRoutes from './routes/api';
import { errorHandler, notFoundHandler, requestLogger, rateLimiter, corsConfig } from './middleware/errorHandler';

const app = express();
const PORT = 3001;

// Middleware
app.use(requestLogger); // Log all requests
app.use(rateLimiter(200, 15 * 60 * 1000)); // Rate limiting: 200 requests per 15 minutes
app.use(cors(corsConfig)); // Enable CORS with configuration
app.use(express.json({ limit: '10mb' })); // Parse JSON with size limit
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // Parse URL-encoded data

// API Routes
app.use('/api', apiRoutes);

// Add a root route handler to provide guidance
app.get('/', (req, res) => {
    res.setHeader('Content-Type', 'text/html');
    res.status(200).send(`
        <body style="font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background-color: #f0f0f0;">
            <div style="text-align: center; background-color: white; padding: 40px; border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">
                <h1 style="color: #333;">Backend Server Attivo</h1>
                <p style="color: #555; font-size: 1.1em;">Questo è il server API per l'applicazione di gestione turni.</p>
                <p style="color: #777;">Per usare l'applicazione, apri l'anteprima del <strong>frontend</strong>.</p>
                <div style="margin-top: 20px; padding: 15px; background-color: #e0e7ff; border: 1px solid #c7d2fe; border-radius: 5px; font-size: 0.9em;">
                    <strong>Stato API:</strong> Disponibile su <code>/api</code>
                </div>
            </div>
        </body>
    `);
});


// Error handling middleware (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📝 API Documentation available at http://localhost:${PORT}/api`);
  console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
});
