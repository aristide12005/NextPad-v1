import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabaseClient';
import { AuthPage } from './components/auth/AuthPage';
import { Property, ViewState, FilterState, VisitRequest, RequestStatus, User } from './types';
import { PropertyCard } from './components/PropertyCard';
import { PropertyDetail } from './components/PropertyDetail';
import { AddListingModal } from './components/AddListingModal';
import { Dashboard } from './components/Dashboard';
import { PaymentModal } from './components/PaymentModal';
import { Layout } from './components/Layout';
import { HappyClientsPage } from './components/HappyClientsPage';
import { AdminDashboard } from './components/AdminDashboard';
import GlassCard from './components/ui/GlassCard';
import { ChatWidget } from './components/chat/ChatWidget';
import { Search, Plus, Home, Filter, Sparkles, X, RotateCcw, Globe, Briefcase, ChevronUp, ChevronDown, UserCircle2, ArrowRightLeft, Clock, LayoutDashboard, Crown, Heart } from 'lucide-react';
import { CURRENCIES, CurrencyCode, detectUserCurrency } from './services/currencyService';

// Mock Defaults for initial state only
const DEFAULT_TENANT_IMAGE = 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix';


// Mock Users
const CURRENT_LANDLORD: User = {
  id: 'owner1',
  name: 'Tunde Bakare',
  role: 'LANDLORD',
  image: 'https://picsum.photos/seed/tunde/200',
  hasPaidAccess: true
};

const CURRENT_TENANT: User = {
  id: 'tenant1',
  name: 'Chioma Ajayi',
  role: 'TENANT',
  image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Chioma%20Ajayi&gender=female', // Female avatar
  email: 'chioma.ajayi@example.com',
  phone: '+250 788 123 456',
  location: 'Dakar, Senegal',
  gender: 'female',
  hasPaidAccess: false // Default to false to trigger payment flow
};

const ALL_AMENITIES = ['24/7 Power', 'Swimming Pool', 'Gym', 'Security', 'Garden', 'Fibre Internet', 'Solar Heating', 'DSQ', 'Parking', 'Pet Friendly'];

