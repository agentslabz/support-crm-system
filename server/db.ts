import fs from 'fs';
import path from 'path';

export interface Ticket {
  id: string;
  ticket_id: string;
  customer_name: string;
  customer_email: string;
  subject: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Closed';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  category: 'Technical' | 'Billing' | 'Account' | 'General';
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  ticket_id: string; // references Ticket.ticket_id
  note_text: string;
  author_name: string;
  created_at: string;
}

interface DatabaseSchema {
  next_counter: number;
  tickets: Ticket[];
  notes: Note[];
}

const DB_FILE = path.join(process.cwd(), 'crm_database.json');

const INITIAL_SEED_TICKETS: Omit<Ticket, 'id' | 'ticket_id' | 'created_at' | 'updated_at'>[] = [
  {
    customer_name: 'Sarah Jenkins',
    customer_email: 'sarah.j@acmecorp.io',
    subject: 'Cannot access API endpoint in production environment',
    description: 'We are receiving HTTP 403 Forbidden errors whenever sending requests to the /api/v2/webhooks endpoint from our production server IP.',
    status: 'In Progress',
    priority: 'Urgent',
    category: 'Technical'
  },
  {
    customer_name: 'Alex Rivera',
    customer_email: 'alex@designstudio.co',
    subject: 'Invoice discrepancy for July subscription billing',
    description: 'Our monthly statement shows an additional $120 charge for extra seats that were removed on July 10th. Please review and issue a refund credit.',
    status: 'Open',
    priority: 'High',
    category: 'Billing'
  },
  {
    customer_name: 'David Chen',
    customer_email: 'd.chen@enterprise-solutions.com',
    subject: 'SSO Integration configuration guidance needed',
    description: 'We are migrating our enterprise identity provider to Okta SAML 2.0. We need support verifying assertion consumer URLs.',
    status: 'In Progress',
    priority: 'Medium',
    category: 'Account'
  },
  {
    customer_name: 'Emily Watson',
    customer_email: 'emily.watson@cloudscale.app',
    subject: 'Dashboard analytics CSV export formatting issue',
    description: 'When exporting monthly support stats to CSV, timestamp columns appear corrupt in Microsoft Excel due to timezone formatting.',
    status: 'Closed',
    priority: 'Low',
    category: 'Technical'
  },
  {
    customer_name: 'Michael Vance',
    customer_email: 'm.vance@logistics-plus.net',
    subject: 'Request to increase webhook batch event rate limits',
    description: 'Our daily transaction volume is exceeding the current default rate limit of 1,000 requests/min during peak hours (2 PM EST).',
    status: 'Open',
    priority: 'High',
    category: 'Technical'
  },
  {
    customer_name: 'Jessica Taylor',
    customer_email: 'jessica@fintech-pay.com',
    subject: 'Update primary account owner email address',
    description: 'Our former CTO left the company. We need to update the primary account owner to admin@fintech-pay.com.',
    status: 'Closed',
    priority: 'Medium',
    category: 'Account'
  }
];

