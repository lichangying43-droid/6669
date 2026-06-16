/**
 * Shared Type Definitions for the Romantic Wedding/Bridal Booking Applet
 */

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  createdAt: string;
}

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed'
}

export interface Booking {
  id: string;
  userId: string;
  ordererName: string;
  phone: string;
  email: string;
  pickupDate: string;
  pickupTime: string;
  paymentCategory: string;
  packageName: string;
  price: number;
  status: BookingStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BridalPackage {
  id: string;
  name: string;
  chName: string;
  price: number;
  description: string;
  duration: string;
  rating: number;
  image: string;
  tags: string[];
}
