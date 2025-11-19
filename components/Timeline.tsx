import React from 'react';
import { Booking, BookingStatus, Facility } from '../types';

interface TimelineProps {
  bookings: Booking[];
  facilities: Facility[];
  selectedDate: string;
  onSlotClick: (facilityId: string, time: string) => void;
}

const HOURS = Array.from({ length: 13 }, (_, i) => i + 8); // 8 AM to 8 PM

const Timeline: React.FC<TimelineProps> = ({ bookings, facilities, selectedDate, onSlotClick }) => {
  
  const getBookingForSlot = (facilityId: string, hour: number) => {
    return bookings.find(b => {
      if (b.facilityId !== facilityId || b.date !== selectedDate || b.status === BookingStatus.REJECTED || b.status === BookingStatus.CANCELLED) return false;
      const startH = parseInt(b.startTime.split(':')[0]);
      const endH = parseInt(b.endTime.split(':')[0]);
      return hour >= startH && hour < endH;
    });
  };

  return (
    <div className="overflow-x-auto border rounded-lg shadow-sm bg-white">
      <div className="min-w-[800px]">
        {/* Header */}
        <div className="flex border-b bg-slate-50">
          <div className="w-48 p-3 font-semibold text-slate-600 sticky left-0 bg-slate-50 border-r z-10">Facility</div>
          {HOURS.map(h => (
            <div key={h} className="flex-1 min-w-[60px] text-center p-3 text-sm text-slate-500 border-r last:border-r-0">
              {h}:00
            </div>
          ))}
        </div>

        {/* Rows */}
        {facilities.map(facility => (
          <div key={facility.id} className="flex border-b last:border-b-0 hover:bg-slate-50 transition-colors">
            <div className="w-48 p-3 font-medium text-slate-700 sticky left-0 bg-white border-r z-10 flex items-center gap-2">
               <div className={`w-2 h-2 rounded-full ${facility.isMaintenance ? 'bg-red-500' : 'bg-green-500'}`} />
               <span className="truncate">{facility.name}</span>
            </div>
            {HOURS.map(h => {
              const booking = getBookingForSlot(facility.id, h);
              const isMaintenance = facility.isMaintenance;
              
              return (
                <div 
                  key={h} 
                  onClick={() => !booking && !isMaintenance && onSlotClick(facility.id, `${h.toString().padStart(2, '0')}:00`)}
                  className={`flex-1 min-w-[60px] border-r last:border-r-0 h-12 relative group cursor-pointer
                    ${isMaintenance ? 'bg-gray-100 diagonal-stripes cursor-not-allowed' : ''}
                    ${booking ? '' : 'hover:bg-blue-50'}
                  `}
                >
                  {booking && (
                    <div 
                      className={`absolute inset-1 rounded text-[10px] p-1 leading-tight text-white overflow-hidden
                      ${booking.status === BookingStatus.APPROVED ? 'bg-blue-600' : 'bg-yellow-500'}
                      `}
                      title={`${booking.userName}: ${booking.purpose}`}
                    >
                      {booking.status === BookingStatus.APPROVED ? '' : '⏳ '}
                      {booking.userRole === 'Faculty' ? '👨‍🏫 ' : '🎓 '}
                      {booking.userName.split(' ')[0]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Timeline;