import React, { useState, useEffect } from 'react';
import { Facility, User, Booking, BookingStatus } from '../types';
import { X, AlertCircle, Check, Calendar, Clock, MapPin, User as UserIcon, Upload, Image as ImageIcon } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedFacility?: Facility;
  selectedDate: string;
  selectedTime?: string; // HH:mm
  currentUser: User;
  onSubmit: (booking: Omit<Booking, 'id' | 'timestamp' | 'status'>) => void;
  existingBookings: Booking[];
}

const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  selectedFacility,
  selectedDate,
  selectedTime,
  currentUser,
  onSubmit,
  existingBookings
}) => {
  const [purpose, setPurpose] = useState('');
  const [participants, setParticipants] = useState(10);
  const [startTime, setStartTime] = useState(selectedTime || '09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [bookingDate, setBookingDate] = useState(selectedDate);
  const [userPhoto, setUserPhoto] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowConfirm(false);
      setError('');
      setBookingDate(selectedDate);
      setUserPhoto(undefined);
    }
    if (selectedTime) {
      setStartTime(selectedTime);
      const nextHour = parseInt(selectedTime.split(':')[0]) + 1;
      setEndTime(`${nextHour.toString().padStart(2, '0')}:00`);
    }
  }, [selectedTime, isOpen, selectedDate]);

  if (!isOpen || !selectedFacility) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('File size too large. Max 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserPhoto(reader.result as string);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Basic validation
    if (participants > selectedFacility.capacity) {
      setError(`Max capacity for this room is ${selectedFacility.capacity}.`);
      return;
    }
    if (startTime >= endTime) {
      setError('End time must be after start time.');
      return;
    }
    if (!userPhoto) {
      setError('Please upload a photo for ID verification.');
      return;
    }

    // Conflict detection
    const hasConflict = existingBookings.some(b => {
      if (b.facilityId !== selectedFacility.id || b.date !== bookingDate || b.status === BookingStatus.REJECTED || b.status === BookingStatus.CANCELLED) return false;
      return (
        (startTime >= b.startTime && startTime < b.endTime) ||
        (endTime > b.startTime && endTime <= b.endTime) ||
        (startTime <= b.startTime && endTime >= b.endTime)
      );
    });

    if (hasConflict) {
      setError('This time slot conflicts with an existing booking.');
      return;
    }

    setShowConfirm(true);
  };

  const handleFinalConfirm = () => {
    onSubmit({
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      facilityId: selectedFacility.id,
      facilityName: selectedFacility.name,
      date: bookingDate,
      startTime,
      endTime,
      purpose,
      participants,
      userPhoto
    });
    onClose();
    setPurpose('');
    setShowConfirm(false);
    setUserPhoto(undefined);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up max-h-[90vh] overflow-y-auto">
        <div className="bg-slate-900 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
          <h2 className="text-white font-semibold text-lg">
            {showConfirm ? 'Confirm Request' : `Book ${selectedFacility.name}`}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
        
        {showConfirm ? (
          <div className="p-6 space-y-6 animate-fade-in">
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-3 text-slate-700">
                <MapPin size={18} className="text-blue-600 flex-shrink-0" />
                <span className="font-medium">{selectedFacility.name}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Calendar size={18} className="text-blue-600 flex-shrink-0" />
                <span className="font-medium">{bookingDate}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Clock size={18} className="text-blue-600 flex-shrink-0" />
                <span className="font-medium">{startTime} - {endTime}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Details</h3>
              
              <div className="flex items-center gap-4 border-b border-slate-100 pb-3">
                 {userPhoto && (
                   <img src={userPhoto} alt="User ID" className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" />
                 )}
                 <div>
                    <div className="text-xs text-slate-500">Booked By</div>
                    <div className="font-medium text-slate-900">{currentUser.name}</div>
                 </div>
              </div>

              <div className="flex justify-between text-sm border-b border-slate-100 pb-2">
                <span className="text-slate-500">Purpose</span>
                <span className="font-medium text-slate-900 max-w-[200px] truncate">{purpose}</span>
              </div>
              <div className="flex justify-between text-sm border-b border-slate-100 pb-2">
                <span className="text-slate-500">Participants</span>
                <span className="font-medium text-slate-900">{participants}</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 border border-slate-300 text-slate-600 rounded-lg font-medium hover:bg-slate-50 transition-colors"
              >
                Back
              </button>
              <button 
                onClick={handleFinalConfirm}
                className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 flex justify-center items-center gap-2"
              >
                <Check size={18} /> Confirm
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleInitialSubmit} className="p-6 space-y-4">
            {error && (
              <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm flex items-center gap-2">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Date</label>
                <input 
                  type="date" 
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Requested By</label>
                <div className="font-medium text-slate-800 py-2">{currentUser.name}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Start Time</label>
                <input 
                  type="time" 
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">End Time</label>
                <input 
                  type="time" 
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Purpose</label>
              <input 
                type="text" 
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g., Study Group, Lecture, Club Meeting"
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Participants</label>
                <input 
                  type="number" 
                  value={participants}
                  onChange={(e) => setParticipants(parseInt(e.target.value))}
                  min={1}
                  max={selectedFacility.capacity}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end">
                 <p className="text-[10px] text-slate-400">Max capacity: {selectedFacility.capacity}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Upload ID / Photo</label>
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:bg-slate-50 transition-colors relative">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handlePhotoUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                {userPhoto ? (
                  <div className="flex items-center justify-center gap-3">
                    <img src={userPhoto} alt="Preview" className="w-10 h-10 rounded-full object-cover" />
                    <span className="text-sm text-green-600 font-medium">Photo Uploaded</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1">
                    <Upload size={20} className="text-slate-400" />
                    <span className="text-sm text-slate-500">Click to upload photo</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2">
              <button 
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
              >
                Next: Review Details
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default BookingModal;