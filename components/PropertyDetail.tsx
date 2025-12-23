import React, { useState } from 'react';
import { Property, RequestStatus, User } from '../types';
import { ApplicationModal } from './ApplicationModal';
import { ArrowLeft, Check, Calendar, MapPin, Share2, Heart, User as UserIcon, ShieldCheck, Home, Accessibility, BadgeCheck, Video, Box, Image as ImageIcon, Camera, Clock, XCircle, CheckCircle, Edit, Star, Sun, Wind, ChevronRight, MessageCircle, Sparkles } from 'lucide-react';
import { CurrencyCode, formatPrice } from '../services/currencyService';

interface PropertyDetailProps {
    property: Property;
    onBack: () => void;
    currency: CurrencyCode;
    onRequestVisit: (property: Property) => void;
    requestStatus?: RequestStatus;
    canRequest: boolean;
    activeRequestCount: number;
    user: User;
    onEdit?: (property: Property) => void;
    onContactLandlord?: (id: string, name: string) => void;
}

type MediaMode = 'photos' | 'video' | '3d' | 'floorplan';

export const PropertyDetail: React.FC<PropertyDetailProps> = ({
    property,
    onBack,
    currency,
    onRequestVisit,
    requestStatus,
    canRequest,
    activeRequestCount,
    user,
    onEdit,
    onContactLandlord
}) => {
    const [activeImage, setActiveImage] = useState(property.images[0]);
    const [mediaMode, setMediaMode] = useState<MediaMode>('photos');
    const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false);

    const [isFavorite, setIsFavorite] = useState(() => {
        const saved = localStorage.getItem('favorites');
        return saved ? JSON.parse(saved).includes(property.id) : false;
    });

    const isOwner = user.role === 'LANDLORD' && user.id === property.ownerId;
    const isLandlord = user.role === 'LANDLORD';
    const hasPendingRequest = requestStatus === 'PENDING';

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: property.title,
                    text: `Check out this property in ${property.city} on NextPad Africa!`,
                    url: window.location.href,
                });
            } catch (err) {
                console.log('Error sharing:', err);
            }
        } else {
            // Fallback
            navigator.clipboard.writeText(window.location.href);
            alert("Link copied to clipboard!");
        }
    };

    const toggleFavorite = () => {
        const saved = JSON.parse(localStorage.getItem('favorites') || '[]');
        let newFavorites;
        if (isFavorite) {
            newFavorites = saved.filter((id: string) => id !== property.id);
        } else {
            newFavorites = [...saved, property.id];
        }
        localStorage.setItem('favorites', JSON.stringify(newFavorites));
        setIsFavorite(!isFavorite);
    };

    const handleAskAI = () => {
        alert("NextPad AI Assistant is coming soon! Check back later.");
    };

    const handleRequestClick = () => {
        if (canRequest) {
            setIsApplicationModalOpen(true);
        }
    };

    const submitRequest = async () => {
        try {
            const { supabase } = await import('../lib/supabaseClient');
            const { error } = await supabase
                .from('visit_requests')
                .insert({
                    property_id: property.id,
                    tenant_id: user.id,
                    landlord_id: property.ownerId,
                    status: 'PENDING'
                });

            if (error) throw error;

            onRequestVisit(property); // Updates local state for UI feedback
            setIsApplicationModalOpen(false);
        } catch (err) {
            console.error("Error sending request:", err);
            alert("Failed to send request.");
        }
    };

    const renderActionButton = () => {
        if (isOwner) {
            return (
                <button
                    onClick={() => onEdit && onEdit(property)}
                    className="w-full bg-gray-900 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200"
                >
                    <Edit className="w-4 h-4" /> Manage Listing
                </button>
            );
        }
        if (isLandlord) {
            return (
                <div className="bg-gray-100 text-gray-500 font-medium py-4 px-6 rounded-xl text-center text-sm border border-gray-200">
                    Switch to a Tenant account to request visits.
                </div>
            );
        }
        if (requestStatus === 'PENDING') {
            return (
                <button disabled className="w-full bg-yellow-50 text-yellow-700 border border-yellow-200 font-bold py-4 px-6 rounded-xl cursor-not-allowed flex items-center justify-center gap-2">
                    <Clock className="w-5 h-5" /> Request Pending
                </button>
            );
        }
        if (requestStatus === 'ACCEPTED') {
            return (
                <button disabled className="w-full bg-green-50 text-green-700 border border-green-200 font-bold py-4 px-6 rounded-xl cursor-not-allowed flex items-center justify-center gap-2">
                    <CheckCircle className="w-5 h-5" /> Visit Scheduled
                </button>
            );
        }
        if (requestStatus === 'REJECTED') {
            return (
                <button disabled className="w-full bg-red-50 text-red-600 border border-red-200 font-bold py-4 px-6 rounded-xl cursor-not-allowed flex items-center justify-center gap-2">
                    <XCircle className="w-5 h-5" /> Request Rejected
                </button>
            );
        }
        if (!canRequest) {
            return (
                <button disabled className="w-full bg-gray-100 text-gray-400 font-bold py-4 px-6 rounded-xl cursor-not-allowed border border-gray-200">
                    Max 3 Requests Active
                </button>
            );
        }
        return (
            <button
                onClick={handleRequestClick}
                className="w-full bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-xl shadow-primary-500/30 transform hover:-translate-y-0.5"
            >
                <Clock className="w-5 h-5 mr-2" /> Request Visit
            </button>
        );
    };

    return (
        <div className="animate-fade-in bg-white min-h-screen relative pb-20">

            {/* Immersive Navigation */}
            <div className="flex items-center justify-between mb-4 md:mb-6">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors px-3 py-2 rounded-lg hover:bg-gray-100"
                >
                    <ArrowLeft className="w-5 h-5" />
                    <span className="hidden sm:inline">Back</span>
                </button>
                <div className="flex gap-2 sm:gap-3">
                    <button
                        onClick={handleShare}
                        className="p-2 sm:p-3 text-gray-500 hover:bg-gray-100 rounded-full transition-colors border border-transparent hover:border-gray-200"
                    >
                        <Share2 className="w-5 h-5" />
                    </button>
                    <button
                        onClick={toggleFavorite}
                        className={`p-2 sm:p-3 rounded-full transition-colors border border-transparent ${isFavorite ? 'bg-red-50 text-red-500 hover:border-red-100' : 'text-gray-500 hover:bg-red-50 hover:text-red-500 hover:border-red-100'}`}
                    >
                        <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>
                </div>
            </div>

            <div className="max-w-[1600px] mx-auto">

                {/* Hero Gallery Grid - SMART GRID */}
                <div className="p-4 md:p-6 h-[60vh] min-h-[500px]">
                    {/* 
                        Grid Logic:
                        1 image: 1 full column
                        2 images: 2 columns
                        3 images: 1 large + 2 small
                        4+ images: 1 large + 3 small
                     */}
                    <div className={`grid gap-2 sm:gap-4 h-full ${property.images.length === 1 ? 'grid-cols-1' :
                        property.images.length === 2 ? 'grid-cols-2' :
                            property.images.length === 3 ? 'grid-cols-1 md:grid-cols-3' :
                                'grid-cols-1 md:grid-cols-4'
                        }`}>

                        {/* Media Content Switcher */}
                        {(mediaMode === 'photos' || (!property.videoUrl && !property.virtualTourUrl && !property.floorPlanUrl)) ? (
                            <>
                                {/* Main Image always active */}
                                <div className={`${property.images.length === 1 ? 'col-span-1' :
                                    property.images.length === 2 ? 'col-span-1' :
                                        property.images.length === 3 ? 'md:col-span-2' :
                                            'md:col-span-2 md:row-span-2'
                                    } relative group rounded-3xl overflow-hidden cursor-pointer shadow-sm`} onClick={() => setActiveImage(property.images[0])}>
                                    <img src={property.images[0]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Main" />
                                    <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
                                    {property.isVerified && (
                                        <div className="absolute top-6 left-6 bg-white/95 backdrop-blur-md text-emerald-700 px-4 py-2 rounded-full font-bold text-sm flex items-center shadow-lg">
                                            <BadgeCheck className="w-4 h-4 mr-1.5 fill-emerald-100" /> Verified
                                        </div>
                                    )}
                                </div>

                                {/* Secondary Images - Only render if they exist */}
                                {property.images.slice(1, 4).map((img, i) => (
                                    <div key={i} className="hidden md:block relative group rounded-3xl overflow-hidden cursor-pointer" onClick={() => setActiveImage(img)}>
                                        <img src={img} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt={`View ${i + 2}`} />
                                        {i === 2 && property.images.length > 4 && (
                                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                                <span className="text-white font-bold text-lg">+{property.images.length - 4} More</span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </>
                        ) : mediaMode === 'video' && property.videoUrl ? (
                            <div className="col-span-full h-full bg-black rounded-3xl overflow-hidden flex items-center justify-center relative">
                                <video src={property.videoUrl} controls className="w-full h-full object-contain" />
                            </div>
                        ) : mediaMode === '3d' && property.virtualTourUrl ? (
                            <div className="col-span-full h-full bg-gray-100 rounded-3xl overflow-hidden relative">
                                <iframe src={property.virtualTourUrl} className="w-full h-full border-0" title="Virtual Tout" allowFullScreen />
                            </div>
                        ) : mediaMode === 'floorplan' && property.floorPlanUrl ? (
                            <div className="col-span-full h-full bg-white border border-gray-200 rounded-3xl overflow-hidden p-4 flex items-center justify-center relative">
                                <img src={property.floorPlanUrl} className="w-full h-full object-contain" alt="Floor Plan" />
                            </div>
                        ) : null}
                    </div>
                </div>

                {/* Floating Media Toggles */}
                <div className="flex justify-center -mt-8 relative z-20 mb-12">
                    <div className="bg-white p-2 rounded-full shadow-xl border border-gray-100 flex gap-1">
                        {[
                            { id: 'photos', icon: Camera, label: 'Photos' },
                            { id: 'video', icon: Video, label: 'Video', show: !!property.videoUrl },
                            { id: '3d', icon: Box, label: '3D Tour', show: !!property.virtualTourUrl },
                            { id: 'floorplan', icon: ImageIcon, label: 'Plans', show: !!property.floorPlanUrl }
                        ].map(item => item.show !== false && (
                            <button
                                key={item.id}
                                onClick={() => setMediaMode(item.id as MediaMode)}
                                className={`px-6 py-3 rounded-full flex items-center font-medium transition-all ${mediaMode === item.id
                                    ? 'bg-gray-900 text-white shadow-lg transform scale-105'
                                    : 'text-gray-600 hover:bg-gray-100'}`}
                            >
                                <item.icon className="w-4 h-4 mr-2" /> {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">

                    {/* Left Column: Details */}
                    <div className="lg:col-span-8 space-y-10">

                        {/* Title & Price Header */}
                        <div className="flex flex-col md:flex-row justify-between items-start gap-4 border-b border-gray-100 pb-8">
                            <div>
                                <h1 className="text-4xl font-serif font-bold text-gray-900 mb-2">{property.title}</h1>
                                <p className="flex items-center text-gray-500 text-lg">
                                    <MapPin className="w-5 h-5 mr-2 text-primary-500" />
                                    {property.address}, {property.city}
                                </p>
                                <div className="flex gap-4 mt-6">
                                    <span className="inline-flex items-center px-3 py-1 rounded-md bg-blue-50 text-blue-700 font-medium text-sm border border-blue-100">
                                        {property.type}
                                    </span>
                                    {property.programsAccepted.length > 0 && (
                                        <span className="inline-flex items-center px-3 py-1 rounded-md bg-emerald-50 text-emerald-700 font-medium text-sm border border-emerald-100">
                                            Assistance Accepted
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="text-left md:text-right bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                <p className="text-gray-500 text-sm font-medium mb-1">Monthly Rent</p>
                                <p className="text-4xl font-bold text-gray-900">{formatPrice(property.price, currency)}</p>
                                <p className="text-emerald-600 text-sm font-bold flex items-center justify-end mt-1">
                                    <CheckCircle className="w-3 h-3 mr-1" /> Price Guaranteed
                                </p>
                            </div>
                        </div>

                        {/* Quick Stats Grid */}
                        <div className="grid grid-cols-4 gap-4">
                            <div className="bg-gray-50 rounded-2xl p-4 text-center border border-gray-100">
                                <p className="text-gray-500 text-xs font-bold uppercase mb-1">Bedrooms</p>
                                <p className="text-2xl font-bold text-gray-900">{property.bedrooms}</p>
                            </div>
                            <div className="bg-gray-50 rounded-2xl p-4 text-center border border-gray-100">
                                <p className="text-gray-500 text-xs font-bold uppercase mb-1">Bathrooms</p>
                                <p className="text-2xl font-bold text-gray-900">{property.bathrooms}</p>
                            </div>
                            <div className="bg-gray-50 rounded-2xl p-4 text-center border border-gray-100">
                                <p className="text-gray-500 text-xs font-bold uppercase mb-1">Size</p>
                                <p className="text-2xl font-bold text-gray-900">{property.sqft} <span className="text-sm text-gray-400">sqft</span></p>
                            </div>
                            <div className="bg-gray-50 rounded-2xl p-4 text-center border border-gray-100">
                                <p className="text-gray-500 text-xs font-bold uppercase mb-1">Safety</p>
                                <div className="flex items-center justify-center gap-1">
                                    <p className="text-2xl font-bold text-gray-900">{property.safetyRating || 4.5}</p>
                                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">About this home</h2>
                            <div className="prose prose-lg text-gray-600 leading-relaxed whitespace-pre-line">
                                {property.description}
                            </div>
                        </div>

                        {/* Photo Tour */}
                        {/* Photo Tour */}
                        {property.images.length > 0 && (() => {
                            // Group photos by caption/folder
                            const groupsMap = new Map<string, string[]>();
                            const unassigned: string[] = [];

                            property.images.forEach(img => {
                                const caption = property.imageCaptions?.[img];
                                if (caption) {
                                    if (!groupsMap.has(caption)) groupsMap.set(caption, []);
                                    groupsMap.get(caption)?.push(img);
                                } else {
                                    unassigned.push(img);
                                }
                            });

                            return (
                                <div className="space-y-8">
                                    <h2 className="text-2xl font-bold text-gray-900">Photo tour</h2>

                                    {Array.from(groupsMap.entries()).map(([name, images]) => (
                                        <div key={name}>
                                            <h3 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
                                                <div className="w-1 h-5 bg-primary-600 rounded-full"></div>
                                                {name}
                                            </h3>
                                            <div className="flex gap-4 overflow-x-auto pb-6 snap-x snap-mandatory hide-scrollbar">
                                                {images.map((img, i) => (
                                                    <div key={i} className="min-w-[280px] w-[280px] md:min-w-[320px] md:w-[320px] snap-center shrink-0">
                                                        <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-gray-100 mb-2 shadow-sm border border-gray-100 relative group">
                                                            <img src={img} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" alt={`${name} ${i + 1}`} />
                                                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none" />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}

                                    {unassigned.length > 0 && (
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
                                                <div className="w-1 h-5 bg-gray-300 rounded-full"></div>
                                                General
                                            </h3>
                                            <div className="flex gap-4 overflow-x-auto pb-6 snap-x snap-mandatory hide-scrollbar">
                                                {unassigned.map((img, i) => (
                                                    <div key={i} className="min-w-[280px] w-[280px] md:min-w-[320px] md:w-[320px] snap-center shrink-0">
                                                        <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-gray-100 mb-2 shadow-sm border border-gray-100">
                                                            <img src={img} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" alt={`General ${i + 1}`} />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })()}

                        {/* Highlights / Amenities */}
                        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
                            <h2 className="text-2xl font-bold mb-8 relative z-10">Premium Amenities</h2>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-8 relative z-10">
                                {property.amenities.map((amenity, idx) => (
                                    <div key={idx} className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                                            <Check className="w-4 h-4 text-white" />
                                        </div>
                                        <span className="font-medium text-gray-100">{amenity}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Map / Location Placeholder */}
                        {/* Map / Location Placeholder */}
                        <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${property.address}, ${property.city}`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block rounded-3xl border border-gray-200 overflow-hidden h-64 bg-gray-100 flex items-center justify-center relative hover:opacity-95 transition-opacity cursor-pointer group"
                        >
                            <div className="text-center z-10 bg-white/90 backdrop-blur px-6 py-4 rounded-2xl shadow-sm group-hover:scale-105 transition-transform">
                                <MapPin className="w-8 h-8 text-primary-600 mx-auto mb-2" />
                                <p className="text-gray-900 font-bold text-sm">View on Google Maps</p>
                                <p className="text-gray-500 text-xs mt-1">{property.city}</p>
                            </div>
                            <img src="https://picsum.photos/seed/map/1200/400?blur=5" className="absolute inset-0 w-full h-full object-cover opacity-50" alt="Map BG" />
                        </a>

                    </div>

                    {/* Right Column: Sticky Action Card */}
                    <div className="lg:col-span-4">
                        <div className="sticky top-28 space-y-6">

                            {/* Booking Card */}
                            <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 p-6 md:p-8">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-4">
                                        <img src={property.ownerImage || 'https://via.placeholder.com/150'} alt="Owner" className="w-14 h-14 rounded-full border-2 border-white shadow-md object-cover" />
                                        <div>
                                            <p className="text-sm text-gray-500">Listed by</p>
                                            <p className="font-bold text-gray-900">{property.ownerName}</p>
                                        </div>
                                    </div>
                                    <button className="p-3 hover:bg-gray-100 rounded-full transition-colors" title="View Profile">
                                        <ChevronRight className="w-5 h-5 text-gray-400" />
                                    </button>
                                </div>

                                <div className="mb-8">
                                    {renderActionButton()}

                                    {/* NEW: Explicit Chat Button for Desktop */}
                                    {!isLandlord && (
                                        <button
                                            onClick={() => onContactLandlord && onContactLandlord(property.ownerId, property.ownerName)}
                                            className="w-full mt-3 py-4 bg-white border-2 border-primary-100 text-primary-700 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-primary-50 hover:border-primary-200 transition-all shadow-sm"
                                        >
                                            <MessageCircle className="w-5 h-5" /> Message Landlord
                                        </button>
                                    )}

                                    {!isLandlord && !canRequest && !requestStatus && (
                                        <p className="text-xs text-red-500 text-center mt-3 bg-red-50 py-2 rounded-lg">
                                            You have reached the limit of 3 active requests.
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-4 pt-6 border-t border-gray-100">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500 flex items-center"><Calendar className="w-4 h-4 mr-2" /> Availability</span>
                                        <span className="font-medium text-gray-900">{property.availabilityDate ? new Date(property.availabilityDate).toLocaleDateString() : 'Available Now'}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500 flex items-center"><ShieldCheck className="w-4 h-4 mr-2" /> Verification</span>
                                        <span className={`font-medium ${property.isVerified ? 'text-emerald-600' : 'text-gray-400'}`}>{property.isVerified ? 'Verified Listing' : 'Unverified'}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500 flex items-center"><Sun className="w-4 h-4 mr-2" /> Natural Light</span>
                                        <span className="font-medium text-gray-900">Excellent</span>
                                    </div>
                                </div>
                            </div>

                            {/* Help Card */}
                            <div className="bg-blue-50 rounded-3xl p-6 border border-blue-100">
                                <h3 className="font-bold text-blue-900 mb-2">Need Help?</h3>
                                <p className="text-sm text-blue-700 mb-4">Our AI assistant can help you check if you qualify for this property.</p>
                                <button
                                    onClick={handleAskAI}
                                    className="w-full py-3 bg-white text-blue-600 font-bold rounded-xl shadow-sm hover:shadow-md transition-all text-sm flex items-center justify-center gap-2"
                                >
                                    <Sparkles className="w-4 h-4" /> Ask NextPad AI
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            </div>

            {isApplicationModalOpen && (
                <ApplicationModal
                    property={property}
                    onClose={() => setIsApplicationModalOpen(false)}
                    onSubmit={submitRequest}
                    activeCount={activeRequestCount}
                />
            )}

            {/* Mobile Sticky Action Bar */}
            <div className="md:hidden fixed bottom-16 inset-x-0 p-4 bg-white/95 backdrop-blur-md border-t border-gray-200 z-40 flex items-center justify-between gap-3 safe-area-bottom">
                {!isLandlord && (
                    <button
                        onClick={() => onContactLandlord && onContactLandlord(property.ownerId, property.ownerName)}
                        className="p-3 bg-gray-100 text-primary-700 rounded-xl hover:bg-gray-200 transition-colors"
                        title="Chat"
                    >
                        <MessageCircle className="w-6 h-6" />
                    </button>
                )}

                {isLandlord ? (
                    <button
                        disabled
                        className="flex-1 px-6 py-3 bg-gray-100 text-gray-400 rounded-xl font-bold"
                    >
                        Your Property
                    </button>
                ) : (
                    <button
                        onClick={handleRequestClick}
                        className={`flex-1 px-6 py-3 rounded-xl font-bold shadow-lg transition-all ${canRequest
                            ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-primary-500/30 active:scale-95'
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            }`}
                        disabled={!canRequest}
                    >
                        {user.role === 'LANDLORD'
                            ? "Landlord View"
                            : !user.hasPaidAccess
                                ? "Unlock to Request"
                                : hasPendingRequest
                                    ? "Request Pending"
                                    : "Request Visit"
                        }
                    </button>
                )}
            </div>

        </div>
    );
};
