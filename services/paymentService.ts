
import { MockBackend } from './mockBackend';
import { supabase } from '../lib/supabaseClient';

// --- CONFIGURATION ---
const USE_MOCK = false;
const API_BASE_URL = 'http://localhost/api';
// ---------------------

export interface PaymentResponse {
    success: boolean;
    payment_url?: string;
    qr_code?: string;
    order_id: string;
    message?: string;
}

const MERCHANT_NUMBER = '788742619';

// --- MOCK IMPLEMENTATION (Simulated Server) ---
const initiateMock = async (amount: number, provider: 'WAVE' | 'ORANGE'): Promise<PaymentResponse> => {
    try {
        const order = await MockBackend.createOrder(amount, provider);

        if (provider === 'WAVE') {
            return {
                success: true,
                order_id: order.id,
                payment_url: `https://pay.wave.com/m/${MERCHANT_NUMBER}/c/checkout?amount=${amount}`
            };
        } else {
            return {
                success: true,
                order_id: order.id,
                // Static QR Code for demo
                qr_code: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJQAAACUCAYAAAB1PADUAAAAAXNSR0IArs4c6QAACwNJREFUeF7tndFyGzkMBa3//8+e2rdJ3CRmFrF1lT3DPEikSBwccACF8+v1er384wkJeAJPBiqB0RL4w0AZEhKBgUoYjYHCGDAQA5UwGgOFMGAgBiphNAYKYcBADFTCaAwUwoCBGKiE0RwohIGvX7/+C7f4169fXz+/f/9+ff369et/P3/+vP77+fPnr9+/f/9/n/6e+0zfs8/0O/f9t/c750D9/v37j/B///79S2A0mN9/QAXwP0D6HqAA198S0Ln3t4EyUA8S0IAYqAdJ/fFVA2WgHhS4A9SA+ePj4+vnx48fXz9//vz6+fXr19fPnz9//9/379+//vfTp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCv4HA98218sZkYcAAAAASUVORK5CYII='
            };
        }
    } catch (e) {
        return { success: false, order_id: '', message: 'Failed to init payment' };
    }
};

const checkStatusMock = async (orderId: string): Promise<boolean> => {
    const status = await MockBackend.getOrderStatus(orderId);
    return status === 'PAID';
};

// --- REAL API IMPLEMENTATION ---
const initiateApi = async (amount: number, provider: 'WAVE' | 'ORANGE'): Promise<PaymentResponse> => {
    try {
        const { data, error } = await supabase
            .from('orders')
            .insert({
                amount,
                provider,
                status: 'PENDING'
            })
            .select()
            .single();

        if (error) throw error;

        // In a real scenario, you would integrate with the actual payment provider API here.
        // For this demo with Supabase, we assume the insertion is enough to "initiate".
        // The payment_url would come from the provider.

        return {
            success: true,
            order_id: data.id,
            payment_url: provider === 'WAVE' ? `https://pay.wave.com/m/${MERCHANT_NUMBER}/c/checkout?amount=${amount}` : undefined,
            qr_code: provider === 'ORANGE' ? 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJQAAACUCAYAAAB1PADUAAAAAXNSR0IArs4c6QAACwNJREFUeF7tndFyGzkMBa3//8+e2rdJ3CRmFrF1lT3DPEikSBwccACF8+v1er384wkJeAJPBiqB0RL4w0AZEhKBgUoYjYHCGDAQA5UwGgOFMGAgBiphNAYKYcBADFTCaAwUwoCBGKiE0RwohIGvX7/+C7f4169fXz+/f/9+ff369et/P3/+vP77+fPnr9+/f/9/n/6e+0zfs8/0O/f9t/c750D9/v37j/B///79S2A0mN9/QAXwP0D6HqAA198S0Ln3t4EyUA8S0IAYqAdJ/fFVA2WgHhS4A9SA+ePj4+vnx48fXz9//vz6+fXr19fPnz9//9/379+//vfTp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCv4HA98218sZkYcAAAAASUVORK5CYII=' : undefined
        };
    } catch (error) {
        console.error("API Error", error);
        return { success: false, order_id: '', message: 'Network Error' };
    }
}

const checkStatusApi = async (orderId: string): Promise<boolean> => {
    try {
        const { data, error } = await supabase
            .from('orders')
            .select('status')
            .eq('id', orderId)
            .single();

        if (error) return false;

        return data.status === 'PAID';
    } catch (error) {
        return false;
    }
}

// --- EXPORTED FUNCTIONS ---
export const initiatePayment = async (amount: number, provider: 'WAVE' | 'ORANGE'): Promise<PaymentResponse> => {
    if (USE_MOCK) return initiateMock(amount, provider);
    return initiateApi(amount, provider);
};

export const checkPaymentStatus = async (orderId: string): Promise<boolean> => {
    if (USE_MOCK) return checkStatusMock(orderId);
    return checkStatusApi(orderId);
};

// DEV TOOL: Simulate a webhook call to verify payment
export const triggerMockWebhook = async (orderId: string): Promise<boolean> => {
    if (!USE_MOCK) return false;
    return MockBackend.processWebhook(orderId, 'success');
}
