import React, { useState, useEffect } from 'react';
import { Property, PropertyType } from '../types';
import { X, Loader2, Plus, Trash, Video, Image as ImageIcon, Home, Building2, Building, Box, Check, CheckCircle, FolderPlus, Folder, ArrowRight, ArrowLeft, ChevronRight, MapPin, List, Camera, ChevronsUpDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CURRENCIES, CurrencyCode, convertToUSD } from '../services/currencyService';

interface AddListingModalProps {
    onClose: () => void;
    onSubmit: (property: Property) => void;
    initialData?: Property | null;
}

const PROPERTY_TYPES: { type: PropertyType; icon: any; label: string; desc: string }[] = [
    { type: 'Apartment', icon: Building2, label: "Apartment", desc: "A flat in a multi-unit building" },
    { type: 'House', icon: Home, label: "House", desc: "Standalone residential property" },
    { type: 'Studio', icon: Box, label: "Studio", desc: "Open-plan compact living space" },
    { type: 'Condo', icon: Building, label: "Condo", desc: "Individually owned unit" },
];

const AMENITIES_LIST = ["Gym", "Pool", "Parking", "WiFi", "AC", "Security", "Balcony", "Garden", "Elevator", "Pets Allowed"];

export const AddListingModal: React.FC<AddListingModalProps> = ({ onClose, onSubmit, initialData }) => {
    const [step, setStep] = useState(0);
    const [uploading, setUploading] = useState(false);
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [existingImages, setExistingImages] = useState<string[]>([]);
    const [videoFile, setVideoFile] = useState<File | null>(null);

    const [listingCurrency, setListingCurrency] = useState<CurrencyCode>('XOF');
    const [displayPrice, setDisplayPrice] = useState('');

    const [formData, setFormData] = useState<Partial<Property>>({
        title: '', price: 0, address: '', city: '', type: 'Apartment',
        bedrooms: 1, bathrooms: 1, sqft: 500, description: '',
        amenities: [], programsAccepted: [], accessibilityFeatures: [],
        images: [], videoUrl: '', virtualTourUrl: '', floorPlanUrl: '',
        availabilityDate: new Date().toISOString().split('T')[0],
        badge: '',
    });

    const [tempAmenity, setTempAmenity] = useState('');
    interface PhotoGroup {
        id: string;
        name: string;
        images: (string | File)[]; // Can be URL or File
    }

    const [photoGroups, setPhotoGroups] = useState<PhotoGroup[]>([
        { id: 'living', name: 'Living Room', images: [] },
        { id: 'kitchen', name: 'Kitchen', images: [] },
        { id: 'bedroom', name: 'Bedroom', images: [] },
        { id: 'bath', name: 'Bathroom', images: [] },
        { id: 'exterior', name: 'Exterior', images: [] }
    ]);
    const [newGroupName, setNewGroupName] = useState('');
    const [isAddingGroup, setIsAddingGroup] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);

            // Rehydrate Groups
            const captions = initialData.imageCaptions || {};
            const allImages = initialData.images || [];

            // 1. Group by caption
            const groupsMap = new Map<string, string[]>(); // Name -> URLs
            const unassigned: string[] = [];

            allImages.forEach(img => {
                const name = captions[img];
                if (name) {
                    if (!groupsMap.has(name)) groupsMap.set(name, []);
                    groupsMap.get(name)?.push(img);
                } else {
                    unassigned.push(img);
                }
            });

            const newGroups: PhotoGroup[] = [];
            groupsMap.forEach((imgs, name) => {
                newGroups.push({ id: name + Math.random(), name, images: imgs });
            });

            // If "General" exists, merge unassigned, else create it
            if (unassigned.length > 0) {
                const general = newGroups.find(g => g.name === 'General');
                if (general) general.images.push(...unassigned);
                else newGroups.push({ id: 'general', name: 'General', images: unassigned });
            }

            // Ensure default groups exist if empty? No, respect loaded data.
            // But if completely new (no captions), maybe keep defaults?
            if (newGroups.length === 0 && allImages.length === 0) {
                // Keep default structure
            } else {
                // Merge loaded groups with defaults? Or just use loaded?
                // Let's use loaded + defaults that are NOT in loaded
                const loadedNames = new Set(newGroups.map(g => g.name));
                const defaults = [
                    { id: 'living', name: 'Living Room', images: [] },
                    { id: 'kitchen', name: 'Kitchen', images: [] },
                    { id: 'bedroom', name: 'Bedroom', images: [] },
                    { id: 'bath', name: 'Bathroom', images: [] },
                    { id: 'exterior', name: 'Exterior', images: [] }
                ];
                defaults.forEach(d => {
                    if (!loadedNames.has(d.name)) newGroups.push(d);
                });
                setPhotoGroups(newGroups);
            }
        }
    }, [initialData]);

    const handleAddGroup = () => {
        if (!newGroupName.trim()) return;
        setPhotoGroups([...photoGroups, { id: Date.now().toString(), name: newGroupName, images: [] }]);
        setNewGroupName('');
        setIsAddingGroup(false);
    };

    const handleGroupImageSelect = (e: React.ChangeEvent<HTMLInputElement>, groupId: string) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            setPhotoGroups(prev => prev.map(g => {
                if (g.id === groupId) {
                    return { ...g, images: [...g.images, ...files] };
                }
                return g;
            }));
        }
    };

    const removeImageFromGroup = (groupId: string, imgIndex: number) => {
        setPhotoGroups(prev => prev.map(g => {
            if (g.id === groupId) {
                return { ...g, images: g.images.filter((_, i) => i !== imgIndex) };
            }
            return g;
        }));
    };


    // Camera Logic
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [activeCameraGroupId, setActiveCameraGroupId] = useState<string | null>(null);
    const videoRef = React.useRef<HTMLVideoElement>(null);
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const [cameraStream, setCameraStream] = React.useState<MediaStream | null>(null);

    const startCamera = async (groupId: string) => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            setCameraStream(stream);
            setActiveCameraGroupId(groupId);
            setIsCameraOpen(true);
            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    videoRef.current.play();
                }
            }, 100);
        } catch (err) {
            console.error("Error accessing camera:", err);
            alert("Could not access camera. Please ensure you have granted camera permissions.");
        }
    };

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            setCameraStream(null);
        }
        setIsCameraOpen(false);
        setActiveCameraGroupId(null);
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current && activeCameraGroupId) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');

            if (context) {
                // Set canvas dimensions to match video
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);

                canvas.toBlob((blob) => {
                    if (blob) {
                        const file = new File([blob], `photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
                        // Add to group
                        setPhotoGroups(prev => prev.map(g => {
                            if (g.id === activeCameraGroupId) {
                                return { ...g, images: [...g.images, file] };
                            }
                            return g;
                        }));
                    }
                    stopCamera();
                }, 'image/jpeg', 0.85);
            }
        }
    };

    const deleteGroup = (groupId: string) => {
        if (window.confirm('Delete this folder and all its photos?')) {
            setPhotoGroups(prev => prev.filter(g => g.id !== groupId));
        }
    }

    const handleNext = () => setStep(s => Math.min(s + 1, 4));
    const handleBack = () => setStep(s => Math.max(s - 1, 0));

    const uploadFile = async (file: File, bucket: 'property-images' | 'property-videos') => {
        const { supabase } = await import('../lib/supabaseClient');
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const { error } = await supabase.storage.from(bucket).upload(fileName, file);
        if (error) throw error;
        const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
        return data.publicUrl;
    };

    const handleSubmit = async () => {
        setUploading(true);
        try {
            const { data: { user } } = await import('../lib/supabaseClient').then(m => m.supabase.auth.getUser());
            if (!user) { alert("Please login."); return; }

            // Upload Logic
            // 1. Flatten all images and upload new files
            const finalImages: string[] = [];
            const finalCaptions: Record<string, string> = {};

            for (const group of photoGroups) {
                for (const img of group.images) {
                    let url: string;
                    if (typeof img === 'string') {
                        url = img;
                    } else {
                        url = await uploadFile(img as File, 'property-images');
                    }
                    finalImages.push(url);
                    finalCaptions[url] = group.name;
                }
            }

            let uploadedVideoUrl = initialData?.videoUrl || '';
            if (videoFile) uploadedVideoUrl = await uploadFile(videoFile, 'property-videos');
            else if (formData.videoUrl === '') uploadedVideoUrl = '';

            const propertyData = {
                owner_id: user.id,
                title: formData.title,
                description: formData.description,
                price: formData.price,
                address: formData.address,
                city: formData.city,
                type: formData.type,
                bedrooms: formData.bedrooms,
                bathrooms: formData.bathrooms,
                sqft: formData.sqft,
                amenities: formData.amenities,
                images: finalImages,

                // Snake Case Mappings
                video_url: uploadedVideoUrl || formData.videoUrl,
                floor_plan_url: formData.floorPlanUrl,
                virtual_tour_url: formData.virtualTourUrl,

                // New Columns (Ensure migration ran)
                image_captions: finalCaptions,
                badge: formData.badge,
                accessibility_features: formData.accessibilityFeatures,
                availability_date: formData.availabilityDate,

                is_verified: initialData?.isVerified || false,
            };

            const { supabase } = await import('../lib/supabaseClient');
            let resultData;

            if (initialData?.id) {
                const { data, error } = await supabase.from('properties').update(propertyData).eq('id', initialData.id).select().single();
                if (error) throw error;
                resultData = data;
            } else {
                const { data, error } = await supabase.from('properties').insert(propertyData).select().single();
                if (error) throw error;
                resultData = data;
            }

            onSubmit({
                ...formData as Property,
                id: resultData.id,
                ownerId: user.id,
                images: finalImages,
                videoUrl: uploadedVideoUrl,
                imageCaptions: finalCaptions
            });
        } catch (error) {
            console.error('Submission Error:', error);
            // Supabase errors are objects with a message property, not Error instances
            const errorMessage = (error as any)?.message || (error as Error)?.message || "Unknown error occurred";
            const errorDetails = (error as any)?.details || (error as any)?.hint || '';
            alert(`Failed to save: ${errorMessage} \n ${errorDetails}`);
        } finally {
            setUploading(false);
        }
    };

    const toggleAmenity = (amenity: string) => {
        const current = formData.amenities || [];
        if (current.includes(amenity)) {
            setFormData({ ...formData, amenities: current.filter(a => a !== amenity) });
        } else {
            setFormData({ ...formData, amenities: [...current, amenity] });
        }
    };

    // Render Steps
    const renderStepContent = () => {
        switch (step) {
            case 0: // Type
                return (
                    <div className="space-y-6">
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-bold text-gray-900 mb-2">What kind of place is it?</h2>
                            <p className="text-gray-500">Select the category that best describes your property.</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            {PROPERTY_TYPES.map((t) => (
                                <button
                                    key={t.type}
                                    onClick={() => setFormData({ ...formData, type: t.type })}
                                    className={`p-6 rounded-2xl border-2 text-left transition-all hover:scale-[1.02] flex flex-col gap-3 ${formData.type === t.type
                                        ? 'border-primary-600 bg-primary-50 ring-1 ring-primary-600'
                                        : 'border-gray-200 hover:border-primary-300'
                                        }`}
                                >
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${formData.type === t.type ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
                                        <t.icon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className={`font-bold text-lg ${formData.type === t.type ? 'text-primary-900' : 'text-gray-900'}`}>{t.label}</h3>
                                        <p className="text-xs text-gray-500">{t.desc}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                );
            case 1: // Basics
                return (
                    <div className="space-y-6">
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-bold text-gray-900 mb-2">Where is it located?</h2>
                            <p className="text-gray-500">Help tenants find your property easily.</p>
                        </div>
                        <div className="space-y-4 max-w-md mx-auto">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
                                <input
                                    type="text" value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none text-lg"
                                    placeholder="e.g. Sunny Apartment near Downtown"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">City</label>
                                    <input
                                        type="text" value={formData.city}
                                        onChange={e => setFormData({ ...formData, city: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none"
                                        placeholder="Kigali"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Address</label>
                                    <input
                                        type="text" value={formData.address}
                                        onChange={e => setFormData({ ...formData, address: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none"
                                        placeholder="KG 14 Ave"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Monthly Rent</label>
                                <div className="flex gap-2">
                                    {/* Currency Selector */}
                                    <div className="relative">
                                        <select
                                            value={listingCurrency}
                                            onChange={(e) => {
                                                const newCurrency = e.target.value as CurrencyCode;
                                                setListingCurrency(newCurrency);
                                                // Re-calculate USD price based on existing display price
                                                if (displayPrice) {
                                                    const usd = convertToUSD(Number(displayPrice), newCurrency);
                                                    setFormData(prev => ({ ...prev, price: usd }));
                                                }
                                            }}
                                            className="appearance-none h-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-primary-500 outline-none font-bold text-gray-700 cursor-pointer"
                                        >
                                            {Object.keys(CURRENCIES).map((code) => (
                                                <option key={code} value={code}>
                                                    {CURRENCIES[code as CurrencyCode].flag} {code}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronsUpDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    </div>

                                    {/* Price Input */}
                                    <div className="relative flex-1">
                                        <span className="absolute left-4 top-3.5 text-gray-500 font-bold">
                                            {CURRENCIES[listingCurrency].symbol}
                                        </span>
                                        <input
                                            type="number"
                                            value={displayPrice}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setDisplayPrice(val);
                                                setFormData({ ...formData, price: convertToUSD(Number(val), listingCurrency) });
                                            }}
                                            className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none font-mono font-bold text-lg"
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                                <p className="text-xs text-gray-400 mt-1 pl-1">
                                    Stored as approx. ${Math.round(formData.price || 0)} USD
                                </p>
                            </div>
                        </div>
                    </div>
                );
            case 2: // Details
                return (
                    <div className="space-y-6">
                        <div className="text-center mb-6">
                            <h2 className="text-3xl font-bold text-gray-900 mb-2">Key Features</h2>
                            <p className="text-gray-500">What makes your place special?</p>
                        </div>

                        <div className="bg-white border text-center border-gray-200 rounded-2xl p-6 grid grid-cols-4 gap-4 mb-6">
                            {/* Counters */}
                            {[
                                { label: 'Beds', key: 'bedrooms' as const },
                                { label: 'Baths', key: 'bathrooms' as const }
                            ].map(item => (
                                <div key={item.key} className="col-span-2 flex flex-col items-center">
                                    <label className="text-xs font-bold text-gray-500 uppercase mb-2">{item.label}</label>
                                    <div className="flex items-center gap-3">
                                        <button onClick={() => setFormData(p => ({ ...p, [item.key]: Math.max(0, (p[item.key] as number) - 1) }))}
                                            className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-xl font-bold">-</button>
                                        <span className="w-8 text-center font-bold text-xl">{formData[item.key]}</span>
                                        <button onClick={() => setFormData(p => ({ ...p, [item.key]: (p[item.key] as number) + 1 }))}
                                            className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-xl font-bold">+</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-3">Amenities</label>
                            <div className="flex flex-wrap gap-2 justify-center">
                                {AMENITIES_LIST.map(amenity => (
                                    <button
                                        key={amenity}
                                        onClick={() => toggleAmenity(amenity)}
                                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${formData.amenities?.includes(amenity)
                                            ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20'
                                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                                            }`}
                                    >
                                        {amenity}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                );
            case 3: // Media
                return (
                    <div className="space-y-6">
                        <div className="text-center mb-6">
                            <h2 className="text-3xl font-bold text-gray-900 mb-2">Showcase it!</h2>
                            <p className="text-gray-500">Organize your photos by room.</p>
                        </div>

                        <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
                            {photoGroups.map(group => (
                                <div key={group.id} className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                                    <div className="flex justify-between items-center mb-3">
                                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                            <Folder className="w-4 h-4 text-primary-600" /> {group.name}
                                        </h3>
                                        <button onClick={() => deleteGroup(group.id)} className="text-gray-400 hover:text-red-500"><Trash className="w-4 h-4" /></button>
                                    </div>

                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                                        {group.images.map((img, i) => (
                                            <div key={i} className="relative aspect-square rounded-lg overflow-hidden group/img bg-white border border-gray-200">
                                                <img
                                                    src={typeof img === 'string' ? img : URL.createObjectURL(img as File)}
                                                    className="w-full h-full object-cover"
                                                />
                                                <button
                                                    onClick={() => removeImageFromGroup(group.id, i)}
                                                    className="absolute top-1 right-1 bg-red-500/80 text-white p-1 rounded-full opacity-0 group-hover/img:opacity-100 transition-opacity"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}

                                        {/* Upload Button for this Group */}
                                        <div className="relative aspect-square rounded-lg border-2 border-dashed border-gray-300 hover:border-primary-500 hover:bg-primary-50 transition-colors flex flex-col items-center justify-center cursor-pointer text-gray-400 hover:text-primary-600">
                                            <input
                                                type="file" multiple accept="image/*"
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                onChange={(e) => handleGroupImageSelect(e, group.id)}
                                            />
                                            <Plus className="w-6 h-6 mb-1" />
                                            <span className="text-[10px] font-bold">Upload</span>
                                        </div>

                                        {/* Camera Button for this Group */}
                                        <div
                                            onClick={() => startCamera(group.id)}
                                            className="relative aspect-square rounded-lg border-2 border-dashed border-gray-300 hover:border-gray-800 hover:bg-gray-100 transition-colors flex flex-col items-center justify-center cursor-pointer text-gray-400 hover:text-gray-800"
                                        >
                                            <Camera className="w-6 h-6 mb-1" />
                                            <span className="text-[10px] font-bold">Camera</span>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <div className="flex flex-col gap-4">
                                {isAddingGroup ? (
                                    <div className="flex gap-2">
                                        <input
                                            autoFocus
                                            type="text"
                                            placeholder="Room Name (e.g. Master Bedroom)"
                                            className="flex-1 px-4 py-3 border border-primary-500 rounded-xl outline-none shadow-sm"
                                            value={newGroupName}
                                            onChange={e => setNewGroupName(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handleAddGroup()}
                                        />
                                        <button onClick={handleAddGroup} className="px-6 py-2 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-colors">Add</button>
                                        <button onClick={() => setIsAddingGroup(false)} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200"><X className="w-5 h-5" /></button>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Quick Add Room</p>
                                        <div className="flex flex-wrap gap-2">
                                            {['Living Room', 'Kitchen', 'Master Bedroom', 'Bathroom', 'Exterior', 'Dining'].map(room => (
                                                <button
                                                    key={room}
                                                    onClick={() => {
                                                        setPhotoGroups([...photoGroups, { id: Date.now().toString(), name: room, images: [] }]);
                                                    }}
                                                    className="px-4 py-2 rounded-full bg-white border border-gray-200 text-gray-600 text-sm font-bold hover:border-primary-500 hover:text-primary-600 transition-all shadow-sm"
                                                >
                                                    + {room}
                                                </button>
                                            ))}
                                            <button onClick={() => setIsAddingGroup(true)} className="px-4 py-2 rounded-full border border-dashed border-gray-300 text-gray-400 text-sm font-bold hover:border-gray-400 hover:text-gray-600">
                                                Custom...
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Video Upload Section */}
                            <div className="mt-8 border-t border-gray-100 pt-8">
                                <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                                    <Video className="w-5 h-5 text-primary-600" /> Property Video Tour
                                </h3>
                                <p className="text-sm text-gray-500 mb-4">Upload a walkthrough video (max 2 mins)</p>

                                <div className="border-2 border-dashed border-gray-300 rounded-2xl p-6 text-center hover:border-primary-500 hover:bg-primary-50 transition-colors cursor-pointer relative group">
                                    <input
                                        type="file"
                                        accept="video/*"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        onChange={(e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                setVideoFile(e.target.files[0]);
                                            }
                                        }}
                                    />
                                    {videoFile || formData.videoUrl ? (
                                        <div className="flex items-center justify-center gap-3 text-green-600 font-bold">
                                            <CheckCircle className="w-6 h-6" />
                                            {videoFile ? videoFile.name : 'Video Uploaded'}
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setVideoFile(null);
                                                    setFormData({ ...formData, videoUrl: '' });
                                                }}
                                                className="z-20 p-2 text-red-500 hover:bg-red-50 rounded-full"
                                            >
                                                <Trash className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                                                <Video className="w-6 h-6" />
                                            </div>
                                            <p className="font-bold text-gray-900">Click to upload video</p>
                                            <p className="text-xs text-gray-500 mt-1">MP4, MOV supported</p>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 4: // Final
                return (
                    <div className="space-y-6 text-center">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-slow">
                            <Check className="w-10 h-10 text-green-600" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900">Ready to Publish?</h2>
                        <p className="text-gray-500 max-w-sm mx-auto">
                            Great job! Your listing "{formData.title}" is ready.
                            It will be visible to thousands of potential tenants.
                        </p>

                        <div className="bg-white p-6 rounded-2xl border border-gray-200 text-left max-w-sm mx-auto shadow-lg rotate-1 transform transition-transform hover:rotate-0">
                            <h3 className="font-bold text-lg mb-1">{formData.title || "Untitled Property"}</h3>
                            <h3 className="font-bold text-lg mb-1">{formData.title || "Untitled Property"}</h3>
                            <p className="text-primary-600 font-bold mb-4">
                                {CURRENCIES[listingCurrency].symbol}{Number(displayPrice).toLocaleString()}
                                <span className="text-sm font-normal text-gray-400 ml-1">/mo</span>
                            </p>
                            <div className="flex gap-4 text-sm text-gray-500">
                                <span className="flex items-center gap-1"><Home className="w-4 h-4" /> {formData.type}</span>
                                <span>{formData.bedrooms} Bed</span>
                                <span>{formData.bathrooms} Bath</span>
                            </div>
                        </div>

                        <div className="pt-4">
                            <label className="block text-sm font-bold text-gray-700 mb-2">Final Description</label>
                            <textarea
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none text-sm"
                                rows={3}
                                placeholder="Add any last details..."
                            />
                        </div>
                    </div>
                );
        }
    }

    return (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
                {/* Header */}
                <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
                    <div>
                        <span className="text-xs font-bold text-primary-600 tracking-wider uppercase">Step {step + 1} of 5</span>
                        <div className="h-2 w-32 bg-gray-100 rounded-full mt-1 overflow-hidden">
                            <motion.div
                                className="h-full bg-primary-600"
                                initial={{ width: 0 }}
                                animate={{ width: `${((step + 1) / 5) * 100}%` }}
                            />
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-6 h-6 text-gray-400" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-grow overflow-y-auto p-8 relative">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step}
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -20, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            {renderStepContent()}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
                    <button
                        onClick={step === 0 ? onClose : handleBack}
                        className="px-6 py-3 text-gray-600 font-bold hover:bg-gray-200 rounded-xl transition-colors flex items-center gap-2"
                    >
                        {step === 0 ? 'Cancel' : <><ArrowLeft className="w-4 h-4" /> Back</>}
                    </button>

                    <button
                        onClick={step === 4 ? handleSubmit : handleNext}
                        disabled={uploading}
                        className="px-8 py-3 bg-primary-600 text-white font-bold rounded-xl shadow-lg shadow-primary-500/30 hover:bg-primary-700 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                    >
                        {uploading ? (
                            <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</>
                        ) : step === 4 ? (
                            <>{initialData ? 'Update Listing' : 'Publish Now'} <Check className="w-5 h-5" /></>
                        ) : (
                            <>Next Step <ArrowRight className="w-5 h-5" /></>
                        )}
                    </button>
                </div>
            </motion.div>

            {/* Camera Overlay */}
            {isCameraOpen && (
                <div className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center">
                    <div className="relative w-full max-w-sm aspect-[3/4] bg-black">
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted></video>
                        <canvas ref={canvasRef} className="hidden"></canvas>

                        <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-8 items-center">
                            <button onClick={stopCamera} className="bg-white/20 text-white p-4 rounded-full backdrop-blur-md">
                                <X className="w-6 h-6" />
                            </button>
                            <button onClick={capturePhoto} className="w-20 h-20 bg-white rounded-full border-4 border-gray-200 outline-offset-4 flex items-center justify-center hover:scale-105 transition-transform">
                                <div className="w-16 h-16 bg-white rounded-full border-2 border-black"></div>
                            </button>
                            <div className="w-14"></div> {/* Spacer for balance */}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
