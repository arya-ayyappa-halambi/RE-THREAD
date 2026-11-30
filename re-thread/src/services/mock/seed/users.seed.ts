import { db } from '../db';
import type { User } from '@/shared/types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user-aarav',
    name: 'Aarav Patel',
    email: 'aarav.patel@gmail.com',
    phone: '+91 98450 12345',
    locality: 'Koramangala',
    role: 'user',
    twoFactorEnabled: false,
    address: {
      line1: '#42, 12th Main Road, 4th Block',
      locality: 'Koramangala',
      city: 'Bengaluru',
      pincode: '560034',
      isDefault: true,
    },
    sizing: {
      topSize: 'M',
      bottomSize: '32',
      shoeSize: 'UK 9',
      ethnicSize: '40',
    },
    ecoImpact: {
      co2SavedKg: 48.5,
      waterSavedLiters: 18200,
      garmentsRehomed: 6,
    },
    interests: { occasions: ['brunch', 'resort', 'club'], categories: ['men'] },
    createdAt: '2025-06-12T10:00:00.000Z',
  },
  {
    id: 'user-meera',
    name: 'Meera Rao',
    email: 'meera.rao@outlook.com',
    phone: '+91 97400 54321',
    locality: 'Indiranagar',
    role: 'user',
    twoFactorEnabled: true,
    address: {
      line1: 'Flat 302, Palm Meadows, 100ft Road',
      locality: 'Indiranagar',
      city: 'Bengaluru',
      pincode: '560038',
      isDefault: true,
    },
    sizing: {
      topSize: 'S',
      bottomSize: '28',
      shoeSize: 'UK 6',
      ethnicSize: '36',
    },
    ecoImpact: {
      co2SavedKg: 32.0,
      waterSavedLiters: 12400,
      garmentsRehomed: 4,
    },
    interests: { occasions: ['daily', 'college', 'party'], categories: ['women'] },
    createdAt: '2026-02-15T14:30:00.000Z',
  },
  {
    id: 'user-kavya',
    name: 'Kavya Sharma',
    email: 'kavya.sharma@yahoo.com',
    phone: '+91 99800 67890',
    locality: 'HSR Layout',
    role: 'user',
    sellerProfileId: 'seller-kavya',
    twoFactorEnabled: true,
    address: {
      line1: 'Boutique Studio 4B, 27th Main, Sector 1',
      locality: 'HSR Layout',
      city: 'Bengaluru',
      pincode: '560102',
      isDefault: true,
    },
    bankDetails: {
      accountName: 'Kavya Sharma Designs',
      bankName: 'HDFC Bank Ltd, HSR Layout',
      accountNumberMasked: '•••• •••• 4892',
      ifsc: 'HDFC0001042',
    },
    interests: { occasions: ['festive', 'brunch', 'date'], categories: ['women'] },
    createdAt: '2024-11-01T09:00:00.000Z',
  },
  {
    id: 'user-thread-co',
    name: 'Vikram Mehta (Thread & Co.)',
    email: 'store@threadandco.in',
    phone: '+91 98800 11223',
    locality: 'Indiranagar',
    role: 'user',
    sellerProfileId: 'seller-thread-co',
    twoFactorEnabled: true,
    address: {
      line1: 'Thread & Co. Flagship, 100ft Road',
      locality: 'Indiranagar',
      city: 'Bengaluru',
      pincode: '560038',
      isDefault: true,
    },
    bankDetails: {
      accountName: 'Thread & Co. Apparel Pvt Ltd',
      bankName: 'ICICI Bank Ltd, Indiranagar',
      accountNumberMasked: '•••• •••• 8190',
      ifsc: 'ICIC0000284',
    },
    interests: { occasions: ['wedding', 'formal', 'party'], categories: ['men', 'women', 'unisex'] },
    createdAt: '2024-03-10T08:00:00.000Z',
  },
  {
    id: 'user-admin',
    name: 'RE-thread Admin',
    email: 'admin@re-thread.in',
    phone: '+91 80 4123 9000',
    locality: 'Bengaluru',
    role: 'admin',
    twoFactorEnabled: true,
    address: {
      line1: 'RE-Thread Operations HQ, Embassy Tech Village',
      locality: 'Outer Ring Road',
      city: 'Bengaluru',
      pincode: '560103',
      isDefault: true,
    },
    adminStaffInfo: {
      employeeId: 'RT-ADMIN-001',
      clearanceLevel: 'Tier 4 - Superadmin',
      department: 'Platform Governance & Catalog QC',
    },
    interests: { occasions: [], categories: [] },
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'user-rohan',
    name: 'Rohan Gupta',
    email: 'rohan.g@gmail.com',
    phone: '+91 91234 56789',
    locality: 'Jayanagar',
    role: 'user',
    sellerProfileId: 'seller-rohan',
    twoFactorEnabled: false,
    interests: { occasions: ['daily', 'gym', 'weekend-getaway'], categories: ['men'] },
    createdAt: '2025-01-18T11:00:00.000Z',
  },
  {
    id: 'user-ananya',
    name: 'Ananya Iyer',
    email: 'ananya.iyer@gmail.com',
    phone: '+91 98765 43210',
    locality: 'Malleshwaram',
    role: 'user',
    sellerProfileId: 'seller-ananya',
    twoFactorEnabled: false,
    interests: { occasions: ['wedding', 'festive'], categories: ['women'] },
    createdAt: '2025-04-05T16:00:00.000Z',
  },
];

export function seedUsers(): void {
  const existing = db.get<User[]>('users');
  if (existing && existing.length > 0) {
    // Ensure all existing mock users have hasPassword flag set if missing
    const patched = existing.map((u) => ({
      ...u,
      hasPassword: u.hasPassword ?? (u.authProvider === 'google' ? false : true),
      password: u.password ?? (u.hasPassword !== false ? 'password123' : undefined),
    }));
    db.set<User[]>('users', patched);
    return;
  }
  const enriched = INITIAL_USERS.map((u) => ({
    ...u,
    hasPassword: true,
    password: 'password123',
    authProvider: 'password' as const,
  }));
  db.set<User[]>('users', enriched);
}
