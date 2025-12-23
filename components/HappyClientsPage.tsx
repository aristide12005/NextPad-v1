import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { motion } from 'framer-motion';
import { Quote, Play, ArrowLeft } from 'lucide-react';

interface HappyClient {
    id: string;
    title: string;
    type: 'youtube' | 'video' | 'image';
    media_url: string;
    content?: string;
    is_breaking?: boolean;
    created_at?: string;
}

export const HappyClientsPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [clients, setClients] = useState<HappyClient[]>([]);

    useEffect(() => {
        const fetchClients = async () => {
            const { data } = await supabase.from('happy_clients').select('*').order('created_at', { ascending: false });
            if (data) setClients(data as HappyClient[]);
        };
        fetchClients();
    }, []);

    return (
        <div className="min-h-screen bg-[#f8f5f2] font-serif text-gray-900">
            {/* Header / Brand */}
            <header className="border-b-4 border-black py-8 px-4 md:px-12 sticky top-0 bg-[#f8f5f2] z-50">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <button onClick={onBack} className="flex items-center gap-2 font-sans text-sm font-bold uppercase tracking-widest hover:underline">
                        <ArrowLeft className="w-4 h-4" /> Back to Home
                    </button>
                    <div className="text-center">
                        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter border-b-2 border-black inline-block px-4 pb-1">
                            The NextPad Times
                        </h1>
                        <p className="mt-2 text-sm md:text-base font-sans font-bold uppercase tracking-widest text-gray-500">
                            Celebrating Success Stories & Happy Homes
                        </p>
                    </div>
                    <div className="hidden md:block w-24"></div> {/* Spacer */}
                </div>
            </header>

            {/* Main Content Grid */}
            <main className="max-w-7xl mx-auto p-4 md:p-12">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                    {/* Featured / Top Story (First Item) */}
                    {clients.length > 0 && (
                        <div className="col-span-1 border-b-2 border-gray-300 pb-8 md:col-span-8 md:border-b-0 md:border-r-2 md:pr-8">
                            <article className="space-y-4">
                                <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-widest text-red-600 mb-2">
                                    <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
                                    Breaking News
                                </div>
                                <h2 className="text-3xl md:text-5xl font-black leading-tight">
                                    {clients[0].title}
                                </h2>
                                <div className="w-full aspect-video bg-black my-6">
                                    {clients[0].type === 'youtube' ? (
                                        <iframe
                                            src={clients[0].media_url}
                                            className="w-full h-full"
                                            title="Featured Video"
                                            frameBorder="0"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        />
                                    ) : clients[0].type === 'video' ? (
                                        <video src={clients[0].media_url} controls className="w-full h-full object-cover" />
                                    ) : (
                                        <img src={clients[0].media_url} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" />
                                    )}
                                </div>
                                <div className="prose prose-lg max-w-none font-serif">
                                    <p className="first-letter:text-5xl first-letter:font-black first-letter:mr-3 first-letter:float-left">
                                        {clients[0].content}
                                    </p>
                                </div>
                            </article>
                        </div>
                    )}

                    {/* Sidebar Stories */}
                    <div className="col-span-1 md:col-span-4 space-y-8">
                        {clients.slice(1).map(client => (
                            <article key={client.id} className="border-b border-gray-300 pb-6 last:border-0">
                                <h3 className="text-xl font-bold leading-tight mb-3 hover:underline cursor-pointer">
                                    {client.title}
                                </h3>
                                <div className="w-full aspect-[4/3] bg-gray-100 mb-3 overflow-hidden">
                                    {client.type === 'youtube' ? (
                                        <img src={`https://img.youtube.com/vi/${client.media_url.split('/embed/')[1]?.split('?')[0]}/0.jpg`} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all" />
                                    ) : client.type === 'video' ? (
                                        <div className="w-full h-full bg-black flex items-center justify-center text-white">
                                            <Play className="w-12 h-12" />
                                        </div>
                                    ) : (
                                        <img src={client.media_url} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all" />
                                    )}
                                </div>
                                <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed">
                                    {client.content}
                                </p>
                            </article>
                        ))}
                        {clients.length === 0 && (
                            <div className="text-center py-12 italic text-gray-500">
                                Retrieving latest stories from the wire...
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <footer className="border-t-4 border-black bg-[#f8f5f2] py-8 text-center font-sans text-xs font-bold uppercase tracking-widest text-gray-500">
                &copy; {new Date().getFullYear()} NextPad Africa • Editorial Section
            </footer>
        </div>
    );
};
