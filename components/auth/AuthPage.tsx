import React, { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { UserRole } from '../../types';
import { Mascot } from './Mascot';
import { motion, AnimatePresence } from 'framer-motion';
import { UserCircle2, KeyRound, ArrowRight, Loader2, Sparkles, Building2, Mail, Eye, EyeOff, Phone, MapPin, Locate } from 'lucide-react';
import { MagicBackground } from './MagicBackground';

interface AuthPageProps {
    onAuthSuccess: (user: any) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [isForgot, setIsForgot] = useState(false);
    const [loading, setLoading] = useState(false);
    const [role, setRole] = useState<UserRole>('TENANT');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState(''); // Only for signup
    const [phone, setPhone] = useState(''); // WhatsApp
    const [gender, setGender] = useState<'male' | 'female'>('female');
    const [location, setLocation] = useState(''); // Tenant only
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [isSuccessAnimation, setIsSuccessAnimation] = useState(false);

    // Mascot Focus State
    const [focusEmail, setFocusEmail] = useState(false);
    const [focusPassword, setFocusPassword] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        try {
            if (isLogin) {
                const { data, error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                // Success!
                setIsSuccessAnimation(true);
                setTimeout(() => {
                    // Session listener in App.tsx will handle the rest
                }, 1500);
            } else {
                // SIGN UP
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            role: role,
                            name: name || email.split('@')[0],
                            phone: phone,
                            gender: gender,
                            location: location,
                            avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}&gender=${gender}`
                        }
                    }
                });

                if (error) throw error;

                // Profile is now created automatically via Database Trigger

                // Show custom success message
                if (role === 'LANDLORD') {
                    setSuccessMessage("Congratulations! Let's make some money.");
                } else {
                    setSuccessMessage("Account Created! Let's do our magic to get you the dream home.");
                }
                setIsSuccessAnimation(true);
            }
        } catch (err: any) {
            let msg = err.message || 'Authentication failed';
            if (msg.includes('Invalid login credentials')) {
                msg = "We couldn't find an account with those details. Please check your email and password.";
            }
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: window.location.origin + '/reset-password', // Ensure route exists or just main
            });

            if (error) throw error;

            setSuccessMessage("We've sent you a link to reset your password. Check your email!");
            setIsSuccessAnimation(true); // Maybe happy here too?
        } catch (err: any) {
            setError(err.message || 'Failed to send reset email.');
        } finally {
            setLoading(false);
        }


    };

    const handleUseCurrentLocation = () => {
        if (navigator.geolocation) {
            setLoading(true);
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    // For now, we'll just put coordinates or a placeholder.
                    // In a real app, we'd reverse geocode this.
                    // Mocking a successful "Dakar" detection for the user request
                    setLocation("Dakar, Senegal");
                    setLoading(false);
                },
                (error) => {
                    console.error("Error getting location:", error);
                    setError("Could not get your location. Please enter it manually.");
                    setLoading(false);
                }
            );
        } else {
            setError("Geolocation is not supported by this browser.");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-primary-100 p-4 relative overflow-hidden">

            {/* New Magic Background */}
            <MagicBackground />

            {/* Background Decorative Blobs */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-primary-200/20 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-200/20 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-32 left-20 w-96 h-96 bg-pink-200/20 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-4000"></div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8 relative z-10"
            >
                {/* SUCCESS OVERLAY */}
                <AnimatePresence>
                    {successMessage && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-white/95 backdrop-blur-md z-50 rounded-3xl flex flex-col items-center justify-center p-8 text-center"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: 'spring', delay: 0.2 }}
                                className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6"
                            >
                                <Sparkles className="w-10 h-10 text-green-600" />
                            </motion.div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                {isForgot ? 'Check your Email' : 'Check your Email!'}
                            </h3>
                            <p className="text-lg text-gray-600 font-medium leading-relaxed max-w-xs mx-auto mb-6">
                                {successMessage}
                            </p>
                            <div className="bg-primary-50 p-4 rounded-xl flex items-center gap-3 text-left">
                                <Mail className="w-8 h-8 text-primary-600" />
                                <div>
                                    <p className="text-sm font-bold text-gray-900">{isForgot ? 'Reset Link Sent' : 'Confirmation Link Sent'}</p>
                                    <p className="text-xs text-gray-500">{isForgot ? 'Follow the link to reset your password.' : 'Please check your inbox to activate your account.'}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => { setSuccessMessage(null); setIsLogin(true); setIsForgot(false); }}
                                className="mt-8 text-sm text-primary-600 font-bold hover:underline"
                            >
                                Back to Sign In
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="text-center mb-2">
                    <h1 className="font-serif font-bold text-3xl text-gray-900">NextPad <span className="text-primary-600">Africa</span></h1>
                    <p className="text-gray-500 text-sm mt-1">
                        {isForgot ? 'No worries, it happens!' : isLogin ? 'Welcome back! Missed you.' : 'Join the future of African housing.'}
                    </p>
                </div>

                {!isForgot && !successMessage && (
                    <Mascot isFocusingEmail={focusEmail} isFocusingPassword={focusPassword} hasError={!!error} />
                )}

                {error && (
                    <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4 flex items-center gap-2">
                        <span className="block w-1.5 h-1.5 bg-red-600 rounded-full" />
                        {error}
                    </div>
                )}

                {isForgot ? (
                    <form onSubmit={handleResetPassword} className="space-y-4 mt-8">
                        <div className="relative">
                            <Mail className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 focus:bg-white border border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-primary-600/30 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send Reset Link'}
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsForgot(false)}
                            className="w-full text-center text-sm text-gray-500 hover:text-primary-600 font-medium py-2"
                        >
                            Back to Sign In
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* SIGNUP ONLY: Role & Name */}
                        <AnimatePresence>
                            {!isLogin && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="space-y-4 overflow-hidden"
                                >
                                    {/* Role Selection */}
                                    <div className="grid grid-cols-2 gap-3 mb-2">
                                        <button
                                            type="button"
                                            onClick={() => setRole('TENANT')}
                                            className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${role === 'TENANT' ? 'bg-primary-50 border-primary-500 text-primary-700 ring-2 ring-primary-200' : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'}`}
                                        >
                                            <UserCircle2 className="w-6 h-6" />
                                            <span className="text-xs font-bold">Tenant</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setRole('LANDLORD')}
                                            className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${role === 'LANDLORD' ? 'bg-primary-50 border-primary-500 text-primary-700 ring-2 ring-primary-200' : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'}`}
                                        >
                                            <Building2 className="w-6 h-6" />
                                            <span className="text-xs font-bold">Landlord</span>
                                        </button>
                                    </div>

                                    <div className="relative">
                                        <UserCircle2 className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
                                        <input
                                            type="text"
                                            placeholder="Full Name"
                                            className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 focus:bg-white border border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required={!isLogin}
                                        />
                                    </div>


                                    {/* Whatsapp Number */}
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
                                        <input
                                            type="tel"
                                            placeholder="WhatsApp Number"
                                            className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 focus:bg-white border border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            required={!isLogin}
                                        />
                                    </div>

                                    {/* Gender Selection */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setGender('female')}
                                            className={`p-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${gender === 'female' ? 'bg-pink-50 border-pink-500 text-pink-700 font-bold ring-2 ring-pink-200' : 'bg-white border-gray-200 text-gray-500'}`}
                                        >
                                            <span className="text-xl">👩</span> Female
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setGender('male')}
                                            className={`p-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${gender === 'male' ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold ring-2 ring-blue-200' : 'bg-white border-gray-200 text-gray-500'}`}
                                        >
                                            <span className="text-xl">👨</span> Male
                                        </button>
                                    </div>

                                    {/* Location (Tenant Only) */}
                                    {role === 'TENANT' && (
                                        <div className="relative">
                                            <MapPin className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
                                            <input
                                                type="text"
                                                placeholder="Current Location (e.g. Dakar)"
                                                className="w-full pl-12 pr-12 py-3 rounded-xl bg-gray-50 focus:bg-white border border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
                                                value={location}
                                                onChange={(e) => setLocation(e.target.value)}
                                                required={!isLogin && role === 'TENANT'}
                                            />
                                            <button
                                                type="button"
                                                onClick={handleUseCurrentLocation}
                                                className="absolute right-4 top-3.5 text-gray-400 hover:text-primary-600 transition-colors"
                                                title="Use Current Location"
                                            >
                                                <Locate className="w-5 h-5" />
                                            </button>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="relative">
                            <UserCircle2 className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
                            <input
                                type="email"
                                placeholder="Email Address"
                                className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 focus:bg-white border border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                onFocus={() => setFocusEmail(true)}
                                onBlur={() => setFocusEmail(false)}
                                required
                            />
                        </div>

                        <div className="relative">
                            <KeyRound className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                className="w-full pl-12 pr-12 py-3 rounded-xl bg-gray-50 focus:bg-white border border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onFocus={() => setFocusPassword(true)}
                                onBlur={() => setFocusPassword(false)}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>

                            {/* Forgot Password Link - Only show on Login */}
                            {isLogin && !loading && (
                                <div className="text-right mt-2">
                                    <button
                                        type="button"
                                        onClick={() => setIsForgot(true)}
                                        className="text-xs font-semibold text-primary-600 hover:text-primary-700"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-primary-600/30 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                <>
                                    {isLogin ? 'Sign In' : 'Create Account'}
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>
                )}

                <div className="mt-6 text-center">
                    {!isForgot && (
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-sm text-gray-500 hover:text-primary-600 font-medium transition-colors"
                        >
                            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
                        </button>
                    )}
                </div>

            </motion.div>
        </div >
    );
};
