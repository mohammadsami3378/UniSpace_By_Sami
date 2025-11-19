import React from 'react';
import { Booking, UserRole } from '../types';
import { X, Calendar, Clock, MapPin, CheckCircle, ScanLine, User, BadgeCheck } from 'lucide-react';

interface QRCheckInProps {
  booking: Booking;
  onClose: () => void;
}

const QRCheckIn: React.FC<QRCheckInProps> = ({ booking, onClose }) => {
  const dateObj = new Date(booking.date);
  const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });

  // Create a rich data payload acting as a digital RFID tag
  // Note: We reference the photo existence here, but don't embed the full base64 to keep QR scannable
  const rfidPayload = JSON.stringify({
    aid: booking.id,           // Access ID
    uid: booking.userId,       // User ID
    user: booking.userName,    // User Name
    fid: booking.facilityId,   // Facility ID
    ts_start: `${booking.date}T${booking.startTime}`,
    ts_end: `${booking.date}T${booking.endTime}`,
    type: "ENTRY_PASS",
    verified: true,
    has_photo: !!booking.userPhoto
  });

  const encodedQrData = encodeURIComponent(rfidPayload);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in overflow-y-auto">
       <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden relative animate-scale-in my-4">
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors z-10"
          >
            <X size={20} />
          </button>

          {/* Header Ticket Stub Style */}
          <div className="bg-blue-600 p-8 text-center relative overflow-hidden">
             {/* Decorative Background Pattern */}
             <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
             
             <div className="relative z-10 flex flex-col items-center">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-3 backdrop-blur-sm border border-white/30">
                    <CheckCircle className="text-white" size={24} />
                </div>
                <h3 className="text-white font-bold text-2xl tracking-tight">Entry Approved</h3>
                <p className="text-blue-100 text-sm mt-1">Digital Access Pass Generated</p>
             </div>
          </div>

          <div className="p-6 flex flex-col items-center bg-white relative">
             {/* Perforation notches for ticket look */}
             <div className="absolute -top-3 left-0 w-6 h-6 bg-slate-900/80 rounded-full"></div>
             <div className="absolute -top-3 right-0 w-6 h-6 bg-slate-900/80 rounded-full"></div>

             {/* Authorized User Section with Photo */}
             <div className="w-full bg-slate-50 rounded-xl p-3 mb-6 border border-slate-100 flex items-center gap-3">
                <div className="relative">
                  {booking.userPhoto ? (
                    <img 
                      src={booking.userPhoto} 
                      alt="User ID" 
                      className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center border-2 border-white shadow-md">
                      <User size={24} className="text-slate-400" />
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-0.5 border-2 border-white">
                    <BadgeCheck size={12} />
                  </div>
                </div>
                <div>
                   <div className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">Authorized User</div>
                   <div className="font-bold text-slate-900 leading-tight">{booking.userName}</div>
                   <div className={`text-[10px] px-2 py-0.5 rounded-full inline-block mt-1 font-medium ${
                     booking.userRole === UserRole.FACULTY ? 'bg-indigo-100 text-indigo-700' :
                     booking.userRole === UserRole.ADMIN ? 'bg-purple-100 text-purple-700' :
                     'bg-blue-100 text-blue-700'
                   }`}>
                     {booking.userRole}
                   </div>
                </div>
             </div>

             {/* QR Code with Embedded Data */}
             <div className="bg-white p-3 rounded-xl shadow-lg border border-slate-100 mb-4 relative group">
               <div className="absolute inset-0 border-2 border-blue-500/20 rounded-xl pointer-events-none"></div>
               <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodedQrData}`} 
                  alt="RFID Data QR" 
                  className="w-48 h-48 object-contain rounded-lg"
               />
               <div className="absolute bottom-1 right-1 bg-white/90 p-1 rounded-md flex items-center gap-1 text-[10px] font-bold text-slate-500 shadow-sm border">
                  <ScanLine size={12} />
                  <span>SCAN ME</span>
               </div>
             </div>

             <div className="flex items-center gap-2 mb-6 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Live Access Token Active</span>
             </div>

             {/* Confirmation ID */}
             <div className="text-center mb-6 w-full">
               <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Confirmation ID</div>
               <div className="font-mono text-2xl text-slate-900 font-bold tracking-wider bg-slate-50 px-4 py-2 rounded-lg border border-slate-200 w-full">
                 {booking.id.toUpperCase()}
               </div>
             </div>
             
             {/* Details Card */}
             <div className="w-full space-y-4">
                <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mt-0.5">
                        <Calendar size={16} />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase font-semibold">Date & Day</p>
                        <p className="text-sm font-bold text-slate-900">{dayName}, {booking.date}</p>
                    </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mt-0.5">
                        <Clock size={16} />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase font-semibold">Time Slot</p>
                        <p className="text-sm font-bold text-slate-900">{booking.startTime} - {booking.endTime}</p>
                    </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mt-0.5">
                        <MapPin size={16} />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase font-semibold">Facility</p>
                        <p className="text-sm font-bold text-slate-900">{booking.facilityName}</p>
                    </div>
                </div>
             </div>
          </div>
          
          <div className="bg-slate-50 p-6 border-t border-slate-100">
             <button 
               onClick={onClose}
               className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200 flex items-center justify-center gap-2"
             >
               <X size={18} /> Close Digital Pass
             </button>
             <p className="text-[10px] text-slate-400 uppercase tracking-wide text-center mt-4">UniSpace Secure Access Control</p>
          </div>
       </div>
    </div>
  );
};

export default QRCheckIn;