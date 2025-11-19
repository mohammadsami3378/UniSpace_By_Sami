import { Facility, FacilityType, User, UserRole, Booking, BookingStatus } from './types';

export const MOCK_USERS: (User & { password?: string })[] = [
  { id: 'u1', name: 'Alex Student', role: UserRole.STUDENT, email: 'alex@uni.edu', password: '123' },
  { id: 'u2', name: 'Prof. Johnson', role: UserRole.FACULTY, email: 'johnson@uni.edu', password: '123' },
  { id: 'u3', name: 'Admin Staff', role: UserRole.ADMIN, email: 'admin@uni.edu', password: '123' },
];

export const FACILITIES: Facility[] = [
  {
    id: 'f1',
    name: 'Lecture Hall A-101',
    type: FacilityType.CLASSROOM,
    capacity: 60,
    equipment: ['Projector', 'Whiteboard', 'Audio System'],
    image: 'https://picsum.photos/400/300?random=1',
    location: 'Block A'
  },
  {
    id: 'f2',
    name: 'Computer Lab C-204',
    type: FacilityType.LAB,
    capacity: 30,
    equipment: ['30 PCs', 'Projector', 'High-speed Internet'],
    image: 'https://picsum.photos/400/300?random=2',
    location: 'Block C'
  },
  {
    id: 'f3',
    name: 'Main Auditorium',
    type: FacilityType.AUDITORIUM,
    capacity: 500,
    equipment: ['Stage', 'Advanced Sound', 'Lighting Rig'],
    image: 'https://picsum.photos/400/300?random=3',
    location: 'Central Block'
  },
  {
    id: 'f4',
    name: 'Seminar Hall B-1',
    type: FacilityType.SEMINAR_HALL,
    capacity: 100,
    equipment: ['Video Conferencing', 'Podium'],
    image: 'https://picsum.photos/400/300?random=4',
    location: 'Block B'
  },
  {
    id: 'f5',
    name: 'Conference Room Executive',
    type: FacilityType.CONFERENCE_ROOM,
    capacity: 12,
    equipment: ['Smart TV', 'Conference Phone'],
    image: 'https://picsum.photos/400/300?random=5',
    location: 'Admin Block'
  },
  {
    id: 'f6',
    name: 'Indoor Sports Complex',
    type: FacilityType.SPORTS,
    capacity: 50,
    equipment: ['Badminton Court', 'Table Tennis'],
    image: 'https://picsum.photos/400/300?random=6',
    location: 'Sports Block'
  }
];

// Helper to get today's date string
const today = new Date().toISOString().split('T')[0];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'b1',
    userId: 'u2',
    userName: 'Prof. Johnson',
    userRole: UserRole.FACULTY,
    facilityId: 'f1',
    facilityName: 'Lecture Hall A-101',
    date: today,
    startTime: '09:00',
    endTime: '11:00',
    purpose: 'Advanced Physics Lecture',
    participants: 45,
    status: BookingStatus.APPROVED,
    timestamp: Date.now() - 100000,
    qrCode: 'valid-qr-b1'
  },
  {
    id: 'b2',
    userId: 'u1',
    userName: 'Alex Student',
    userRole: UserRole.STUDENT,
    facilityId: 'f6',
    facilityName: 'Indoor Sports Complex',
    date: today,
    startTime: '16:00',
    endTime: '17:00',
    purpose: 'Badminton Practice',
    participants: 4,
    status: BookingStatus.PENDING,
    timestamp: Date.now() - 50000
  }
];