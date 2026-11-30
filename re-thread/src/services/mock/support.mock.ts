import { AppError } from '@/shared/types';
import type { SupportContract, CreateTicketData } from '../contracts/support.contract';
import type { ReturnQueueItem } from '../contracts/seller.contract';
import type { Ticket, Order, Listing, RentalBooking } from '@/shared/types';
import { simulateLatency } from './latency';
import { db } from './db';
import { generateId } from '@/shared/lib/id';

const SEED_TICKETS: Ticket[] = [
  {
    id: 'ticket-aarav-1',
    userId: 'user-aarav',
    sellerId: 'seller-kavya',
    orderId: 'order-aarav-past',
    type: 'size',
    description: 'The kurta chest measurement is smaller than specified in listing.',
    photos: ['/mock/kurta.jpg'],
    status: 'resolved',
    returnRequest: { status: 'completed', reason: 'Size mismatch' },
    messages: [
      { from: 'user', text: 'Chest is 38in instead of 40in.', at: '2026-01-10T11:00:00.000Z' },
      { from: 'seller', text: 'Apologies Aarav! Return approved and pickup scheduled.', at: '2026-01-10T14:30:00.000Z' },
    ],
  },
];

function getTickets(): Ticket[] {
  let list = db.get<Ticket[]>('tickets');
  if (!list) {
    list = [...SEED_TICKETS];
    db.set('tickets', list);
  }
  return list;
}

export const supportMock: SupportContract = {
  async listTickets(): Promise<Ticket[]> {
    await simulateLatency();
    const session = db.get<string>('session');
    const tickets = getTickets();
    if (!session) return tickets;
    return tickets.filter((t) => t.userId === session || t.sellerId === session || session === 'user-admin');
  },

  async getTicket(id: string): Promise<Ticket> {
    await simulateLatency();
    const tickets = getTickets();
    const ticket = tickets.find((t) => t.id === id);
    if (!ticket) throw new AppError('not-found', `Ticket ${id} not found.`);
    return ticket;
  },

  async createTicket(data: CreateTicketData): Promise<Ticket> {
    await simulateLatency();
    const session = db.get<string>('session');
    if (!session) throw new AppError('not-authenticated', 'Must be signed in.');

    let sellerId = 'seller-default';
    let returnPolicyEnabled = false;

    if (data.orderId) {
      const orders = db.get<Order[]>('orders') ?? [];
      const order = orders.find((o) => o.id === data.orderId || o.code === data.orderId);
      if (order && order.groups.length > 0) {
        sellerId = order.groups[0]?.sellerId ?? 'seller-default';
        const listingId = order.groups[0]?.listingIds[0];
        if (listingId) {
          const listings = db.get<Listing[]>('listings') ?? [];
          const listing = listings.find((l) => l.id === listingId);
          if (listing) {
            returnPolicyEnabled = listing.returnPolicy.enabled;
          }
        }
      }
    } else if (data.rentalId) {
      const rentals = db.get<RentalBooking[]>('rentals') ?? [];
      const rental = rentals.find((r) => r.id === data.rentalId);
      if (rental) sellerId = rental.sellerId;
    }

    const isSizeOrFit = data.type === 'size' || data.type === 'fit';
    if (data.requestReturn && isSizeOrFit && !returnPolicyEnabled) {
      throw new AppError('validation', 'This seller does not accept returns for size/fit.');
    }

    const shouldRequestReturn = Boolean(data.requestReturn && isSizeOrFit && returnPolicyEnabled);
    const now = new Date().toISOString();

    const newTicket: Ticket = {
      id: `tkt-${generateId().slice(0, 8)}`,
      userId: session,
      sellerId,
      orderId: data.orderId,
      rentalId: data.rentalId,
      type: data.type,
      description: data.description,
      photos: data.photos ?? [],
      status: 'open',
      returnRequest: shouldRequestReturn
        ? { status: 'requested', reason: data.description }
        : undefined,
      messages: [{ from: 'user', text: data.description, at: now }],
    };

    const tickets = getTickets();
    db.set('tickets', [newTicket, ...tickets]);

    if (data.orderId) {
      const returns = db.get<ReturnQueueItem[]>('seller_returns') ?? [];
      const orders = db.get<Order[]>('orders') ?? [];
      const order = orders.find((o) => o.id === data.orderId || o.code === data.orderId);
      const listingId = order?.groups[0]?.listingIds[0] ?? 'listing-s-1';

      returns.unshift({
        orderId: data.orderId,
        listingId,
        reason: data.description,
        requestedAt: now,
        photos: data.photos ?? [],
        type: data.type,
        ticketId: newTicket.id,
      });
      db.set('seller_returns', returns);
    }

    return newTicket;
  },

  async postMessage(ticketId: string, text: string): Promise<Ticket> {
    await simulateLatency();
    const tickets = getTickets();
    const idx = tickets.findIndex((t) => t.id === ticketId);
    if (idx === -1) throw new AppError('not-found', 'Ticket not found.');

    const current = tickets[idx]!;
    const updated: Ticket = {
      ...current,
      messages: [
        ...current.messages,
        { from: 'user', text, at: new Date().toISOString() },
      ],
    };
    tickets[idx] = updated;
    db.set('tickets', tickets);
    return updated;
  },

  async escalate(ticketId: string): Promise<Ticket> {
    await simulateLatency();
    const tickets = getTickets();
    const idx = tickets.findIndex((t) => t.id === ticketId);
    if (idx === -1) throw new AppError('not-found', 'Ticket not found.');

    const current = tickets[idx]!;
    const updated: Ticket = {
      ...current,
      status: 'escalated',
      messages: [
        ...current.messages,
        {
          from: 'admin',
          text: 'Ticket escalated to RE-thread Trust & Safety for mediation.',
          at: new Date().toISOString(),
        },
      ],
    };
    tickets[idx] = updated;
    db.set('tickets', tickets);
    return updated;
  },

  async requestReturn(ticketId: string): Promise<Ticket> {
    await simulateLatency();
    const tickets = getTickets();
    const idx = tickets.findIndex((t) => t.id === ticketId);
    if (idx === -1) throw new AppError('not-found', 'Ticket not found.');

    const current = tickets[idx]!;
    const updated: Ticket = {
      ...current,
      returnRequest: { status: 'requested', reason: current.description },
    };
    tickets[idx] = updated;
    db.set('tickets', tickets);
    return updated;
  },
};
