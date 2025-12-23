import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageCircle, X, Minimize2, User as UserIcon } from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import { useChat } from '../../hooks/useChat';
import { User } from '../../types';

interface ChatWidgetProps {
    currentUser: User;
    onClose?: () => void;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ currentUser, landlordId, landlordName, onClose }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [partnerId, setPartnerId] = useState<string | null>(landlordId || null);
    const [partnerName, setPartnerName] = useState<string>(landlordName || 'Support');
    const [input, setInput] = useState('');

    const { messages, sendMessage, loading } = useChat(currentUser?.id, partnerId);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-open if landlordId is passed (e.g. from PropertyDetail)
    useEffect(() => {
        if (landlordId) {
            setPartnerId(landlordId);
            setPartnerName(landlordName || 'Landlord');
            setIsOpen(true);
        }
    }, [landlordId, landlordName]);

    // Scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isOpen]);

    const handleSend = () => {
        if (!input.trim()) return;
        sendMessage(input);
        setInput('');
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleSend();
    };

    const handleClose = () => {
        setIsOpen(false);
        if (onClose) onClose();
    };

    if (!currentUser) return null; // Or show login prompt

    return (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">

            {/* Chat Window */}
            {isOpen && (
                <div className="pointer-events-auto mb-4 w-[90vw] md:w-96 h-[500px] max-h-[70vh] animate-fade-in origin-bottom-right">
                    <GlassCard className="h-full flex flex-col overflow-hidden shadow-2xl !border-white/40" intensity="high">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-primary-600 to-primary-800 p-4 flex justify-between items-center text-white shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center border border-white/30">
                                        <UserIcon className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-primary-700 rounded-full"></div>
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm">{partnerName}</h3>
                                    <p className="text-xs text-primary-100 flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block"></span> Online
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-1">
                                <button onClick={handleClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                                    <Minimize2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white/40 backdrop-blur-sm scrollbar-hide">
                            {loading && messages.length === 0 ? (
                                <div className="flex justify-center items-center h-full text-gray-500 text-sm">Loading history...</div>
                            ) : messages.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-2 text-center opacity-60">
                                    <MessageCircle className="w-12 h-12 text-gray-300" />
                                    <p className="text-sm">Start the conversation!</p>
                                </div>
                            ) : (
                                messages.map((msg) => {
                                    const isMe = msg.sender_id === currentUser.id;
                                    return (
                                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 shadow-sm text-sm ${isMe
                                                ? 'bg-gradient-to-br from-primary-600 to-primary-500 text-white rounded-br-none'
                                                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                                                }`}>
                                                {msg.content}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-3 bg-white/60 border-t border-white/50 backdrop-blur-md shrink-0">
                            <div className="flex items-center gap-2 bg-white rounded-xl border border-gray-200 px-3 py-2 shadow-inner focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-100 transition-all">
                                <input
                                    type="text"
                                    className="flex-grow bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400 min-w-0"
                                    placeholder="Type a message..."
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyPress}
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={!input.trim()}
                                    className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95 shadow-md shadow-primary-500/20"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </GlassCard>
                </div>
            )}

            {/* Toggle Button */}
            <button
                onClick={() => isOpen ? handleClose() : setIsOpen(true)}
                className="pointer-events-auto group relative flex items-center justify-center w-14 h-14 bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.3)] hover:scale-110 active:scale-95 transition-all duration-300 border border-white/10"
            >
                {/* Ping animation if closed */}
                {!isOpen && (
                    <span className="absolute top-0 right-0 -mr-1 -mt-1 w-4 h-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-primary-500 border-2 border-gray-900"></span>
                    </span>
                )}

                {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
            </button>

        </div>
    );
};
