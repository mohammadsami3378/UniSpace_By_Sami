import React, { useState } from 'react';
import { UserRole, User } from '../types';
import { ShieldCheck, GraduationCap, BookOpen, ArrowRight, Mail, Lock, User as UserIcon } from 'lucide-react';

interface AuthProps {
  onLogin: (email: string, password: string) => void;
  onSignup: (user: Omit<User, 'id'> & { password: string }) => void;
  error?: string;
}

type AuthView = 'landing' | 'login' | 'signup';

export const AuthScreen: React.FC<AuthProps> = ({ onLogin, onSignup, error }) => {
  const [view, setView] = useState<AuthView>('landing');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  
  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Signup State
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>(UserRole.STUDENT);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setView('login');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email, password);
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSignup({
      name: newName,
      email: newEmail,
      role: newRole,
      password: newPassword
    });
  };

  // --- Landing Page ---
  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="px-6 py-6 flex justify-between items-center max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-2">
             <div className="bg-blue-600 p-2 rounded-lg">
                <ShieldCheck className="text-white" size={24} />
             </div>
             <span className="font-bold text-xl tracking-tight text-slate-900">UniSpace</span>
          </div>
          <div>
             <button onClick={() => setView('signup')} className="text-slate-600 font-medium hover:text-blue-600 transition-colors px-4">Sign Up</button>
             <button onClick={() => setView('login')} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full font-medium transition-all shadow-lg shadow-blue-200">
               Log In
             </button>
          </div>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 mb-6 tracking-tight">
            Smart Campus <br />
            <span className="text-blue-600">Booking System</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mb-12">
            Seamlessly book classrooms, labs, and sports facilities. 
            Real-time availability, AI-powered scheduling, and QR access control for everyone.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
            {/* Student Card */}
            <div 
              onClick={() => handleRoleSelect(UserRole.STUDENT)}
              className="group bg-white p-8 rounded-2xl shadow-md border border-slate-100 hover:shadow-xl hover:border-blue-200 transition-all cursor-pointer text-left relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full -mr-4 -mt-4 group-hover:bg-blue-100 transition-colors"></div>
              <GraduationCap className="text-blue-600 mb-4 relative z-10" size={40} />
              <h3 className="text-xl font-bold text-slate-900 mb-2 relative z-10">Student Portal</h3>
              <p className="text-slate-500 text-sm mb-6 relative z-10">Book study rooms, sports grounds, and library halls instantly.</p>
              <div className="flex items-center text-blue-600 font-medium text-sm group-hover:translate-x-2 transition-transform">
                Enter Portal <ArrowRight size={16} className="ml-2" />
              </div>
            </div>

            {/* Faculty Card */}
            <div 
              onClick={() => handleRoleSelect(UserRole.FACULTY)}
              className="group bg-white p-8 rounded-2xl shadow-md border border-slate-100 hover:shadow-xl hover:border-indigo-200 transition-all cursor-pointer text-left relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -mr-4 -mt-4 group-hover:bg-indigo-100 transition-colors"></div>
              <BookOpen className="text-indigo-600 mb-4 relative z-10" size={40} />
              <h3 className="text-xl font-bold text-slate-900 mb-2 relative z-10">Faculty Portal</h3>
              <p className="text-slate-500 text-sm mb-6 relative z-10">Schedule lectures, reserve seminar halls, and manage recurring sessions.</p>
              <div className="flex items-center text-indigo-600 font-medium text-sm group-hover:translate-x-2 transition-transform">
                Enter Portal <ArrowRight size={16} className="ml-2" />
              </div>
            </div>

            {/* Admin Card */}
            <div 
              onClick={() => handleRoleSelect(UserRole.ADMIN)}
              className="group bg-white p-8 rounded-2xl shadow-md border border-slate-100 hover:shadow-xl hover:border-slate-300 transition-all cursor-pointer text-left relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-slate-100 rounded-bl-full -mr-4 -mt-4 group-hover:bg-slate-200 transition-colors"></div>
              <ShieldCheck className="text-slate-700 mb-4 relative z-10" size={40} />
              <h3 className="text-xl font-bold text-slate-900 mb-2 relative z-10">Admin Portal</h3>
              <p className="text-slate-500 text-sm mb-6 relative z-10">Manage facility status, approve requests, and oversee campus operations.</p>
              <div className="flex items-center text-slate-700 font-medium text-sm group-hover:translate-x-2 transition-transform">
                Enter Portal <ArrowRight size={16} className="ml-2" />
              </div>
            </div>
          </div>
        </main>
        
        <footer className="py-6 text-center text-slate-400 text-sm">
           © 2024 UniSpace Campus Systems
        </footer>
      </div>
    );
  }

  // --- Login View ---
  if (view === 'login') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8 animate-fade-in-up">
          <button onClick={() => setView('landing')} className="text-slate-400 hover:text-slate-600 mb-6 flex items-center text-sm">
             &larr; Back to Home
          </button>
          
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-slate-900">
              {selectedRole ? `${selectedRole} Login` : 'Welcome Back'}
            </h2>
            <p className="text-slate-500 mt-2">Please enter your credentials to continue.</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-6 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
             <div>
                <label className="block text-xs font-medium text-slate-700 mb-1 uppercase tracking-wide">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    placeholder="name@uni.edu"
                  />
                </div>
             </div>
             <div>
                <label className="block text-xs font-medium text-slate-700 mb-1 uppercase tracking-wide">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    placeholder="••••••••"
                  />
                </div>
             </div>
             
             <button type="submit" className="w-full bg-slate-900 text-white font-medium py-3 rounded-lg hover:bg-slate-800 transition-colors shadow-lg">
               Sign In
             </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
             Don't have an account?{' '}
             <button onClick={() => setView('signup')} className="text-blue-600 font-semibold hover:underline">
               Sign up
             </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Signup View ---
  if (view === 'signup') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8 animate-fade-in-up">
          <button onClick={() => setView('landing')} className="text-slate-400 hover:text-slate-600 mb-6 flex items-center text-sm">
             &larr; Back to Home
          </button>
          
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Create Account</h2>
            <p className="text-slate-500 mt-2">Join UniSpace to manage bookings.</p>
          </div>

          <form onSubmit={handleSignupSubmit} className="space-y-4">
             <div>
                <label className="block text-xs font-medium text-slate-700 mb-1 uppercase tracking-wide">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="text" 
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    placeholder="John Doe"
                  />
                </div>
             </div>

             <div>
                <label className="block text-xs font-medium text-slate-700 mb-1 uppercase tracking-wide">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="email" 
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    placeholder="name@uni.edu"
                  />
                </div>
             </div>

             <div>
                <label className="block text-xs font-medium text-slate-700 mb-1 uppercase tracking-wide">Role</label>
                <div className="relative">
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none bg-white"
                  >
                    <option value={UserRole.STUDENT}>Student</option>
                    <option value={UserRole.FACULTY}>Faculty</option>
                    {/* Admin signup usually restricted, but allowing for demo */}
                    <option value={UserRole.ADMIN}>Admin Staff</option>
                  </select>
                  <div className="absolute right-4 top-3 pointer-events-none text-slate-400">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                  </div>
                </div>
             </div>

             <div>
                <label className="block text-xs font-medium text-slate-700 mb-1 uppercase tracking-wide">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="password" 
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    placeholder="Create a password"
                  />
                </div>
             </div>
             
             <button type="submit" className="w-full bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 mt-2">
               Create Account
             </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
             Already have an account?{' '}
             <button onClick={() => setView('login')} className="text-blue-600 font-semibold hover:underline">
               Log in
             </button>
          </div>
        </div>
      </div>
    );
  }
  return null;
};