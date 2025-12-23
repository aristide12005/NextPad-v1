import React, { useState } from 'react';
import { X, CalendarClock, Zap } from 'lucide-react';
import { Property } from '../types';

interface ApplicationModalProps {
  property: Property;
  onClose: () => void;
  onSubmit: () => void;
  activeCount: number;
}

export const ApplicationModal: React.FC<ApplicationModalProps> = ({ property, onClose, onSubmit, activeCount }) => {
  // Simple form for contact (simulated)
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-fade-in-up">
        
        <div className="bg-gray-900 p-6 flex justify-between items-start text-white">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                Quick Request
            </h2>
            <p className="text-gray-400 text-sm mt-1">Request a visit for {property.title}</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
            <div className="mb-6 bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-center justify-between">
                <div>
                    <p className="text-xs font-bold text-blue-800 uppercase">Active Slots</p>
                    <p className="text-blue-600 text-sm">You are using slot {activeCount + 1} of 3.</p>
                </div>
                <div className="flex gap-1">
                    {[1, 2, 3].map(i => (
                        <div key={i} className={`w-3 h-3 rounded-full ${i <= activeCount + 1 ? 'bg-blue-500' : 'bg-gray-200'}`}></div>
                    ))}
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                  <input 
                    required 
                    className="w-full px-4 py-3 bg-gray-50 border-gray-200 border rounded-xl focus:ring-2 focus:ring-gray-900 outline-none"
                    placeholder="Enter full name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input 
                    required 
                    type="tel"
                    className="w-full px-4 py-3 bg-gray-50 border-gray-200 border rounded-xl focus:ring-2 focus:ring-gray-900 outline-none"
                    placeholder="+1 (555) 000-0000"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                  />
              </div>

              <div className="pt-2">
                  <button 
                    type="submit"
                    className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-primary-500/30 flex items-center justify-center gap-2"
                  >
                    <CalendarClock className="w-5 h-5" />
                    Confirm Visit Request
                  </button>
                  <p className="text-xs text-center text-gray-400 mt-4">
                      The landlord will Accept or Reject this request. <br/>
                      If rejected, this slot frees up immediately.
                  </p>
              </div>
            </form>
        </div>
      </div>
    </div>
  );
};
