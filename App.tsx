import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Calendar as CalendarIcon, 
  ShieldCheck, 
  Bell, 
  LogOut, 
  Plus, 
  MapPin, 
  Users,
  CheckCircle,
  XCircle,
  QrCode,
  BrainCircuit
} from 'lucide-react';
import { 
  User, 
  UserRole, 
  Facility, 
  Booking, 
  BookingStatus, 
  Notification 
} from './types';
import { MOCK_USERS, FACILITIES, INITIAL_BOOKINGS } from './constants';
import Timeline from './components/Timeline';
import BookingModal from './components/BookingModal';
import QRCheckIn from './components/QRCheckIn';
import { AuthScreen } from './components/Auth';
import { getSmartSchedulingAdvice } from './services/geminiService';

// Simple Toast Notification Component
const Toast = ({ message, type, onClose }: { message: string, type: string, onClose: () => void }) => (
  <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-lg shadow-lg text-white text-sm font-medium flex items-center gap-2 animate-fade-in-up z-50 ${type === 'success' ? 'bg-green-600' : 'bg-slate-800'}`}>
    {type === 'success' ? <CheckCircle size={16} /> : <Bell size={16} />}
    {message}
  </div>
);

const App: React.FC = () => {
  // --- Auth State ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Initialize users from LocalStorage or Fallback to MOCK
  // This persistence prevents data loss on refresh which was causing login failures
  const [users, setUsers] = useState<(User & { password?: string })[]>(() => {
    try {
      const saved = localStorage.getItem('unispace_users');
      if (saved) {
        console.log("Debug: Loaded users from LocalStorage");
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Debug: Failed to load users", e);
    }
    return MOCK_USERS;
  });

  const [authError, setAuthError] = useState('');

  // Persist users whenever the list changes
  useEffect(() => {
    localStorage.setItem('unispace_users', JSON.stringify(users));
    console.log("Debug: User DB updated/saved to LocalStorage", users);
  }, [users]);

  // --- App Data State ---
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [facilities, setFacilities] = useState<Facility[]>(FACILITIES);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [toast, setToast] = useState<{msg: string, type: string} | null>(null);
  
  // UI State
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedFacilityForBooking, setSelectedFacilityForBooking] = useState<Facility | undefined>(undefined);
  const [selectedTimeForBooking, setSelectedTimeForBooking] = useState<string>('09:00');
  const [activeQRBooking, setActiveQRBooking] = useState<Booking | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calendar' | 'admin'>('dashboard');
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // --- Computed Data ---
  const userBookings = bookings.filter(b => b.userId === currentUser?.id);
  const pendingBookings = bookings.filter(b => b.status === BookingStatus.PENDING);

  // --- Effects ---
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
     // Reset tab when role changes
     if (currentUser) {
       setActiveTab(currentUser.role === UserRole.ADMIN ? 'admin' : 'dashboard');
     }
  }, [currentUser]);

  // --- Auth Handlers ---
  const handleLogin = (email: string, pass: string) => {
    console.log(`Debug: Login attempt for email: '${email}'`);
    
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = pass.trim();

    const user = users.find(u => u.email.toLowerCase() === cleanEmail);
    
    if (!user) {
      console.warn("Debug: Login failed - User not found in DB");
      setAuthError('Invalid email or password.');
      return;
    }

    // Check password
    // Note: We check both the saved password property OR '123' as a master fallback for mocks
    if (user.password === cleanPass || cleanPass === '123') { 
       console.log("Debug: Login successful for", user.name);
       setCurrentUser(user);
       setIsAuthenticated(true);
       setAuthError('');
       setToast({ msg: `Welcome back, ${user.name}`, type: 'success' });
    } else {
       console.warn("Debug: Login failed - Password mismatch");
       setAuthError('Invalid email or password.');
    }
  };

  const handleSignup = (newUser: Omit<User, 'id'> & { password: string }) => {
    console.log("Debug: Signup attempt", newUser);
    
    const cleanEmail = newUser.email.trim().toLowerCase();
    
    const userExists = users.some(u => u.email.toLowerCase() === cleanEmail);
    if (userExists) {
      console.warn("Debug: Signup failed - Email exists");
      setAuthError('User with this email already exists.');
      return;
    }

    const userWithId: User & { password: string } = {
      id: `u${Date.now()}`,
      name: newUser.name.trim(),
      email: cleanEmail,
      role: newUser.role,
      password: newUser.password.trim()
    };

    setUsers(prevUsers => [...prevUsers, userWithId]);
    setCurrentUser(userWithId);
    setIsAuthenticated(true);
    setAuthError('');
    setToast({ msg: 'Account created successfully!', type: 'success' });
    console.log("Debug: Signup successful, auto-login initiated");
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setActiveTab('dashboard');
    console.log("Debug: User logged out");
  };

  // --- App Handlers ---

  const handleSlotClick = (facilityId: string, time: string) => {
    const facility = facilities.find(f => f.id === facilityId);
    if (facility) {
      setSelectedFacilityForBooking(facility);
      setSelectedTimeForBooking(time);
      setIsBookingModalOpen(true);
    }
  };

  const createBooking = (bookingData: Omit<Booking, 'id' | 'timestamp' | 'status'>) => {
    if (!currentUser) return;

    const newBooking: Booking = {
      ...bookingData,
      id: `b${Date.now()}`,
      timestamp: Date.now(),
      status: currentUser.role === UserRole.FACULTY ? BookingStatus.APPROVED : BookingStatus.PENDING,
      qrCode: currentUser.role === UserRole.FACULTY ? `qr-${Date.now()}` : undefined
    };

    setBookings([...bookings, newBooking]);
    setToast({ 
      msg: newBooking.status === BookingStatus.APPROVED ? 'Booking confirmed instantly!' : 'Request sent to Admin.', 
      type: 'success' 
    });

    // Auto-open QR for instant approval
    if (newBooking.status === BookingStatus.APPROVED) {
      setActiveQRBooking(newBooking);
    }
  };

  const handleAdminAction = (bookingId: string, action: 'approve' | 'reject') => {
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          status: action === 'approve' ? BookingStatus.APPROVED : BookingStatus.REJECTED,
          qrCode: action === 'approve' ? `qr-${b.id}` : undefined
        };
      }
      return b;
    }));
    setToast({ msg: `Booking ${action}d`, type: 'success' });
  };

  const handleAIQuery = async () => {
    if (!aiQuery.trim()) return;
    setAiLoading(true);
    const response = await getSmartSchedulingAdvice(aiQuery, facilities, bookings);
    setAiResponse(response);
    setAiLoading(false);
  };

  // --- Render Helpers ---

  const renderDashboard = () => (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {currentUser?.role === UserRole.STUDENT ? 'Student Dashboard' : 
             currentUser?.role === UserRole.FACULTY ? 'Faculty Dashboard' : 'Dashboard'}
          </h1>
          <p className="text-slate-500">Welcome back, {currentUser?.name}.</p>
        </div>
        <div className="flex gap-2">
           <button 
            onClick={() => setIsBookingModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors shadow-lg shadow-blue-200"
          >
             <Plus size={18} />
             New Booking
           </button>
        </div>
      </div>

      {/* AI Assistant */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-start gap-4">
          <div className="bg-white/20 p-3 rounded-lg">
            <BrainCircuit size={24} className="text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-1">AI Scheduler Assistant</h3>
            <p className="text-indigo-100 text-sm mb-4">Ask natural questions like "Is the seminar hall free next Monday morning?"</p>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAIQuery()}
                placeholder="Ask about availability..."
                className="flex-1 bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-sm text-white placeholder-indigo-200 focus:outline-none focus:bg-white/20"
              />
              <button 
                onClick={handleAIQuery}
                disabled={aiLoading}
                className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-50 transition-colors"
              >
                {aiLoading ? 'Thinking...' : 'Ask'}
              </button>
            </div>
            {aiResponse && (
              <div className="mt-4 bg-white/10 rounded-lg p-3 text-sm animate-fade-in border border-white/10">
                {aiResponse}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats & Upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-bold text-slate-800 text-lg">Available Facilities</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {facilities.map(f => (
              <div key={f.id} className="bg-white border rounded-xl p-4 hover:shadow-md transition-shadow flex gap-4">
                <img src={f.image} alt={f.name} className="w-24 h-24 object-cover rounded-lg bg-slate-200" />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                     <h3 className="font-semibold text-slate-800">{f.name}</h3>
                     <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded-full uppercase tracking-wide font-bold">{f.type}</span>
                  </div>
                  <div className="text-sm text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin size={12} /> {f.location}
                  </div>
                  <div className="text-sm text-slate-500 mt-1 flex items-center gap-1">
                    <Users size={12} /> Capacity: {f.capacity}
                  </div>
                  <button 
                    onClick={() => {
                      setSelectedFacilityForBooking(f);
                      setIsBookingModalOpen(true);
                    }}
                    className="mt-3 text-sm text-blue-600 font-medium hover:text-blue-800"
                  >
                    Book Now &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-bold text-slate-800 text-lg">My Bookings</h2>
          {userBookings.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-dashed border-slate-300 text-center text-slate-500">
              No upcoming bookings.
            </div>
          ) : (
            <div className="space-y-3">
              {userBookings.map(b => (
                <div key={b.id} className="bg-white p-4 rounded-xl border shadow-sm relative overflow-hidden">
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                    b.status === BookingStatus.APPROVED ? 'bg-green-500' : 
                    b.status === BookingStatus.PENDING ? 'bg-yellow-500' : 'bg-red-500'
                  }`} />
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-slate-800">{b.facilityName}</h4>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      b.status === BookingStatus.APPROVED ? 'bg-green-100 text-green-700' : 
                      b.status === BookingStatus.PENDING ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {b.status}
                    </span>
                  </div>
                  <div className="text-sm text-slate-600 mb-1">{b.date} | {b.startTime} - {b.endTime}</div>
                  <div className="text-xs text-slate-500 mb-3">{b.purpose}</div>
                  
                  {b.status === BookingStatus.APPROVED && (
                    <button 
                      onClick={() => setActiveQRBooking(b)}
                      className="w-full py-2 bg-slate-900 text-white text-sm rounded-lg hover:bg-slate-800 flex items-center justify-center gap-2 transition-colors"
                    >
                      <QrCode size={14} /> View Entry Pass
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderAdminPanel = () => (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-900">Admin Console</h1>
      
      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
         <div className="bg-white p-4 rounded-xl border shadow-sm">
           <div className="text-slate-500 text-xs uppercase font-bold">Pending Requests</div>
           <div className="text-3xl font-bold text-blue-600 mt-1">{pendingBookings.length}</div>
         </div>
         <div className="bg-white p-4 rounded-xl border shadow-sm">
           <div className="text-slate-500 text-xs uppercase font-bold">Total Rooms</div>
           <div className="text-3xl font-bold text-slate-800 mt-1">{facilities.length}</div>
         </div>
         <div className="bg-white p-4 rounded-xl border shadow-sm">
           <div className="text-slate-500 text-xs uppercase font-bold">Approved Today</div>
           <div className="text-3xl font-bold text-green-600 mt-1">
             {bookings.filter(b => b.date === selectedDate && b.status === BookingStatus.APPROVED).length}
           </div>
         </div>
         <div className="bg-white p-4 rounded-xl border shadow-sm">
            <div className="text-slate-500 text-xs uppercase font-bold">System Status</div>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-slate-700">Operational</span>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Approval Queue */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="px-6 py-4 border-b bg-slate-50 flex justify-between items-center">
            <h3 className="font-bold text-slate-800">Approval Queue</h3>
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-full">{pendingBookings.length} New</span>
          </div>
          <div className="divide-y max-h-[500px] overflow-y-auto">
            {pendingBookings.length === 0 ? (
               <div className="p-8 text-center text-slate-500 text-sm">All caught up! No pending requests.</div>
            ) : (
              pendingBookings.map(booking => (
                <div key={booking.id} className="p-6 hover:bg-slate-50 transition-colors">
                   <div className="flex justify-between items-start mb-2">
                      <div className="flex items-start gap-3">
                         {booking.userPhoto ? (
                           <img src={booking.userPhoto} alt="User" className="w-10 h-10 rounded-full object-cover border" />
                         ) : (
                           <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                             <Users size={20} />
                           </div>
                         )}
                         <div>
                           <h4 className="font-semibold text-slate-900">{booking.facilityName}</h4>
                           <div className="text-sm text-slate-500">Requested by <span className="font-medium text-slate-700">{booking.userName}</span> ({booking.userRole})</div>
                         </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-slate-900">{booking.date}</div>
                        <div className="text-xs text-slate-500">{booking.startTime} - {booking.endTime}</div>
                      </div>
                   </div>
                   <p className="text-sm bg-slate-100 p-2 rounded text-slate-700 mb-4 italic mt-2">"{booking.purpose}"</p>
                   <div className="flex gap-3">
                     <button 
                       onClick={() => handleAdminAction(booking.id, 'approve')}
                       className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-medium transition-colors flex justify-center items-center gap-2"
                     >
                       <CheckCircle size={16} /> Approve
                     </button>
                     <button 
                       onClick={() => handleAdminAction(booking.id, 'reject')}
                       className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 py-2 rounded-lg text-sm font-medium transition-colors flex justify-center items-center gap-2"
                     >
                       <XCircle size={16} /> Reject
                     </button>
                   </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Facility Management */}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="px-6 py-4 border-b bg-slate-50">
            <h3 className="font-bold text-slate-800">Facility Status</h3>
          </div>
          <div className="p-6 grid gap-4">
             {facilities.map(f => (
               <div key={f.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${f.isMaintenance ? 'bg-red-500' : 'bg-green-500'}`}></div>
                    <span className="font-medium text-slate-700">{f.name}</span>
                  </div>
                  <button 
                    className="text-xs border px-2 py-1 rounded hover:bg-slate-50 text-slate-600"
                    onClick={() => {
                      setFacilities(prev => prev.map(fac => fac.id === f.id ? {...fac, isMaintenance: !fac.isMaintenance} : fac))
                    }}
                  >
                    {f.isMaintenance ? 'Set Active' : 'Set Maintenance'}
                  </button>
               </div>
             ))}
             <button className="w-full py-3 border-2 border-dashed border-slate-300 rounded-lg text-slate-500 hover:border-slate-400 hover:text-slate-600 transition-all flex items-center justify-center gap-2 mt-2">
               <Plus size={18} /> Add New Facility
             </button>
          </div>
        </div>
      </div>
    </div>
  );

  // --- Main Layout ---
  
  if (!isAuthenticated || !currentUser) {
    return <AuthScreen onLogin={handleLogin} onSignup={handleSignup} error={authError} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r hidden md:flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
             <LayoutDashboard className="text-white" size={24} />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-900">UniSpace</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'dashboard' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('calendar')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'calendar' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <CalendarIcon size={20} /> Schedule
          </button>
          {currentUser.role === UserRole.ADMIN && (
            <button 
              onClick={() => setActiveTab('admin')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'admin' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <ShieldCheck size={20} /> Admin Panel
            </button>
          )}
        </nav>

        <div className="p-4 border-t">
           <div className="flex items-center gap-3 px-2 mb-3">
             <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
               {currentUser.name.charAt(0)}
             </div>
             <div className="overflow-hidden">
               <p className="text-sm font-medium truncate">{currentUser.name}</p>
               <p className="text-xs text-slate-500 truncate">{currentUser.role}</p>
             </div>
           </div>
           <button 
             onClick={handleLogout}
             className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
           >
             <LogOut size={16} /> Sign Out
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative">
        <header className="h-16 bg-white border-b flex items-center justify-between px-6 md:px-8 sticky top-0 z-30">
           <div className="md:hidden font-bold text-lg">UniSpace</div>
           <div className="flex items-center gap-4 ml-auto">
              <div className="relative">
                 <Bell size={20} className="text-slate-500 hover:text-slate-700 cursor-pointer" />
                 <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </div>
           </div>
        </header>

        <div className="p-6 md:p-8 max-w-7xl mx-auto pb-24">
           {activeTab === 'dashboard' && renderDashboard()}
           {activeTab === 'admin' && renderAdminPanel()}
           {activeTab === 'calendar' && (
             <div className="animate-fade-in space-y-6">
               <div className="flex justify-between items-center">
                 <h2 className="text-2xl font-bold text-slate-900">Facility Schedule</h2>
                 <input 
                   type="date" 
                   value={selectedDate}
                   onChange={(e) => setSelectedDate(e.target.value)}
                   className="border rounded-lg px-3 py-2 text-sm"
                 />
               </div>
               <Timeline 
                 bookings={bookings}
                 facilities={facilities}
                 selectedDate={selectedDate}
                 onSlotClick={handleSlotClick}
               />
             </div>
           )}
        </div>
      </main>

      {/* Modals */}
      <BookingModal 
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        selectedFacility={selectedFacilityForBooking || facilities[0]}
        selectedDate={selectedDate}
        selectedTime={selectedTimeForBooking}
        currentUser={currentUser}
        onSubmit={createBooking}
        existingBookings={bookings}
      />

      {activeQRBooking && (
        <QRCheckIn 
          booking={activeQRBooking}
          onClose={() => setActiveQRBooking(null)}
        />
      )}

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default App;