class DBManager {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadDB();
    if (this.data.tickets.length === 0) {
      this.seedData();
    }
  }

  private loadDB(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (err) {
      console.error('Failed to load DB file, initializing fresh:', err);
    }
    return { next_counter: 1, tickets: [], notes: [] };
  }

  private saveDB(): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save DB file:', err);
    }
  }

  private formatTicketId(num: number): string {
    return `TKT-${String(num).padStart(4, '0')}`;
  }

  public seedData(): void {
    this.data = { next_counter: 1, tickets: [], notes: [] };
    const now = new Date();

    INITIAL_SEED_TICKETS.forEach((item, idx) => {
      const ticketIdNum = this.data.next_counter++;
      const formattedId = this.formatTicketId(ticketIdNum);
      const createdAt = new Date(now.getTime() - (INITIAL_SEED_TICKETS.length - idx) * 3600000 * 6).toISOString();
      const updatedAt = new Date(now.getTime() - (INITIAL_SEED_TICKETS.length - idx) * 3600000 * 2).toISOString();

      const newTicket: Ticket = {
        id: String(Date.now() + idx),
        ticket_id: formattedId,
        customer_name: item.customer_name,
        customer_email: item.customer_email,
        subject: item.subject,
        description: item.description,
        status: item.status,
        priority: item.priority,
        category: item.category,
        created_at: createdAt,
        updated_at: updatedAt
      };

      this.data.tickets.push(newTicket);

      // Add a sample initial note
      this.data.notes.push({
        id: `note-${Date.now()}-${idx}`,
        ticket_id: formattedId,
        note_text: `System initialized ticket ${formattedId} for ${item.customer_name}. Priority: ${item.priority}.`,
        author_name: 'Support Bot',
        created_at: createdAt
      });

      if (item.status === 'In Progress') {
        this.data.notes.push({
          id: `note-${Date.now()}-${idx}-2`,
          ticket_id: formattedId,
          note_text: 'Assigned to Senior Support Engineer. Currently analyzing server logs and payload headers.',
          author_name: 'Alex Agent',
          created_at: updatedAt
        });
      }
    });

    this.saveDB();
  }

  public getTickets(filters?: { status?: string; search?: string; category?: string }): Ticket[] {
    let result = [...this.data.tickets];

    if (filters?.status && filters.status !== 'All') {
      result = result.filter(t => t.status.toLowerCase() === filters.status!.toLowerCase());
    }

    if (filters?.category && filters.category !== 'All') {
      result = result.filter(t => t.category.toLowerCase() === filters.category!.toLowerCase());
    }

    if (filters?.search && filters.search.trim() !== '') {
      const query = filters.search.toLowerCase().trim();
      result = result.filter(t =>
        t.ticket_id.toLowerCase().includes(query) ||
        t.customer_name.toLowerCase().includes(query) ||
        t.customer_email.toLowerCase().includes(query) ||
        t.subject.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query)
      );
    }

    // Sort by updated_at descending
    return result.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
  }

  public getTicketById(identifier: string): { ticket: Ticket; notes: Note[] } | null {
    const ticket = this.data.tickets.find(
      t => t.ticket_id.toLowerCase() === identifier.toLowerCase() || t.id === identifier
    );

    if (!ticket) return null;

    const notes = this.data.notes
      .filter(n => n.ticket_id.toLowerCase() === ticket.ticket_id.toLowerCase())
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return { ticket, notes };
  }

  public createTicket(payload: {
    customer_name: string;
    customer_email: string;
    subject: string;
    description: string;
    priority?: 'Low' | 'Medium' | 'High' | 'Urgent';
    category?: 'Technical' | 'Billing' | 'Account' | 'General';
  }): Ticket {
    const formattedId = this.formatTicketId(this.data.next_counter++);
    const nowISO = new Date().toISOString();

    const newTicket: Ticket = {
      id: String(Date.now()),
      ticket_id: formattedId,
      customer_name: payload.customer_name.trim(),
      customer_email: payload.customer_email.trim(),
      subject: payload.subject.trim(),
      description: payload.description.trim(),
      status: 'Open',
      priority: payload.priority || 'Medium',
      category: payload.category || 'General',
      created_at: nowISO,
      updated_at: nowISO
    };

    this.data.tickets.unshift(newTicket);

    // Initial note
    this.data.notes.push({
      id: `note-${Date.now()}`,
      ticket_id: formattedId,
      note_text: `Ticket created by ${payload.customer_name} (${payload.customer_email}).`,
      author_name: 'System',
      created_at: nowISO
    });

    this.saveDB();
    return newTicket;
  }

  public updateTicketStatus(
    identifier: string,
    status: 'Open' | 'In Progress' | 'Closed',
    noteText?: string
  ): Ticket | null {
    const ticket = this.data.tickets.find(
      t => t.ticket_id.toLowerCase() === identifier.toLowerCase() || t.id === identifier
    );

    if (!ticket) return null;

    const oldStatus = ticket.status;
    ticket.status = status;
    ticket.updated_at = new Date().toISOString();

    // Add automatic system note
    const logNote = noteText || `Ticket status updated from "${oldStatus}" to "${status}".`;
    this.data.notes.push({
      id: `note-${Date.now()}`,
      ticket_id: ticket.ticket_id,
      note_text: logNote,
      author_name: 'Support Agent',
      created_at: ticket.updated_at
    });

    this.saveDB();
    return ticket;
  }

  public addNote(identifier: string, note_text: string, author_name: string = 'Support Agent'): Note | null {
    const ticket = this.data.tickets.find(
      t => t.ticket_id.toLowerCase() === identifier.toLowerCase() || t.id === identifier
    );

    if (!ticket) return null;

    const nowISO = new Date().toISOString();
    const newNote: Note = {
      id: `note-${Date.now()}`,
      ticket_id: ticket.ticket_id,
      note_text: note_text.trim(),
      author_name: author_name.trim(),
      created_at: nowISO
    };

    this.data.notes.push(newNote);
    ticket.updated_at = nowISO;
    this.saveDB();

    return newNote;
  }

  public getStats() {
    const total = this.data.tickets.length;
    const open = this.data.tickets.filter(t => t.status === 'Open').length;
    const in_progress = this.data.tickets.filter(t => t.status === 'In Progress').length;
    const closed = this.data.tickets.filter(t => t.status === 'Closed').length;

    return {
      total,
      open,
      in_progress,
      closed
    };
  }
}

export const db = new DBManager();