const App: React.FC = () => {
  // Start with null user to trigger Auth flow
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewState>(ViewState.AUTH);

  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>(detectUserCurrency());

  const [chatTarget, setChatTarget] = useState<{ id: string, name: string } | null>(null);

  const [requests, setRequests] = useState<VisitRequest[]>([]);
  const [isScrolled, setIsScrolled] = useState(false);

  // FETCH DATA
  useEffect(() => {
    fetchProperties();

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []); // Run once on mount

  useEffect(() => {
    if (currentUser) {
      fetchRequests();
    }
  }, [currentUser]);

  const fetchProperties = async () => {
    setLoadingProperties(true);
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading properties:', error);
    } else {
      const populatedProps = await Promise.all(data.map(async (p: any) => {
        const { data: owner } = await supabase.from('profiles').select('name, image').eq('id', p.owner_id).single();
        return {
          ...p,
          ownerName: owner?.name || 'Unknown',
          ownerImage: owner?.image || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Unknown',
          amenities: p.amenities || [],
          images: p.images || [],
          accessibilityFeatures: p.accessibilityFeatures || [],
          programsAccepted: p.programsAccepted || []
        } as Property;
      }));
      setProperties(populatedProps);
    }
    setLoadingProperties(false);
  };

  const fetchRequests = async () => {
    if (!currentUser) return;
    const { data, error } = await supabase
      .from('visit_requests')
      .select(`
            *,
            properties (title, images),
            profiles:tenant_id (name) 
        `);

    if (!error && data) {
      const formattedRequests: VisitRequest[] = data.map((r: any) => ({
        id: r.id,
        propertyId: r.property_id,
        propertyTitle: r.properties?.title || 'Unknown Property',
        propertyImage: r.properties?.images?.[0] || '',
        tenantId: r.tenant_id,
        tenantName: r.profiles?.name || 'Unknown Tenant',
        landlordId: r.landlord_id,
        status: r.status,
        date: new Date(r.created_at).toLocaleDateString()
      }));
      setRequests(formattedRequests);
    }
  };

  // AUTH LISTENER
  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchProfile(session.user.id, session.user.email!);
      } else {
        setView(ViewState.AUTH);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchProfile(session.user.id, session.user.email!);
      } else {
        setCurrentUser(null);
        setView(ViewState.AUTH);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string, email: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (data) {
      setCurrentUser({
        id: data.id,
        name: data.name || email.split('@')[0],
        role: data.role || 'TENANT', // Default fallback
        image: data.image || DEFAULT_TENANT_IMAGE,
        email: email,
        hasPaidAccess: false // Logic for paid access can be added later
      });
      // Role-Based Redirect
      if (data.role === 'LANDLORD') {
        setView(ViewState.DASHBOARD);
      } else if (data.role === 'ADMIN') {
        setView(ViewState.ADMIN_DASHBOARD);
      } else {
        setView(ViewState.HOME);
      }
    } else {
      // Fallback if profile missing (shouldn't happen with new flow)
      const role = 'TENANT';
      setCurrentUser({
        id: userId,
        name: email.split('@')[0],
        role: role,
        image: DEFAULT_TENANT_IMAGE,
        email: email,
        hasPaidAccess: false
      });
      setView(ViewState.HOME);
    }
  };

  // Derived state (safe check for null user)
  const tenantRequests = currentUser ? requests.filter(r => r.tenantId === currentUser.id) : [];
  const activeRequests = tenantRequests.filter(r => r.status === 'PENDING' || r.status === 'ACCEPTED');
  const canRequest = activeRequests.length < 3;


  const [filters, setFilters] = useState<FilterState>({
    search: '',
    minPrice: 0,
    maxPrice: 10000,
    type: 'All',
    minBeds: 0,
    minBaths: 0,
    amenities: [],
  });

  const handleLogout = async () => {
    // Sign out
    await supabase.auth.signOut();
    // Auth listener will handle state update to null and view to AUTH
  };

  const handlePropertyClick = (property: Property) => {
    setSelectedProperty(property);
    setView(ViewState.DETAIL);
    window.scrollTo(0, 0);
  };

  const handleBackToHome = () => {
    setSelectedProperty(null);
    setView(ViewState.HOME);
  };

  const handleEditProperty = (property: Property) => {
    setEditingProperty(property);
    setIsModalOpen(true);
  };

  const handleAddListing = async (newProperty: Property) => {
    // AddListingModal handles Supabase interaction. We just update local state here.
    const prop: Property = {
      ...newProperty,
      ownerId: currentUser.id,
      ownerName: currentUser.name,
      ownerImage: currentUser.image
    };

    if (editingProperty) {
      // Update existing
      setProperties(properties.map(p => p.id === prop.id ? prop : p));
      if (selectedProperty && selectedProperty.id === prop.id) {
        setSelectedProperty(prop);
      }
      setEditingProperty(null);
    } else {
      // Add new
      setProperties([prop, ...properties]);
    }
    setIsModalOpen(false);

    if (!editingProperty) {
      setView(ViewState.HOME);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this property?")) {
      // Optimistic update
      setProperties(properties.filter(p => p.id !== id));

      const { error } = await supabase.from('properties').delete().eq('id', id);
      if (error) {
        console.error("Error deleting property:", error);
        alert(`Failed to delete property: ${error.message} (Code: ${error.code})`);
        // Revert optimistic update
        fetchProperties();
      }
    }
  }

  // -- REQUEST LOGIC --
  const handleRequestVisit = (property: Property) => {
    if (currentUser.role !== 'TENANT') return;

    // CHECK PAYMENT STATUS FIRST
    if (!currentUser.hasPaidAccess) {
      setIsPaymentModalOpen(true);
      return;
    }

    if (!canRequest) {
      alert("You have reached the maximum of 3 active requests. Please complete or cancel an existing request.");
      return;
    }

    const newRequest: VisitRequest = {
      id: Date.now().toString(),
      propertyId: property.id,
      propertyTitle: property.title,
      propertyImage: property.images[0],
      tenantId: currentUser.id,
      tenantName: currentUser.name,
      landlordId: property.ownerId,
      status: 'PENDING',
      date: new Date().toLocaleDateString()
    };
    setRequests([...requests, newRequest]);
    setView(ViewState.DASHBOARD); // Redirect to dashboard after request
  };

  const handlePaymentSuccess = () => {
    setCurrentUser(prev => ({ ...prev, hasPaidAccess: true }));
    setIsPaymentModalOpen(false);
    // Optional: Auto trigger the request again or just let them know they can now request
  };

  // -- STATUS UPDATES --
  const updateRequestStatus = async (id: string, newStatus: RequestStatus) => {
    // Optimistic Update
    setRequests(requests.map(r => r.id === id ? { ...r, status: newStatus } : r));

    const { error } = await supabase
      .from('visit_requests')
      .update({ status: newStatus })
      .eq('id', id);

    if (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status");
      fetchRequests(); // Revert
    }
  };

  const removeRequest = async (id: string) => {
    // Optimistic Update
    setRequests(requests.filter(r => r.id !== id));

    const { error } = await supabase
      .from('visit_requests')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting request:", error);
      alert("Failed to delete request");
      fetchRequests();
    }
  };


  // Filter Logic
  const filteredProperties = properties.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      p.city.toLowerCase().includes(filters.search.toLowerCase());
    const matchesPrice = p.price >= filters.minPrice && p.price <= filters.maxPrice;
    const matchesType = filters.type === 'All' || p.type === filters.type;
    const matchesBeds = p.bedrooms >= filters.minBeds;
    const matchesBaths = p.bathrooms >= filters.minBaths;
    const matchesAmenities = filters.amenities.every(filterAmenity =>
      p.amenities.some(propAmenity => propAmenity.includes(filterAmenity))
    );

    return matchesSearch && matchesPrice && matchesType && matchesBeds && matchesBaths && matchesAmenities;
  });

  if (view === ViewState.AUTH || !currentUser) {
    return <AuthPage onAuthSuccess={() => { }} />;
  }

  if (view === ViewState.ADMIN_DASHBOARD) {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  return (
    <Layout>
      {/* Navbar - Hide on Landlord Dashboard for custom layout */}

      <div className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur-xl shadow-sm py-3' : 'py-3 bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Top Row: Logo - Search (Small) - User */}
          <div className="flex justify-between items-center relative">
            {/* Logo */}
            <div className="flex items-center cursor-pointer gap-2" onClick={handleBackToHome}>
              <div className="bg-gradient-to-br from-primary-600 to-primary-800 p-2 rounded-xl shadow-lg shadow-primary-500/30">
                <Home className="text-white w-5 h-5" />
              </div>
              <span className={`font-serif font-bold text-2xl hidden md:block tracking-tight transition-colors ${isScrolled ? 'text-primary-600' : 'text-gray-900'}`}>
                NextPad <span className={isScrolled ? 'text-gray-800' : 'text-primary-600'}>Africa</span>
              </span>
            </div>

            {/* Center: Small Search Bar (Visible when Scrolled AND on Home) */}
            {view === ViewState.HOME && (
              <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md transition-all duration-300 origin-center ${isScrolled ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}`}>
                <div className="bg-gray-100/80 border border-gray-200 rounded-full py-2.5 px-4 flex items-center justify-between shadow-sm hover:shadow-md transition-all cursor-pointer group">
                  <div className="flex items-center gap-3 w-full" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                    <Search className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-900 truncate flex-1 text-left">
                      {filters.search || (currentUser.role === 'TENANT' ? "Start your search" : "Search properties")}
                    </span>
                  </div>
                  <div className="h-6 w-px bg-gray-300 mx-2"></div>
                  <button
                    onClick={() => setFilters({ search: '', minPrice: 0, maxPrice: 10000, type: 'All', minBeds: 0, minBaths: 0, amenities: [] })}
                    className="p-1.5 hover:bg-white rounded-full transition-colors text-gray-600"
                  >
                    <Filter className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Right: User Profile & Actions */}
            <div className={`flex items-center space-x-4 transition-all ${isScrolled ? 'scale-90 origin-right' : ''}`}>
              {/* Currency */}
              <div className="relative group hidden sm:block">
                <button className={`flex items-center gap-2 px-3 py-2 text-sm font-medium hover:bg-gray-100/50 rounded-lg transition-colors ${isScrolled ? 'text-gray-600' : 'text-gray-700'}`}>
                  <Globe className="w-4 h-4" />
                  <span>{CURRENCIES[currency].flag} {currency}</span>
                </button>
                <GlassCard className="absolute right-0 mt-2 w-48 overflow-hidden hidden group-hover:block animate-fade-in z-50 p-1" intensity="high">
                  {Object.keys(CURRENCIES).map((c) => {
                    const code = c as CurrencyCode;
                    return (
                      <button
                        key={code}
                        onClick={() => setCurrency(code)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-gray-50/80 flex items-center gap-2 ${currency === code ? 'bg-primary-50 text-primary-700 font-medium' : 'text-gray-700'}`}
                      >
                        <span className="text-lg">{CURRENCIES[code].flag}</span>
                        <span>{code}</span>
                        <span className="ml-auto text-gray-400 text-xs">{CURRENCIES[code].symbol}</span>
                      </button>
                    )
                  })}
                </GlassCard>
              </div>

              {/* Profile */}
              {/* Profile - Goes to My Account (Dashboard) */}
              <button
                onClick={() => setView(ViewState.DASHBOARD)}
                className={`flex items-center gap-3 pl-4 border-l ${isScrolled ? 'border-gray-200' : 'border-gray-200/50'}`}
              >
                <div className={`p-0.5 rounded-full border shadow-sm flex items-center gap-2 pl-3 pr-1 py-1 hover:shadow-md transition-all ${view === ViewState.DASHBOARD ? 'bg-primary-50 border-primary-200' : 'bg-white border-gray-200'}`}>
                  <div className={`w-4 h-4 ${view === ViewState.DASHBOARD ? 'text-primary-600' : 'text-gray-500'}`}>
                    <UserCircle2 className="w-full h-full" />
                  </div>
                  <img src={currentUser.image} alt="user" className="w-7 h-7 rounded-full object-cover" />
                </div>
              </button>
            </div>
          </div>

          {/* Bottom Row: Big Search Bar (Visible when NOT Scrolled) */}
          <div className={`transition-all duration-500 ease-in-out origin-top ${!isScrolled ? 'max-h-32 opacity-100 translate-y-0 mb-4' : 'max-h-0 opacity-0 -translate-y-4 overflow-hidden pointer-events-none'}`}>
            <div className="max-w-4xl mx-auto">
              {/* Search Tabs (Optional, like Airbnb 'Stays', 'Experiences') */}
              <div className="flex justify-center gap-8 mb-4">

                {currentUser.role === 'LANDLORD' && (
                  <button className={`text-base font-semibold pb-2 border-b-2 transition-all ${view === ViewState.DASHBOARD ? 'text-gray-900 border-gray-900' : 'text-gray-500 border-transparent hover:text-gray-700'}`} onClick={() => setView(ViewState.DASHBOARD)}>
                    Dashboard
                  </button>
                )}
                <button className={`text-base font-semibold pb-2 border-b-2 transition-all ${view === ViewState.HOME ? 'text-gray-900 border-gray-900' : 'text-gray-500 border-transparent hover:text-gray-700'}`} onClick={() => setView(ViewState.HOME)}>
                  {currentUser.role === 'TENANT' ? 'Discover homes' : 'Other properties'}
                </button>
                <button className={`text-base font-semibold pb-2 border-b-2 transition-all ${view === ViewState.HAPPY_CLIENTS ? 'text-gray-900 border-gray-900' : 'text-gray-500 border-transparent hover:text-gray-700'}`} onClick={() => setView(ViewState.HAPPY_CLIENTS)}>
                  Happy Clients
                </button>
              </div>

              {/* The Big Bar */}
              {view === ViewState.HOME && (
                <div className="bg-white rounded-full shadow-[0_6px_20px_rgba(0,0,0,0.1)] p-2 flex items-center border border-gray-200 divide-x divide-gray-200 relative group hover:shadow-[0_6px_25px_rgba(0,0,0,0.15)] transition-shadow">

                  {/* Search Input */}
                  <div className="flex-[1.5] px-8 rounded-full hover:bg-gray-100 transition-colors cursor-pointer group-focus-within:bg-gray-100 relative">
                    <div className="py-3">
                      <label className="text-[10px] font-extrabold text-gray-800 block uppercase tracking-wider mb-0.5">Where</label>
                      <input
                        type="text"
                        placeholder="Search your next home"
                        className="w-full bg-transparent border-none outline-none text-sm text-gray-900 placeholder:text-gray-500 font-medium truncate"
                        value={filters.search}
                        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Filter / Dates (Mock for visual balance) */}
                  <div className="flex-1 px-8 hover:bg-gray-100 transition-colors cursor-pointer relative" onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}>
                    <div className="py-3">
                      <label className="text-[10px] font-extrabold text-gray-800 block uppercase tracking-wider mb-0.5">Filters</label>
                      <div className="text-sm font-medium text-gray-500 truncate">Any type • Any price</div>
                    </div>
                  </div>

                  {/* Search Button Area */}
                  <div className="pl-4 pr-2 flex items-center">
                    <button className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-full p-4 shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2 group-hover:from-primary-500 group-hover:to-primary-600">
                      <Search className="w-5 h-5 stroke-[3px]" />
                      <span className="font-bold pr-1">Search</span>
                    </button>
                  </div>

                </div>
              )}
            </div>
          </div>

        </div>
      </div>



      {/* Main Content */}
      <main className="flex-grow flex flex-col max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-24 md:pb-8 pt-4">

        {view === ViewState.HOME && (
          <div className="h-full">
            {/* Listings Content */}
            <div className="flex-1">


              <div className="mb-8 animate-fade-in">
                <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">
                  {currentUser.role === 'LANDLORD' ? 'Market Overview' : 'Find Your Sanctuary'}
                </h2>
                <p className="text-gray-500">Discover premium properties curated for your lifestyle.</p>
              </div>

              {filteredProperties.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredProperties.map((property, idx) => (
                    <div key={property.id} className="animate-slide-up" style={{ animationDelay: `${idx * 100}ms` }}>
                      <PropertyCard property={property} onClick={handlePropertyClick} currency={currency} />
                    </div>
                  ))}
                </div>
              ) : (
                <GlassCard className="text-center py-20 border-dashed border-2 border-gray-300">
                  <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Home className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-medium text-gray-900">No properties found</h3>
                  <p className="text-gray-500 mt-2">Try adjusting your filters to find what you're looking for.</p>
                </GlassCard>
              )}
            </div>
          </div>
        )}

        {view === ViewState.DETAIL && selectedProperty && (
          <div className="flex-1 animate-fade-in">
            <PropertyDetail
              property={selectedProperty}
              onBack={handleBackToHome}
              currency={currency}
              onRequestVisit={handleRequestVisit}
              requestStatus={requests.find(r => r.propertyId === selectedProperty.id && r.tenantId === currentUser.id)?.status}
              canRequest={canRequest}
              activeRequestCount={activeRequests.length}
              user={currentUser}
              onEdit={handleEditProperty}
              onContactLandlord={(id, name) => setChatTarget({ id, name })}
            />
          </div>
        )}

        {view === ViewState.HAPPY_CLIENTS && (
          <div className="absolute inset-0 z-50 overflow-y-auto bg-white animate-fade-in">
            <HappyClientsPage onBack={handleBackToHome} />
          </div>
        )}

        {view === ViewState.DASHBOARD && (
          <div className="flex-1 animate-fade-in">
            <GlassCard className="h-full p-4 sm:p-6" intensity="low">
              <Dashboard
                user={currentUser}
                properties={properties}
                requests={requests}
                currency={currency}
                onStatusUpdate={updateRequestStatus}
                onCancelRequest={removeRequest}
                onDeleteProperty={handleDeleteProperty}
                onAddProperty={() => setIsModalOpen(true)}
                onViewProperty={handlePropertyClick}
                onViewHappyClients={() => setView(ViewState.HAPPY_CLIENTS)}
                onGoHome={() => setView(ViewState.HOME)}
                onLogout={handleLogout}
              />
            </GlassCard>
          </div>
        )}
      </main>

      {/* Modals */}
      {
        isModalOpen && (
          <AddListingModal
            onClose={() => {
              setIsModalOpen(false);
              setEditingProperty(null);
            }}
            onSubmit={handleAddListing}
            initialData={editingProperty}
          />
        )
      }
      {isPaymentModalOpen && <PaymentModal onClose={() => setIsPaymentModalOpen(false)} onSuccess={handlePaymentSuccess} />}

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 z-50 pb-safe">
        <div className="grid grid-cols-4 gap-1 p-2">
          <button
            onClick={() => setView(ViewState.HOME)}
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors ${view === ViewState.HOME && !selectedProperty ? 'text-primary-600 bg-primary-50' : 'text-gray-500'}`}
          >
            <Home className={`w-6 h-6 ${view === ViewState.HOME && !selectedProperty ? 'fill-current' : ''}`} />
            <span className="text-[10px] font-medium mt-1">
              {currentUser.role === 'TENANT' ? 'Discover' : 'Properties'}
            </span>
          </button>

          <button
            onClick={() => setView(ViewState.DASHBOARD)}
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors ${view === ViewState.DASHBOARD ? 'text-primary-600 bg-primary-50' : 'text-gray-500'}`}
          >
            <div className="relative">
              <LayoutDashboard className={`w-6 h-6 ${view === ViewState.DASHBOARD ? 'fill-current' : ''}`} />
              {currentUser.role === 'TENANT' && activeRequests.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] w-3.5 h-3.5 flex items-center justify-center rounded-full border border-white">
                  {activeRequests.length}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium mt-1">Dash</span>
          </button>

          <button
            onClick={() => { }} // TODO: Add Saved/Favorites view
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors text-gray-500`}
          >
            <Heart className="w-6 h-6" />
            <span className="text-[10px] font-medium mt-1">Saved</span>
          </button>

          <button
            onClick={handleLogout} /* For demo, toggles user. Real app: Profile */
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors text-gray-500`}
          >
            <div className="w-6 h-6 rounded-full overflow-hidden border border-gray-300">
              <img src={currentUser.image} alt="me" className="w-full h-full object-cover" />
            </div>
            <span className="text-[10px] font-medium mt-1">Profile</span>
          </button>
        </div>
      </div>

      {/* Chat Widget */}
      {
        currentUser && (
          <ChatWidget
            currentUser={currentUser}
            landlordId={chatTarget?.id}
            landlordName={chatTarget?.name}
            onClose={() => setChatTarget(null)}
          />
        )
      }

    </Layout >
  );
};

export default App;
