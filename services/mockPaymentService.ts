// This service simulates the PHP backend logic interacting with Unitech
export interface PaymentResponse {
    success: boolean;
    payment_url?: string;
    qr_code?: string; // base64
    order_id: string;
}

const MERCHANT_NUMBER = '788742619';

export const initiateWavePaymentMock = async (amount: number): Promise<PaymentResponse> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                order_id: `ord_${Date.now()}`,
                payment_url: `https://pay.wave.com/m/${MERCHANT_NUMBER}/c/checkout?amount=${amount}`
            });
        }, 1500);
    });
};

export const initiateOrangePaymentMock = async (amount: number): Promise<PaymentResponse> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Mocking a QR Code (Simple placeholder base64 for demo)
            // In real app this comes from Unitech API
            resolve({
                success: true,
                order_id: `ord_${Date.now()}`,
                qr_code: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJQAAACUCAYAAAB1PADUAAAAAXNSR0IArs4c6QAACwNJREFUeF7tndFyGzkMBa3//8+e2rdJ3CRmFrF1lT3DPEikSBwccACF8+v1er384wkJeAJPBiqB0RL4w0AZEhKBgUoYjYHCGDAQA5UwGgOFMGAgBiphNAYKYcBADFTCaAwUwoCBGKiE0RwohIGvX7/+C7f4169fXz+/f/9+ff369et/P3/+vP77+fPnr9+/f/9/n/6e+0zfs8/0O/f9t/c750D9/v37j/B///79S2A0mN9/QAXwP0D6HqAA198S0Ln3t4EyUA8S0IAYqAdJ/fFVA2WgHhS4A9SA+ePj4+vnx48fXz9//vz6+fXr19fPnz9//9/379+//vfTp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u9coH7+/PlH+J8/f/4l8M8t+BcB/wDkew3m94D6H0D6/q8B6tz720AZqAcJaEAM1IOk/viqgTJQDwrcAWpA/X0L/v3796+fP3/+/r/v379//e/Hjx+//vfTp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCtxpQP348ePr59evX18/f/78/X/fv3///f/Tp09f//v58+fv//v06dP/f/r79+/f/3/uM33PPtPv3Pff3u8cKA2oP0L/E/4fIP2/BvTfAOj7rwHq3PvbQBmoBwloQAzUg6T++KqBMlAPCv4HA98218sZkYcAAAAASUVORK5CYII='
            });
        }, 1500);
    });
};

// Polling service to check status
export const checkPaymentStatusMock = async (orderId: string): Promise<boolean> => {
    return new Promise((resolve) => {
        // Simulate random delay and success
        setTimeout(() => {
            const isSuccess = Math.random() > 0.3; // 70% chance of being "paid" on poll for demo
            resolve(isSuccess);
        }, 1000);
    });
};
