import React from 'react';
import { Star, Quote, User, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

const TESTIMONIALS = [
    {
        id: 1,
        name: "Sarah M.",
        role: "Tenant",
        location: "Kigali, Rwanda",
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150",
        quote: "NextPad made finding my dream apartment so easy! The virtual tours saved me so much time.",
        rating: 5
    },
    {
        id: 2,
        name: "James K.",
        role: "Landlord",
        location: "Nairobi, Kenya",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150",
        quote: "Managing my properties has never been smoother. The dashboard gives me all the insights I need.",
        rating: 5
    },
    {
        id: 3,
        name: "Grace L.",
        role: "Tenant",
        location: "Kampala, Uganda",
        image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150&h=150",
        quote: "I love the secure payment system. It gave me peace of mind when booking my first home.",
        rating: 4
    }
];

export const HappyUsers = () => {
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
            <div className="text-center mb-16">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">Happy Users</h1>
                <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                    Hear from the community of tenants and landlords who have found their perfect match on NextPad.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {TESTIMONIALS.map((testimonial, index) => (
                    <motion.div
                        key={testimonial.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex flex-col items-center text-center hover:shadow-md transition-shadow"
                    >
                        <div className="relative mb-6">
                            <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-primary-50">
                                <img src={testimonial.image} alt={testimonial.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="absolute -bottom-2 -right-2 bg-primary-600 text-white p-1.5 rounded-full">
                                <Quote className="w-4 h-4 fill-current" />
                            </div>
                        </div>

                        <div className="flex gap-1 mb-4 text-yellow-400">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`w-4 h-4 ${i < testimonial.rating ? 'fill-current' : 'text-gray-200'}`} />
                            ))}
                        </div>

                        <p className="text-gray-700 italic mb-6">"{testimonial.quote}"</p>

                        <div className="mt-auto">
                            <h3 className="font-bold text-gray-900">{testimonial.name}</h3>
                            <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mt-1">
                                <span className="font-medium text-primary-600">{testimonial.role}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {testimonial.location}</span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* CTA Section */}
            <div className="mt-20 bg-primary-900 rounded-3xl p-12 text-center text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="relative z-10">
                    <h2 className="text-3xl font-bold mb-4">Join 10,000+ Happy Users</h2>
                    <p className="text-primary-100 mb-8 max-w-xl mx-auto">Whether you're looking for a home or managing properties, start your journey today.</p>
                    <button className="bg-white text-primary-900 px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition-colors transform hover:scale-105 duration-200">
                        Get Started
                    </button>
                </div>
            </div>
        </div>
    );
};
