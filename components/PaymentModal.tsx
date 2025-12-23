/// <reference types="vite/client" />

import React, { useState, useEffect } from 'react';
import { X, Lock, CheckCircle, Smartphone, Loader2, ShieldCheck, ArrowRight, ExternalLink, QrCode, Zap } from 'lucide-react';
import { initiatePayment, checkPaymentStatus, triggerMockWebhook } from '../services/paymentService';

interface PaymentModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

type PaymentStep = 'SELECT' | 'INITIATING' | 'WAVE_CONFIRM' | 'ORANGE_QR' | 'VERIFYING' | 'SUCCESS';

const IS_DEV = import.meta.env.DEV;

export const PaymentModal: React.FC<PaymentModalProps> = ({ onClose, onSuccess }) => {
    const [step, setStep] = useState<PaymentStep>('SELECT');
    const [provider, setProvider] = useState<'WAVE' | 'ORANGE' | null>(null);
    const [orderId, setOrderId] = useState<string>('');
    const [paymentData, setPaymentData] = useState<{ url?: string; qr?: string }>({});

    // Polling Effect
    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if ((step === 'VERIFYING' || step === 'WAVE_CONFIRM' || step === 'ORANGE_QR') && orderId) {
            interval = setInterval(async () => {
                const isPaid = await checkPaymentStatus(orderId);
                if (isPaid) {
                    setStep('SUCCESS');
                    clearInterval(interval);
                }
            }, 2000); // Poll every 2 seconds
        }
        return () => clearInterval(interval);
    }, [step, orderId]);

    const handleInitiate = async (selectedProvider: 'WAVE' | 'ORANGE') => {
        setProvider(selectedProvider);
        setStep('INITIATING');

        try {
            const res = await initiatePayment(1000, selectedProvider);

            if (res.success) {
                setOrderId(res.order_id);

                if (selectedProvider === 'WAVE' && res.payment_url) {
                    setPaymentData({ url: res.payment_url });
                    setStep('WAVE_CONFIRM');
                } else if (selectedProvider === 'ORANGE' && res.qr_code) {
                    setPaymentData({ qr: res.qr_code });
                    setStep('ORANGE_QR');
                    // Automatically start verifying shortly after showing QR
                    setTimeout(() => setStep('VERIFYING'), 8000);
                } else {
                    // Fallback error
                    console.error("Missing payment data", res);
                    setStep('SELECT');
                }
            } else {
                alert(res.message || "Payment initiation failed");
                setStep('SELECT');
            }
        } catch (e) {
            console.error("Payment Init Error", e);
            setStep('SELECT'); // Reset on error
        }
    };

    const handleWaveProceed = () => {
        if (paymentData.url) {
            // In real app, open in new tab
            window.open(paymentData.url, '_blank');
            setStep('VERIFYING');
        }
    };

    const simulatePayment = async () => {
        if (!orderId) return;
        await triggerMockWebhook(orderId);
        // Status will auto-update via polling
    }

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-fade-in-up relative">

                {step !== 'SUCCESS' && step !== 'VERIFYING' && (
                    <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-10">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                )}

                <div className="p-8">
                    {step === 'SELECT' && (
                        <>
                            <div className="text-center mb-8">
                                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Lock className="w-8 h-8 text-primary-600" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900">Unlock Visit Requests</h2>
                                <p className="text-gray-500 mt-2">
                                    To ensure serious inquiries, we require a one-time platform access fee of <span className="text-gray-900 font-bold">1,000 FCFA</span>.
                                </p>
                            </div>

                            <div className="space-y-3">
                                <button
                                    onClick={() => handleInitiate('WAVE')}
                                    className="w-full py-4 px-6 bg-[#1da1f2]/10 hover:bg-[#1da1f2]/20 border border-[#1da1f2]/20 rounded-xl flex items-center justify-between transition-all group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-[#1da1f2] flex items-center justify-center text-white font-bold text-xs">
                                            W
                                        </div>
                                        <span className="font-bold text-gray-900">Pay with Wave</span>
                                    </div>
                                    <div className="w-6 h-6 rounded-full border-2 border-gray-300 group-hover:border-[#1da1f2]"></div>
                                </button>

                                <button
                                    onClick={() => handleInitiate('ORANGE')}
                                    className="w-full py-4 px-6 bg-[#ff7900]/10 hover:bg-[#ff7900]/20 border border-[#ff7900]/20 rounded-xl flex items-center justify-between transition-all group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-[#ff7900] flex items-center justify-center text-white font-bold text-xs">
                                            OM
                                        </div>
                                        <span className="font-bold text-gray-900">Orange Money</span>
                                    </div>
                                    <div className="w-6 h-6 rounded-full border-2 border-gray-300 group-hover:border-[#ff7900]"></div>
                                </button>
                            </div>

                            <p className="text-center text-xs text-gray-400 mt-6 flex items-center justify-center gap-1">
                                <ShieldCheck className="w-3 h-3" /> Secured by Unitech Pay
                            </p>
                        </>
                    )}

                    {step === 'INITIATING' && (
                        <div className="text-center py-8">
                            <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-gray-400" />
                            <h3 className="text-xl font-bold text-gray-900">Contacting Payment Provider...</h3>
                            <p className="text-gray-500 mt-2 text-sm">Please wait a moment.</p>
                        </div>
                    )}

                    {step === 'WAVE_CONFIRM' && (
                        <div className="text-center">
                            <div className="w-16 h-16 bg-[#1da1f2]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Smartphone className="w-8 h-8 text-[#1da1f2]" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 mb-2">Confirm Wave Payment</h2>
                            <p className="text-gray-600 text-sm mb-6">
                                You will be redirected to the secure Wave payment page. Please complete the payment of <span className="font-bold">1,000 FCFA</span> to merchant <span className="font-mono bg-gray-100 px-1 rounded">788742619</span>.
                            </p>

                            <button
                                onClick={handleWaveProceed}
                                className="w-full py-4 bg-[#1da1f2] hover:bg-[#1da1f2]/90 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
                            >
                                Proceed to Wave App <ExternalLink className="w-4 h-4" />
                            </button>

                            <button
                                onClick={handleWaveProceed}
                                className="w-full py-4 bg-[#1da1f2] hover:bg-[#1da1f2]/90 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
                            >
                                Proceed to Wave App <ExternalLink className="w-4 h-4" />
                            </button>

                            {IS_DEV && (
                                <button
                                    onClick={simulatePayment}
                                    className="mt-6 text-xs text-gray-400 hover:text-gray-600 underline flex items-center justify-center gap-1 w-full"
                                >
                                    <Zap className="w-3 h-3" /> (Dev) Simulate Webhook Received
                                </button>
                            )}
                        </div>
                    )}

                    {step === 'ORANGE_QR' && (
                        <div className="text-center">
                            <h2 className="text-xl font-bold text-gray-900 mb-2">Scan to Pay</h2>
                            <p className="text-gray-600 text-sm mb-4">
                                Scan the code below with your Orange Money app.
                            </p>

                            <div className="bg-white border-2 border-[#ff7900] p-2 rounded-xl inline-block mb-4">
                                {paymentData.qr ? (
                                    <img src={paymentData.qr} alt="QR Code" className="w-48 h-48 object-contain" />
                                ) : (
                                    <div className="w-48 h-48 bg-gray-100 flex items-center justify-center"><QrCode className="w-12 h-12 text-gray-300" /></div>
                                )}
                            </div>

                            <div className="bg-gray-50 p-3 rounded-lg mb-6">
                                <p className="text-xs text-gray-500">Merchant Number</p>
                                <p className="text-lg font-mono font-bold text-gray-900 tracking-wider">788742619</p>
                            </div>

                            <button
                                onClick={() => setStep('VERIFYING')}
                                className="w-full py-3 border border-[#ff7900] text-[#ff7900] font-bold rounded-xl hover:bg-[#ff7900]/5 transition-colors"
                            >
                                I have scanned the code
                            </button>

                            <button
                                onClick={() => setStep('VERIFYING')}
                                className="w-full py-3 border border-[#ff7900] text-[#ff7900] font-bold rounded-xl hover:bg-[#ff7900]/5 transition-colors"
                            >
                                I have scanned the code
                            </button>

                            {IS_DEV && (
                                <button
                                    onClick={simulatePayment}
                                    className="mt-4 text-xs text-gray-400 hover:text-gray-600 underline flex items-center justify-center gap-1 w-full"
                                >
                                    <Zap className="w-3 h-3" /> (Dev) Simulate Webhook Received
                                </button>
                            )}
                        </div>
                    )}

                    {step === 'VERIFYING' && (
                        <div className="text-center py-8">
                            <Loader2 className={`w-12 h-12 mx-auto mb-4 animate-spin ${provider === 'WAVE' ? 'text-[#1da1f2]' : 'text-[#ff7900]'}`} />
                            <h3 className="text-xl font-bold text-gray-900">Verifying Payment...</h3>
                            <p className="text-gray-500 mt-2 text-sm">Checking confirmation from {provider === 'WAVE' ? 'Wave' : 'Orange Money'}.</p>

                            <p className="text-gray-500 mt-2 text-sm">Checking confirmation from {provider === 'WAVE' ? 'Wave' : 'Orange Money'}.</p>

                            {IS_DEV && (
                                <button
                                    onClick={simulatePayment}
                                    className="mt-8 text-xs text-gray-400 hover:text-gray-600 underline flex items-center justify-center gap-1 w-full"
                                >
                                    <Zap className="w-3 h-3" /> (Dev) Simulate Webhook Received
                                </button>
                            )}
                        </div>
                    )}

                    {step === 'SUCCESS' && (
                        <div className="text-center py-6">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                                <CheckCircle className="w-10 h-10 text-green-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">Payment Successful!</h2>
                            <p className="text-gray-500 mt-2 mb-8">
                                Your account is verified. You can now request visits.
                            </p>
                            <button
                                onClick={onSuccess}
                                className="w-full py-4 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-all shadow-lg"
                            >
                                Continue to Dashboard
                            </button>
                        </div>
                    )}
                </div>

                {/* Footer decoration */}
                <div className="h-2 w-full bg-gradient-to-r from-primary-500 via-purple-500 to-pink-500"></div>
            </div>
        </div>
    );
};
