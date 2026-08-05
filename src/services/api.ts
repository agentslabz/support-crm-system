import axios from 'axios';
import { CreateTicketDTO, Note, Ticket, TicketStats } from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const TicketService = {
  // Fetch all tickets with optional search, status, category filters
  async getTickets(params?: { status?: string; search?: string; category?: string }): Promise<Ticket[]> {
    const response = await api.get<Ticket[]>('/tickets', { params });
    return response.data;
  },

  // Fetch single ticket with its associated notes
  async getTicketById(ticket_id: string): Promise<{ ticket: Ticket; notes: Note[] }> {
    const response = await api.get<{ ticket: Ticket; notes: Note[] }>(`/tickets/${ticket_id}`);
    return response.data;
  },

  // Fetch statistics summary
  async getStats(): Promise<TicketStats> {
    const response = await api.get<TicketStats>('/tickets/stats');
    return response.data;
  },

  // Create new ticket
  async createTicket(payload: CreateTicketDTO): Promise<Ticket> {
    const response = await api.post<Ticket>('/tickets', payload);
    return response.data;
  },

  // Update ticket status
  async updateStatus(ticket_id: string, status: Ticket['status'], note?: string): Promise<Ticket> {
    const response = await api.put<Ticket>(`/tickets/${ticket_id}`, { status, note });
    return response.data;
  },

  // Add internal note
  async addNote(ticket_id: string, note_text: string, author_name: string = 'Support Agent'): Promise<Note> {
    const response = await api.post<Note>(`/tickets/${ticket_id}/notes`, { note_text, author_name });
    return response.data;
  },

  // Seed demo data
  async seedData(): Promise<{ message: string }> {
    const response = await api.post<{ message: string }>('/seed');
    return response.data;
  }
};
