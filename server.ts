import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Logging middleware
  app.use((req, _res, next) => {
    if (req.url.startsWith('/api')) {
      console.log(`[API] ${req.method} ${req.url}`);
    }
    next();
  });

  // ==========================================
  // BACKEND REST APIs
  // ==========================================

  // GET /api/tickets - List tickets with search & filters
  app.get('/api/tickets', (req: Request, res: Response) => {
    try {
      const status = req.query.status as string | undefined;
      const category = req.query.category as string | undefined;
      const search = req.query.search as string | undefined;

      const tickets = db.getTickets({ status, category, search });
      res.json(tickets);
    } catch (err) {
      console.error('Error fetching tickets:', err);
      res.status(500).json({ error: 'Internal Server Error', message: 'Failed to retrieve tickets' });
    }
  });

  // GET /api/tickets/stats - Aggregate stats dashboard
  app.get('/api/tickets/stats', (_req: Request, res: Response) => {
    try {
      const stats = db.getStats();
      res.json(stats);
    } catch (err) {
      console.error('Error fetching stats:', err);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  // GET /api/tickets/:ticket_id - Single ticket details & notes
  app.get('/api/tickets/:ticket_id', (req: Request, res: Response) => {
    try {
      const { ticket_id } = req.params;
      const result = db.getTicketById(ticket_id);

      if (!result) {
        return res.status(404).json({ error: 'Not Found', message: `Ticket ${ticket_id} not found` });
      }

      res.json(result);
    } catch (err) {
      console.error('Error fetching ticket details:', err);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  // POST /api/tickets - Create a new support ticket
  app.post('/api/tickets', (req: Request, res: Response) => {
    try {
      const { customer_name, customer_email, subject, description, priority, category } = req.body;

      // Validation
      const errors: Record<string, string> = {};

      if (!customer_name || typeof customer_name !== 'string' || !customer_name.trim()) {
        errors.customer_name = 'Customer name is required';
      }

      if (!customer_email || typeof customer_email !== 'string' || !customer_email.trim()) {
        errors.customer_email = 'Customer email is required';
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(customer_email.trim())) {
          errors.customer_email = 'Invalid email address format';
        }
      }

      if (!subject || typeof subject !== 'string' || !subject.trim()) {
        errors.subject = 'Subject is required';
      } else if (subject.trim().length < 5) {
        errors.subject = 'Subject must be at least 5 characters';
      }

      if (!description || typeof description !== 'string' || !description.trim()) {
        errors.description = 'Description is required';
      } else if (description.trim().length < 10) {
        errors.description = 'Description must be at least 10 characters';
      }

      if (Object.keys(errors).length > 0) {
        return res.status(400).json({ error: 'Validation Failed', details: errors });
      }

      const ticket = db.createTicket({
        customer_name,
        customer_email,
        subject,
        description,
        priority: priority || 'Medium',
        category: category || 'General'
      });

      res.status(201).json(ticket);
    } catch (err) {
      console.error('Error creating ticket:', err);
      res.status(500).json({ error: 'Internal Server Error', message: 'Failed to create ticket' });
    }
  });

  // PUT /api/tickets/:ticket_id - Update ticket status or fields
  app.put('/api/tickets/:ticket_id', (req: Request, res: Response) => {
    try {
      const { ticket_id } = req.params;
      const { status, note } = req.body;

      const allowedStatuses = ['Open', 'In Progress', 'Closed'];
      if (!status || !allowedStatuses.includes(status)) {
        return res.status(400).json({
          error: 'Validation Failed',
          message: `Status must be one of: ${allowedStatuses.join(', ')}`
        });
      }

      const updated = db.updateTicketStatus(ticket_id, status, note);

      if (!updated) {
        return res.status(404).json({ error: 'Not Found', message: `Ticket ${ticket_id} not found` });
      }

      res.json(updated);
    } catch (err) {
      console.error('Error updating ticket:', err);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  // POST /api/tickets/:ticket_id/notes - Add a note to a ticket
  app.post('/api/tickets/:ticket_id/notes', (req: Request, res: Response) => {
    try {
      const { ticket_id } = req.params;
      const { note_text, author_name } = req.body;

      if (!note_text || typeof note_text !== 'string' || !note_text.trim()) {
        return res.status(400).json({ error: 'Validation Failed', message: 'Note text cannot be empty' });
      }

      const note = db.addNote(ticket_id, note_text, author_name || 'Support Agent');

      if (!note) {
        return res.status(404).json({ error: 'Not Found', message: `Ticket ${ticket_id} not found` });
      }

      res.status(201).json(note);
    } catch (err) {
      console.error('Error adding note:', err);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  // POST /api/seed - Reset/Re-seed demo database
  app.post('/api/seed', (_req: Request, res: Response) => {
    try {
      db.seedData();
      res.json({ message: 'Database reset and re-seeded successfully' });
    } catch (err) {
      console.error('Error seeding data:', err);
      res.status(500).json({ error: 'Failed to seed database' });
    }
  });

  // ==========================================
  // VITE & STATIC SERVING
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
