import { Component } from '@angular/core';

interface Tourist {
  name: string;
  email: string;
}

interface Local {
  name: string;
  photo: string;
  verified: boolean;
  ambassador: boolean;
}

interface Booking {
  id: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  tourist: Tourist;
  local: Local;
  activity: string;
  date: string;
  time: string;
  duration: string;
  groupSize: number;
  price: number;
  location: string;
  bookingDate: string;
  comments?: string;
}

interface FilterOption {
  value: string;
  label: string;
  count: number;
}

@Component({
  selector: 'app-admin-booking',
  standalone: false,
  templateUrl: './admin-booking.component.html',
  styleUrl: './admin-booking.component.css'
})
export class AdminBookingComponent {
  bookings: Booking[] = [
    {
      id: 1,
      status: 'pending',
  tourist: { name: 'Marie Dubois', email: 'marie.dubois@email.com' },
      local: { 
        name: 'Ahmed', 
        photo: 'https://png.pngtree.com/png-vector/20231019/ourmid/pngtree-user-profile-avatar-png-image_10211467.png', 
        verified: true, 
        ambassador: false 
      },
      activity: 'Hidden Medina Walk',
      date: '2025-09-15',
      time: '10:00',
      duration: '3h',
      groupSize: 2,
      price: 45,
      location: 'Tunis Medina',
      bookingDate: '2025-08-29',
  comments: 'First time in Tunisia, very excited to discover the medina!'
    },
    {
      id: 2,
      status: 'confirmed',
      tourist: { name: 'John Smith', email: 'john.smith@email.com' },
      local: { 
        name: 'Fatma', 
        photo: 'https://i.etsystatic.com/31548528/r/il/ffde13/5804742914/il_300x300.5804742914_ap2d.jpg', 
        verified: true, 
        ambassador: true 
      },
      activity: 'Traditional Cooking Class',
      date: '2025-09-12',
      time: '14:00',
      duration: '4h',
      groupSize: 1,
      price: 65,
      location: 'Sidi Bou Said',
      bookingDate: '2025-08-25',
      comments: 'Interested in learning authentic Tunisian recipes'
    },
    {
      id: 3,
      status: 'completed',
      tourist: { name: 'Lisa Wagner', email: 'lisa.wagner@email.com' },
      local: { 
        name: 'Mehdi', 
        photo: 'https://static.vecteezy.com/system/resources/previews/048/216/761/non_2x/modern-male-avatar-with-black-hair-and-hoodie-illustration-free-png.png', 
        verified: true, 
        ambassador: false 
      },
      activity: 'Photography Tour',
      date: '2025-08-28',
      time: '09:00',
      duration: '5h',
      groupSize: 3,
      price: 80,
      location: 'Carthage',
      bookingDate: '2025-08-20',
      comments: 'Professional photographer looking for unique shots'
    }
  ];

  selectedBooking: Booking | null = null;
  filter: string = 'all';

  get filteredBookings(): Booking[] {
    if (this.filter === 'all') {
      return this.bookings;
    }
    return this.bookings.filter(booking => booking.status === this.filter);
  }

  get filterOptions(): FilterOption[] {
    return [
      { 
        value: 'all', 
  label: 'All', 
        count: this.bookings.length 
      },
      { 
        value: 'pending', 
        label: 'Pending', 
        count: this.getCountForStatus('pending') 
      },
      { 
        value: 'confirmed', 
        label: 'Confirmed', 
        count: this.getCountForStatus('confirmed') 
      },
      { 
        value: 'completed', 
        label: 'Completed', 
        count: this.getCountForStatus('completed') 
      },
      { 
        value: 'cancelled', 
        label: 'Cancelled', 
        count: this.getCountForStatus('cancelled') 
      }
    ];
  }

  get pendingCount(): number {
    return this.getCountForStatus('pending');
  }

  get confirmedCount(): number {
    return this.getCountForStatus('confirmed');
  }

  get completedCount(): number {
    return this.getCountForStatus('completed');
  }

  get totalRevenue(): number {
    return this.bookings
      .filter(b => b.status === 'completed')
      .reduce((sum, b) => sum + b.price, 0);
  }

  getCountForStatus(status: string): number {
    return this.bookings.filter(b => b.status === status).length;
  }

  setFilter(status: string): void {
    this.filter = status;
  }

  updateBookingStatus(bookingId: number, newStatus: Booking['status']): void {
    this.bookings = this.bookings.map(booking =>
      booking.id === bookingId 
        ? { ...booking, status: newStatus } 
        : booking
    );
  }

  openBookingDetails(booking: Booking): void {
    this.selectedBooking = booking;
  }

  closeModal(event?: Event): void {
    this.selectedBooking = null;
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'pending': return 'Pending';
      case 'confirmed': return 'Confirmed';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  }
}