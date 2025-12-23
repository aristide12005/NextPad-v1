import React, { useMemo } from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Cell, PieChart, Pie, Legend
} from 'recharts';
import { Property, VisitRequest } from '../../types';
import GlassCard from '../ui/GlassCard';
import { TrendingUp, Users, Home } from 'lucide-react';

interface AnalyticsChartsProps {
    properties: Property[];
    requests: VisitRequest[];
}

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ properties, requests }) => {

    const requestsData = useMemo(() => {
        // Group requests by date (last 7 days or all time)
        // For simplicity, let's just group all available dates sorted
        const grouped = requests.reduce((acc, req) => {
            const date = req.date; // "MM/DD/YYYY"
            acc[date] = (acc[date] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        // Ensure we have some data points even if empty
        if (Object.keys(grouped).length === 0) {
            return [
                { date: 'Mon', count: 0 },
                { date: 'Tue', count: 0 },
                { date: 'Wed', count: 0 },
                { date: 'Thu', count: 0 },
                { date: 'Fri', count: 0 },
            ];
        }

        return Object.entries(grouped)
            .map(([date, count]) => ({ date: date.split('/')[0] + '/' + date.split('/')[1], fullDate: date, count }))
            .sort((a, b) => new Date(a.fullDate).getTime() - new Date(b.fullDate).getTime());
    }, [requests]);


    const propertyPerformance = useMemo(() => {
        const counts = requests.reduce((acc, req) => {
            acc[req.propertyId] = (acc[req.propertyId] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return properties
            .map(p => ({
                name: p.title.length > 15 ? p.title.substring(0, 15) + '...' : p.title,
                fullName: p.title,
                requests: counts[p.id] || 0
            }))
            .sort((a, b) => b.requests - a.requests)
            .slice(0, 5); // Top 5
    }, [properties, requests]);

    const statusIDistribution = useMemo(() => {
        const counts = {
            PENDING: 0,
            ACCEPTED: 0,
            REJECTED: 0,
            COMPLETED: 0
        };
        requests.forEach(r => {
            if (counts[r.status] !== undefined) counts[r.status]++;
        });
        return [
            { name: 'Pending', value: counts.PENDING, color: '#EAB308' },
            { name: 'Approved', value: counts.ACCEPTED, color: '#22C55E' },
            { name: 'Rejected', value: counts.REJECTED, color: '#EF4444' },
        ].filter(d => d.value > 0);
    }, [requests]);

    return (
        <div className="h-full w-full animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
                {/* Timeline Chart */}
                <GlassCard className="p-4 flex flex-col h-full" intensity="low">
                    <div className="flex items-center gap-2 mb-2 shrink-0">
                        <div className="bg-primary-50 p-1.5 rounded-lg text-primary-600">
                            <TrendingUp className="w-4 h-4" />
                        </div>
                        <h3 className="font-bold text-gray-900 text-sm">Inquiry Trends</h3>
                    </div>
                    <div className="flex-1 min-h-0 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={requestsData}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis dataKey="date" stroke="#9CA3AF" fontSize={10} tickLine={false} axisLine={false} />
                                <YAxis stroke="#9CA3AF" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                                    itemStyle={{ color: '#1F2937', fontWeight: 600 }}
                                />
                                <Area type="monotone" dataKey="count" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </GlassCard>

                {/* Property Performance Bar Chart */}
                <GlassCard className="p-4 flex flex-col h-full" intensity="low">
                    <div className="flex items-center gap-2 mb-2 shrink-0">
                        <div className="bg-indigo-50 p-1.5 rounded-lg text-indigo-600">
                            <Home className="w-4 h-4" />
                        </div>
                        <h3 className="font-bold text-gray-900 text-sm">Popular Properties</h3>
                    </div>
                    <div className="flex-1 min-h-0 w-full">
                        {propertyPerformance.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={propertyPerformance} layout="vertical" margin={{ left: 0, right: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E5E7EB" />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" width={90} stroke="#4B5563" fontSize={10} tickLine={false} axisLine={false} />
                                    <Tooltip
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                                    />
                                    <Bar dataKey="requests" fill="#4F46E5" radius={[0, 4, 4, 0]} barSize={16} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-400 text-xs">
                                No property data yet
                            </div>
                        )}
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};
