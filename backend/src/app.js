import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { notFound, errorHandler } from './middlewares/errorMiddleware.js';
import { sseStreamHandler } from './utils/eventBus.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import hospitalRoutes from './routes/hospitalRoutes.js';
import userRoutes from './routes/userRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import consultationRoutes from './routes/consultationRoutes.js';
import admissionRoutes from './routes/admissionRoutes.js';
import emergencyRoutes from './routes/emergencyRoutes.js';
import laboratoryRoutes from './routes/laboratoryRoutes.js';
import radiologyRoutes from './routes/radiologyRoutes.js';
import pharmacyRoutes from './routes/pharmacyRoutes.js';
import billingRoutes from './routes/billingRoutes.js';
import inventoryRoutes from './routes/inventoryRoutes.js';
import otRoutes from './routes/operationTheatreRoutes.js';
import bloodBankRoutes from './routes/bloodBankRoutes.js';
import housekeepingRoutes from './routes/housekeepingRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import auditRoutes from './routes/auditRoutes.js';

const app = express();

// Security & utility middlewares
app.use(helmet({
  contentSecurityPolicy: false // Allows swagger & dev previews
}));
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-hospital-id']
}));
app.use(compression({
  filter: (req, res) => {
    if (req.path.includes('/events/stream')) {
      return false;
    }
    return compression.filter(req, res);
  }
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Real-time Server-Sent Events (SSE) stream
app.get('/api/v1/events/stream', sseStreamHandler);

// Health check endpoint
app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'MedCore Enterprise Hospital Management System',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    version: '1.0.0-enterprise'
  });
});

// Mount API v1 Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hospitals', hospitalRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/patients', patientRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use('/api/v1/consultations', consultationRoutes);
app.use('/api/v1/admissions', admissionRoutes);
app.use('/api/v1/emergency', emergencyRoutes);
app.use('/api/v1/laboratory', laboratoryRoutes);
app.use('/api/v1/radiology', radiologyRoutes);
app.use('/api/v1/pharmacy', pharmacyRoutes);
app.use('/api/v1/billing', billingRoutes);
app.use('/api/v1/inventory', inventoryRoutes);
app.use('/api/v1/ot', otRoutes);
app.use('/api/v1/blood-bank', bloodBankRoutes);
app.use('/api/v1/housekeeping', housekeepingRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1', auditRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

export default app;
