import React from 'react';
import { supabase } from '../lib/supabaseClient';
import { User, Property, VisitRequest, RequestStatus } from '../types';
import { Building, Calendar, CheckCircle, Clock, XCircle, Trash2, Edit2, Plus, MapPin, Search, ArrowRight, LayoutDashboard, PieChart, Home, Users, TrendingUp, LogOut } from 'lucide-react';
import { CurrencyCode, formatPrice } from '../services/currencyService';
import { AnalyticsCharts } from './dashboard/AnalyticsCharts';

interface DashboardProps {
    user: User;
    properties: Property[];
    requests: VisitRequest[];
    currency: CurrencyCode;
    onStatusUpdate: (id: string, status: RequestStatus) => void;
    onCancelRequest: (id: string) => void;
    onDeleteProperty: (id: string) => void;
    onAddProperty: () => void;
    onViewProperty: (property: Property) => void;
    onViewHappyClients: () => void;
    onGoHome: () => void;
    onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
    user,
    properties,
    requests,
    currency,
    onStatusUpdate,
    onCancelRequest,
    onDeleteProperty,
    onAddProperty,
    onViewProperty,
    onViewHappyClients,
    onGoHome,
    onLogout
}) => {
    // Filter data based on role
    const myProperties = properties.filter(p => p.ownerId === user.id);
    const myRequests = requests.filter(r => r.tenantId === user.id); // Tenant View
    const incomingRequests = requests.filter(r => r.landlordId === user.id); // Landlord View

    const pendingRequestsCount = incomingRequests.filter(r => r.status === 'PENDING').length;
    const activeVisitsCount = myRequests.filter(r => r.status === 'ACCEPTED').length;

    if (user.role === 'TENANT') {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">My Account</h1>
                        <p className="text-gray-500 mt-1">Manage your home search and visits.</p>
                    </div>
                    <button onClick={onGoHome} className="text-primary-600 font-medium hover:text-primary-700 flex items-center gap-2">
                        Find More Homes <ArrowRight className="w-4 h-4" />
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* LEFT COLUMN - INFO Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-yellow-50 border border-yellow-100 rounded-3xl p-6 h-full flex flex-col relative overflow-hidden">
                            {/* Decorative Background */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-100 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                            <div className="relative z-10 flex flex-col items-center text-center mb-8">
                                <div className="w-24 h-24 rounded-full border-4 border-white shadow-md overflow-hidden mb-4">
                                    <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
                                <p className="text-sm text-yellow-700 font-medium bg-yellow-100 px-3 py-1 rounded-full mt-2 inline-block">Tenant Account</p>
                            </div>

                            <div className="space-y-6 flex-1">
                                <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4">
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Email</p>
                                    <p className="font-semibold text-gray-800 break-all">{user.email || 'No email'}</p>
                                </div>
                                <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4">
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">WhatsApp</p>
                                    <p className="font-semibold text-gray-800">{user.phone || 'N/A'}</p>
                                </div>
                                <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4">
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Location</p>
                                    <p className="font-semibold text-gray-800">{user.location || 'N/A'}</p>
                                </div>
                                <button onClick={onViewHappyClients} className="w-full py-3 bg-purple-50 text-purple-700 font-bold rounded-xl hover:bg-purple-100 transition-colors flex items-center justify-center gap-2">
                                    <TrendingUp className="w-4 h-4" /> Happy Clients
                                </button>
                            </div>

                            <div className="mt-8 pt-6 border-t border-yellow-200/50">
                                <button onClick={onLogout} className="w-full py-3 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-colors flex items-center justify-center gap-2">
                                    <LogOut className="w-4 h-4" /> Logout
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN - Stats & Search */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Stats Row */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                                <div className="bg-blue-50 p-3 rounded-full text-blue-600">
                                    <LayoutDashboard className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Info</p>
                                    <p className="text-2xl font-bold text-gray-900">{myRequests.filter(r => ['PENDING', 'ACCEPTED'].includes(r.status)).length}/3 <span className="text-xs font-normal text-gray-400">active slots</span></p>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                                <div className="bg-green-50 p-3 rounded-full text-green-600">
                                    <Calendar className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Visit</p>
                                    <p className="text-2xl font-bold text-gray-900">{activeVisitsCount}</p>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                                <div className="bg-purple-50 p-3 rounded-full text-purple-600">
                                    <CheckCircle className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Completed</p>
                                    <p className="text-2xl font-bold text-gray-900">{myRequests.filter(r => r.status === 'COMPLETED').length}</p>
                                </div>
                            </div>
                        </div>

                        {/* Top Search (Requests List) */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                                <h2 className="text-lg font-bold text-gray-900">Top Search</h2>
                            </div>

                            {myRequests.length === 0 ? (
                                <div className="p-12 text-center">
                                    <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Search className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <h3 className="text-lg font-medium text-gray-900">No requests yet</h3>
                                    <p className="text-gray-500 mb-6">Start your search to fill your 3 active slots.</p>
                                    <button onClick={onGoHome} className="bg-primary-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors">
                                        Browse Properties
                                    </button>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-100">
                                    {myRequests.map(req => (
                                        <div key={req.id} className="p-6 flex flex-col md:flex-row items-center gap-6 hover:bg-gray-50 transition-colors">
                                            <img src={req.propertyImage} alt={req.propertyTitle} className="w-24 h-24 rounded-lg object-cover" />

                                            <div className="flex-grow text-center md:text-left">
                                                <h3 className="text-lg font-bold text-gray-900 mb-1">{req.propertyTitle}</h3>
                                                <p className="text-sm text-gray-500 mb-3">Requested on {req.date}</p>
                                                <div className="flex items-center justify-center md:justify-start gap-2">
                                                    {req.status === 'PENDING' && <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3" /> Pending Approval</span>}
                                                    {req.status === 'ACCEPTED' && <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"><CheckCircle className="w-3 h-3" /> Visit Approved</span>}
                                                    {req.status === 'REJECTED' && <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800"><XCircle className="w-3 h-3" /> Declined</span>}
                                                </div>
                                            </div>

                                            <div className="flex gap-3">
                                                {req.status === 'PENDING' && (
                                                    <button onClick={() => onCancelRequest(req.id)} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 font-medium transition-colors">
                                                        Cancel Request
                                                    </button>
                                                )}
                                                {req.status === 'ACCEPTED' && (
                                                    <button onClick={() => onCancelRequest(req.id)} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium transition-colors shadow-lg shadow-primary-500/20">
                                                        Mark Visited / Done
                                                    </button>
                                                )}
                                                {req.status === 'REJECTED' && (
                                                    <button onClick={() => onCancelRequest(req.id)} className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 font-medium transition-colors">
                                                        Dismiss
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );

    }

    // LANDLORD VIEW - Standard Layout with Executive Widgets
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
            {/* Standard Header */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Landlord Portal</h1>
                    <p className="text-gray-500 mt-1">Manage your listings and incoming tenant requests.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={onLogout}
                        className="bg-white text-gray-700 border border-gray-200 px-5 py-3 rounded-xl font-semibold hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all flex items-center gap-2"
                    >
                        <LogOut className="w-5 h-5" /> Logout
                    </button>
                    <button
                        onClick={onAddProperty}
                        className="bg-primary-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary-800 transition-all flex items-center gap-2 shadow-lg"
                    >
                        <Plus className="w-5 h-5" /> Add New Listing
                    </button>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="bg-primary-50 p-3 rounded-full text-primary-900">
                        <Building className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[15px] text-gray-500 font-medium">My Properties</p>
                        <p className="text-3xl font-bold text-gray-900">{myProperties.length}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="bg-yellow-50 p-3 rounded-full text-yellow-600">
                        <Clock className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[15px] text-gray-500 font-medium">Pending Requests</p>
                        <p className="text-3xl font-bold text-gray-900">{pendingRequestsCount}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="bg-indigo-50 p-3 rounded-full text-indigo-600">
                        <PieChart className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[15px] text-gray-500 font-medium">Total Inquiries</p>
                        <p className="text-3xl font-bold text-gray-900">{incomingRequests.length}</p>
                    </div>
                </div>
            </div>

            {/* Analytics */}
            <div className="mb-8">
                <AnalyticsCharts properties={properties} requests={requests} />
            </div>

            {/* Main Content Grid: Property Overview & Tenant Management */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-[500px]">

                {/* 1. Property Overview (Map + List) */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                        <h3 className="font-bold text-gray-800">Property Overview</h3>
                        <button className="text-gray-400 hover:text-gray-600">•••</button>
                    </div>
                    <div className="flex-1 p-4 flex flex-col gap-4">
                        {/* Pseudo Map */}
                        <div className="h-64 bg-blue-50 rounded-lg border border-blue-100 relative overflow-hidden group">
                            <div className="absolute inset-0 flex items-center justify-center opacity-10 bg-[url('https://maps.googleapis.com/maps/api/staticmap?center=Kenya&zoom=6&size=600x300&maptype=roadmap&key=YOUR_API_KEY')] bg-cover bg-center"></div>
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-300">
                                <MapPin className="w-12 h-12 drop-shadow-md" />
                            </div>
                            <div className="absolute top-2 left-2 bg-white px-2 py-1 rounded shadow text-xs font-bold text-gray-700">Map</div>
                        </div>
                        {/* Property Stats List */}
                        <div className="flex-1 overflow-y-auto pr-2 space-y-3 max-h-[300px]">
                            {myProperties.length === 0 ? (
                                <div className="text-center text-gray-400 text-sm py-4">No properties found</div>
                            ) : (
                                myProperties.map(p => (
                                    <div key={p.id} className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded overflow-hidden shrink-0">
                                            <img src={p.images[0]} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-[15px] text-gray-900 truncate">{p.title}</p>
                                            <div className="h-1.5 w-full bg-gray-100 rounded-full mt-1">
                                                <div className="h-full bg-green-500 rounded-full" style={{ width: '85%' }}></div>
                                            </div>
                                        </div>
                                        <span className="text-xs font-bold text-gray-600">85%</span>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => onViewProperty(p)} className="p-1 text-gray-400 hover:text-blue-500"><Edit2 className="w-3 h-3" /></button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* 2. Tenant Management (Table) */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                            <Users className="w-4 h-4 text-indigo-600" /> Tenant Management
                        </h3>
                        <span className="text-xs font-medium text-gray-500 bg-white border border-gray-200 px-2 py-1 rounded-md">
                            {myProperties.reduce((acc, p) => acc + (p.availabilityDate === 'Occupied' ? 1 : 0), 0)} Active Tenants
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto min-h-[300px] p-4">
                        {incomingRequests.length === 0 ? (
                            <div className="text-center py-12 text-gray-400 italic">
                                <div className="flex flex-col items-center gap-2">
                                    <Users className="w-8 h-8 opacity-20" />
                                    <span>No active tenants or requests</span>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {incomingRequests.map(req => (
                                    <div key={req.id} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                                                    {req.tenantName.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-sm">{req.tenantName}</p>
                                                    <p className="text-xs text-gray-500">{req.propertyTitle}</p>
                                                </div>
                                            </div>
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${req.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                                                req.status === 'ACCEPTED' ? 'bg-green-100 text-green-700' :
                                                    req.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                                                }`}>{req.status}</span>
                                        </div>

                                        {req.status === 'PENDING' && (
                                            <div className="flex gap-2 mt-2">
                                                <button onClick={() => onStatusUpdate(req.id, 'ACCEPTED')} className="flex-1 py-2 bg-green-50 text-green-700 text-xs font-bold rounded hover:bg-green-100">Accept</button>
                                                <button onClick={() => onStatusUpdate(req.id, 'REJECTED')} className="flex-1 py-2 bg-red-50 text-red-700 text-xs font-bold rounded hover:bg-red-100">Reject</button>
                                            </div>
                                        )}

                                        {req.status === 'ACCEPTED' && (
                                            <div className="mt-3 pt-3 border-t border-gray-100">
                                                <button
                                                    onClick={async () => {
                                                        if (confirm(`Confirm that ${req.tenantName} has moved in? This will verify the tenancy.`)) {
                                                            const { error } = await supabase.from('tenancies').insert({
                                                                property_id: req.propertyId,
                                                                tenant_id: req.tenantId,
                                                                landlord_id: user.id
                                                            });
                                                            if (error) {
                                                                alert('Error: ' + error.message);
                                                            } else {
                                                                onStatusUpdate(req.id, 'COMPLETED');
                                                                alert('Move-in confirmed!');
                                                            }
                                                        }
                                                    }}
                                                    className="w-full py-2 bg-indigo-600 text-white text-xs font-bold rounded hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all"
                                                >
                                                    Confirm Move-in & Verify
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
