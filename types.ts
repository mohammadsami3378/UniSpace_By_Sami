export enum UserRole {
  STUDENT = 'Student',
  FACULTY = 'Faculty',
  ADMIN = 'Admin'
}

export enum FacilityType {
  CLASSROOM = 'Classroom',
  LAB = 'Lab',
  SEMINAR_HALL = 'Seminar Hall',
  AUDITORIUM = 'Auditorium',
  CONFERENCE_ROOM = 'Conference Room',
  SPORTS = 'Sports Facility'
}

export enum BookingStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  CANCELLED = 'Cancelled'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
}

export interface Facility {
  id: string;
  name: string;
  type: FacilityType;
  capacity: number;
  equipment: string[];
  image: string;
  isMaintenance?: boolean;
  location: string; // Block A, B, etc.
}

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  facilityId: string;
  facilityName: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  purpose: string;
  participants: number;
  status: BookingStatus;
  timestamp: number;
  adminRemark?: string;
  qrCode?: string;
  userPhoto?: string; // Base64 string of the uploaded photo
}

export interface Notification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: number;
  read: boolean;
}