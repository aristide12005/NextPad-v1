import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export interface Message {
    id: string;
    sender_id: string;
    recipient_id: string;
    content: string;
    is_read: boolean;
    created_at: string;
}

export const useChat = (currentUserId: string | undefined, otherUserId: string | null) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!currentUserId || !otherUserId) return;

        setLoading(true);

        // Initial fetch
        const fetchMessages = async () => {
            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .or(`and(sender_id.eq.${currentUserId},recipient_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},recipient_id.eq.${currentUserId})`)
                .order('created_at', { ascending: true });

            if (error) {
                console.error('Error fetching messages:', error);
            } else {
                setMessages(data || []);
            }
            setLoading(false);
        };

        fetchMessages();

        // Subscribe to new messages
        // We listen to all inserts for messages where we are the recipient or sender involved
        const channel = supabase
            .channel('chat_room')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                },
                (payload) => {
                    const newMessage = payload.new as Message;
                    // Check if this message belongs to the current conversation
                    const belongsToConversation =
                        (newMessage.sender_id === currentUserId && newMessage.recipient_id === otherUserId) ||
                        (newMessage.sender_id === otherUserId && newMessage.recipient_id === currentUserId);

                    if (belongsToConversation) {
                        setMessages((prev) => {
                            // Avoid duplicates if optimistic update already added it
                            if (prev.some(m => m.id === newMessage.id)) return prev;
                            return [...prev, newMessage];
                        });
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [currentUserId, otherUserId]);

    const sendMessage = async (content: string) => {
        if (!currentUserId || !otherUserId || !content.trim()) return;

        const tempData: any = {
            sender_id: currentUserId,
            recipient_id: otherUserId,
            content,
            is_read: false
        };

        const { data, error } = await supabase
            .from('messages')
            .insert(tempData)
            .select()
            .single();

        if (error) {
            console.error("Error sending message:", error);
            alert("Failed to send message");
        }
        // No manual update needed as the subscription will catch our own ECHO from the server!
        // This is safer than optimistic updates for ensuring consistency in this quick implementation.
    };

    return { messages, sendMessage, loading };
};
