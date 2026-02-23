import React, { useState, useEffect } from 'react';
import Map from '../components/Map';
import api from '../lib/api';
import Toast from '../components/Toast';
import type { ToastType } from '../components/Toast';
import { getCurrentLocation } from '../utils/gps';
import { formatPrice, getCurrencySymbol } from '../utils/currency';
import { Store, Plus, Trash2, Edit2, Package, Phone, Landmark, MapPin, Loader2, GitBranch, X, UtensilsCrossed, ShoppingCart, Pill, Shirt, Smartphone, Home, Car, Sparkles, GraduationCap, Wrench, Dumbbell, BookOpen, Palette, Flower2, ChevronDown, Check, Truck } from 'lucide-react';
import LoadingScreen from '../components/LoadingScreen';

interface ToastState {
  show: boolean;
  message: string;
  type: ToastType;
}

const CATEGORIES = [
  { id: 'food', label: 'Food & Dining', icon: UtensilsCrossed },
  { id: 'grocery', label: 'Grocery & Supermarket', icon: ShoppingCart },
  { id: 'pharmacy', label: 'Pharmacy & Health', icon: Pill },
  { id: 'fashion', label: 'Fashion & Apparel', icon: Shirt },
  { id: 'electronics', label: 'Electronics', icon: Smartphone },
  { id: 'home', label: 'Home & Furniture', icon: Home },
  { id: 'automotive', label: 'Automotive', icon: Car },
  { id: 'beauty', label: 'Beauty & Wellness', icon: Sparkles },
  { id: 'education', label: 'Education & Training', icon: GraduationCap },
  { id: 'repair', label: 'Repair & Maintenance', icon: Wrench },
  { id: 'fitness', label: 'Fitness & Sports', icon: Dumbbell },
  { id: 'books', label: 'Books & Stationery', icon: BookOpen },
  { id: 'art', label: 'Art & Crafts', icon: Palette },
  { id: 'flowers', label: 'Flowers & Gifts', icon: Flower2 },
  { id: 'other', label: 'Other Services', icon: Package }
];

const Dashboard: React.FC = () => {
  const [store, setStore] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [isEditingStore, setIsEditingStore] = useState(false);
  const [storeForm, setStoreForm] = useState({
    name: '',
    address: '',
    contact_number: '',
    latitude: 51.505,
    longitude: -0.09,
    category: '',
    business_type: '',
    sale_type: '',
    description: ''
  });
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [productForm, setProductForm] = useState({ name: '', price: '', availability: 1 });
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });
  const [branches, setBranches] = useState<any[]>([]);
  const [isAddingBranch, setIsAddingBranch] = useState(false);
  const [editingBranch, setEditingBranch] = useState<any>(null);
  const [branchForm, setBranchForm] = useState({
    name: '',
    address: '',
    contact_number: '',
    latitude: 51.505,
    longitude: -0.09,
    category: '',
    business_type: '',
    sale_type: '',
    description: ''
  });

  const showToast = (message: string, type: ToastType = 'success') => {
    setToast({ show: true, message, type });
  };

  useEffect(() => {
    fetchStoreData();
  }, []);

  const fetchStoreData = async () => {
    try {
      const storeRes = await api.get('/stores/my');
      setStore(storeRes.data);
      setStoreForm({
        name: storeRes.data.name,
        address: storeRes.data.address,
        contact_number: storeRes.data.contact_number,
        latitude: storeRes.data.latitude,
        longitude: storeRes.data.longitude,
        category: storeRes.data.category || '',
        business_type: storeRes.data.business_type || '',
        sale_type: storeRes.data.sale_type || '',
        description: storeRes.data.description || ''
      });
      setProducts(storeRes.data.products || []);
      setBranches(storeRes.data.branches || []);
    } catch (err: any) {
      if (err.response?.status === 404) {
        setStore(null);
      } else {
        console.error(err);
        showToast('Failed to load store data', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUseGPS = async () => {
    setGpsLoading(true);
    const result = await getCurrentLocation();

    if (result.success && result.coordinates) {
      setStoreForm({
        ...storeForm,
        latitude: result.coordinates.latitude,
        longitude: result.coordinates.longitude
      });
      showToast('Location detected successfully!', 'success');
    } else {
      showToast(result.error || 'Failed to get location', 'error');
    }

    setGpsLoading(false);
  };

  const handleStoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/stores', storeForm);
      setIsEditingStore(false);
      showToast('Store profile saved successfully!', 'success');
      fetchStoreData();
    } catch (err: any) {
      console.error('Store save error:', err.response?.data || err.message);
      showToast(err.response?.data?.error || 'Failed to save store', 'error');
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!store) return;
      await api.post('/products', {
        ...productForm,
        store_id: store.id,
        price: parseFloat(productForm.price)
      });
      setIsAddingProduct(false);
      setProductForm({ name: '', price: '', availability: 1 });
      showToast('Product added successfully!', 'success');
      fetchStoreData();
    } catch (err) {
      showToast('Failed to add product', 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      showToast('Product deleted successfully!', 'success');
      fetchStoreData();
    } catch (err) {
      showToast('Failed to delete product', 'error');
    }
  };

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!store) return;
      await api.post('/stores/branches', {
        ...branchForm,
        parent_store_id: store.id
      });
      setIsAddingBranch(false);
      setBranchForm({
        name: '',
        address: '',
        contact_number: '',
        latitude: 51.505,
        longitude: -0.09,
        category: '',
        business_type: '',
        sale_type: '',
        description: ''
      });
      showToast('Branch added successfully!', 'success');
      fetchStoreData();
    } catch (err) {
      showToast('Failed to add branch', 'error');
    }
  };

  const handleDeleteBranch = async (id: string) => {
    if (!confirm('Are you sure you want to delete this branch?')) return;
    try {
      await api.delete(`/stores/branches/${id}`);
      showToast('Branch deleted successfully!', 'success');
      fetchStoreData();
    } catch (err) {
      showToast('Failed to delete branch', 'error');
    }
  };

  const handleEditBranch = (branch: any) => {
    setEditingBranch(branch);
    setBranchForm({
      name: branch.name || '',
      address: branch.address || '',
      contact_number: branch.contact_number || '',
      latitude: branch.latitude || 51.505,
      longitude: branch.longitude || -0.09,
      category: branch.category || '',
      business_type: branch.business_type || '',
      sale_type: branch.sale_type || '',
      description: branch.description || ''
    });
  };

  const handleUpdateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBranch) return;
    try {
      await api.put(`/stores/branches/${editingBranch.id}`, branchForm);
      setEditingBranch(null);
      setBranchForm({
        name: '',
        address: '',
        contact_number: '',
        latitude: 51.505,
        longitude: -0.09,
        category: '',
        business_type: '',
        sale_type: '',
        description: ''
      });
      showToast('Branch updated successfully!', 'success');
      fetchStoreData();
    } catch (err) {
      showToast('Failed to update branch', 'error');
    }
  };

  const handleBranchGPS = async () => {
    setGpsLoading(true);
    const result = await getCurrentLocation();
    if (result.success && result.coordinates) {
      setBranchForm({
        ...branchForm,
        latitude: result.coordinates.latitude,
        longitude: result.coordinates.longitude
      });
      showToast('Location detected!', 'success');
    } else {
      showToast(result.error || 'Failed to get location', 'error');
    }
    setGpsLoading(false);
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <>
      {toast.show && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ ...toast, show: false })}
        />
      )}

      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-b pb-6 gap-4 sm:gap-0">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-gray-900 bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Owner Dashboard
            </h1>
            <p className="text-gray-600 mt-2 text-sm sm:text-base">Manage your store and products</p>
          </div>
          {!store && !isEditingStore && (
            <button
              onClick={() => setIsEditingStore(true)}
              className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-6 py-3 rounded-xl font-bold hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Create Store Profile
            </button>
          )}
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold flex items-center">
                  <Store size={20} className="mr-2 text-emerald-600" />
                  Store Profile
                </h2>
                {store && !isEditingStore && (
                  <button onClick={() => setIsEditingStore(true)} className="text-emerald-600 p-2 hover:bg-emerald-50 rounded-lg transition">
                    <Edit2 size={18} />
                  </button>
                )}
              </div>

              {isEditingStore ? (
                <form onSubmit={handleStoreSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Store Name *</label>
                    <input
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                      placeholder="e.g., Mike's Electronics"
                      required
                      value={storeForm.name}
                      onChange={e => setStoreForm({ ...storeForm, name: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Business Category *</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none flex items-center justify-between text-left"
                      >
                        {storeForm.category ? (
                          <span className="flex items-center gap-2">
                            {(() => {
                              const cat = CATEGORIES.find(c => c.id === storeForm.category);
                              const Icon = cat?.icon || Package;
                              return (
                                <>
                                  <Icon size={18} className="text-emerald-600" />
                                  <span className="font-medium text-gray-900">{cat?.label}</span>
                                </>
                              );
                            })()}
                          </span>
                        ) : (
                          <span className="text-gray-500">Select a category</span>
                        )}
                        <ChevronDown size={18} className={`text-gray-400 transition-transform ${isCategoryOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {isCategoryOpen && (
                        <div className="absolute z-50 top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-emerald-200 scrollbar-track-transparent">
                          <div className="p-2 space-y-1">
                            {CATEGORIES.map((cat) => (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => {
                                  setStoreForm({ ...storeForm, category: cat.id });
                                  setIsCategoryOpen(false);
                                }}
                                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${storeForm.category === cat.id ? 'bg-emerald-50 text-emerald-700' : 'hover:bg-gray-50 text-gray-700'}`}
                              >
                                <cat.icon size={18} className={storeForm.category === cat.id ? 'text-emerald-600' : 'text-gray-400'} />
                                <span className={`flex-1 text-left ${storeForm.category === cat.id ? 'font-semibold' : ''}`}>{cat.label}</span>
                                {storeForm.category === cat.id && <Check size={16} className="text-emerald-600" />}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">Business Type *</label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${storeForm.business_type === 'product' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-200'}`}>
                        <input
                          type="radio"
                          name="business_type"
                          value="product"
                          checked={storeForm.business_type === 'product'}
                          onChange={() => setStoreForm({ ...storeForm, business_type: 'product' })}
                          className="w-4 h-4 text-emerald-600"
                          required
                        />
                        <div className="ml-3">
                          <div className="font-bold text-gray-900 flex items-center gap-2">
                            <Package size={18} className="text-emerald-600" />
                            Product
                          </div>
                          <div className="text-xs text-gray-500">Sell physical goods</div>
                        </div>
                      </label>

                      <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${storeForm.business_type === 'service' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-200'}`}>
                        <input
                          type="radio"
                          name="business_type"
                          value="service"
                          checked={storeForm.business_type === 'service'}
                          onChange={() => setStoreForm({ ...storeForm, business_type: 'service' })}
                          className="w-4 h-4 text-emerald-600"
                          required
                        />
                        <div className="ml-3">
                          <div className="font-bold text-gray-900 flex items-center gap-2">
                            <Wrench size={18} className="text-emerald-600" />
                            Service
                          </div>
                          <div className="text-xs text-gray-500">Provide services</div>
                        </div>
                      </label>
                    </div>
                  </div>

                  {storeForm.business_type === 'product' && (
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3">Sale Type *</label>
                      <div className="grid grid-cols-2 gap-3">
                        <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${storeForm.sale_type === 'retail' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-200'}`}>
                          <input
                            type="radio"
                            name="sale_type"
                            value="retail"
                            checked={storeForm.sale_type === 'retail'}
                            onChange={() => setStoreForm({ ...storeForm, sale_type: 'retail' })}
                            className="w-4 h-4 text-emerald-600"
                            required
                          />
                          <div className="ml-3">
                            <div className="font-bold text-gray-900 flex items-center gap-2">
                              <Store size={18} className="text-emerald-600" />
                              Retail
                            </div>
                            <div className="text-xs text-gray-500">Sell to consumers</div>
                          </div>
                        </label>

                        <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${storeForm.sale_type === 'wholesale' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-200'}`}>
                          <input
                            type="radio"
                            name="sale_type"
                            value="wholesale"
                            checked={storeForm.sale_type === 'wholesale'}
                            onChange={() => setStoreForm({ ...storeForm, sale_type: 'wholesale' })}
                            className="w-4 h-4 text-emerald-600"
                            required
                          />
                          <div className="ml-3">
                            <div className="font-bold text-gray-900 flex items-center gap-2">
                              <Truck size={18} className="text-emerald-600" />
                              Wholesale
                            </div>
                            <div className="text-xs text-gray-500">Sell in bulk</div>
                          </div>
                        </label>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Business Description *</label>
                    <textarea
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none resize-none"
                      placeholder="Describe your business, what you offer, your specialties..."
                      required
                      rows={4}
                      maxLength={500}
                      value={storeForm.description}
                      onChange={e => setStoreForm({ ...storeForm, description: e.target.value })}
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Help customers understand what makes your business unique</span>
                      <span className="font-semibold">{storeForm.description?.length || 0}/500</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Contact Number *</label>
                    <input
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                      placeholder="+1 (555) 123-4567"
                      required
                      value={storeForm.contact_number}
                      onChange={e => setStoreForm({ ...storeForm, contact_number: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Full Address *</label>
                    <textarea
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                      placeholder="123 Main St, City, State 12345"
                      required
                      rows={3}
                      value={storeForm.address}
                      onChange={e => setStoreForm({ ...storeForm, address: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Store Location *</label>
                    <button
                      type="button"
                      onClick={handleUseGPS}
                      disabled={gpsLoading}
                      className="w-full mb-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white p-3 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {gpsLoading ? (
                        <>
                          <Loader2 className="animate-spin" size={18} />
                          Detecting Location...
                        </>
                      ) : (
                        <>
                          <MapPin size={18} />
                          Use My Current Location
                        </>
                      )}
                    </button>

                    <div className="h-48 rounded-xl overflow-hidden border-2 border-gray-200">
                      <Map
                        center={[storeForm.latitude, storeForm.longitude]}
                        onLocationSelect={(lat, lng) => {
                          console.log('[Dashboard] Map location selected:', lat, lng);
                          setStoreForm({ ...storeForm, latitude: lat, longitude: lng });
                        }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Double-click on the map to set your store location</p>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button type="submit" className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3 rounded-xl font-bold hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 shadow-lg">
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingStore(false);
                        if (store) {
                          setStoreForm({
                            name: store.name,
                            address: store.address,
                            contact_number: store.contact_number,
                            latitude: store.latitude,
                            longitude: store.longitude,
                            category: store.category || '',
                            business_type: store.business_type || '',
                            sale_type: store.sale_type || '',
                            description: store.description || ''
                          });
                        }
                      }}
                      className="px-6 py-3 bg-gray-100 hover:bg-gray-200 rounded-xl font-semibold transition"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : store ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Business Name</p>
                    <p className="font-bold text-xl text-gray-900">{store.name}</p>
                  </div>

                  {(store.category || store.business_type) && (
                    <div className="flex flex-wrap gap-2">
                      {store.category && (() => {
                        const cat = CATEGORIES.find(c => c.id === store.category);
                        const Icon = cat?.icon || Package;
                        return (
                          <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-sm font-semibold gap-1">
                            <Icon size={14} />
                            {cat?.label || store.category}
                          </span>
                        );
                      })()}
                      {store.business_type && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-teal-100 text-teal-700 text-sm font-semibold gap-1">
                          {store.business_type === 'product' ? <Package size={14} /> : <Wrench size={14} />}
                          {store.business_type === 'product' ? 'Product' : 'Service'}
                        </span>
                      )}
                    </div>
                  )}

                  {store.description && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Description</p>
                      <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg leading-relaxed">
                        {store.description}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center space-x-3">
                    <Phone className="text-emerald-500" size={18} />
                    <p className="text-sm text-gray-700">{store.contact_number}</p>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Landmark className="text-emerald-500 mt-1" size={18} />
                    <p className="text-sm text-gray-600">{store.address}</p>
                  </div>

                  <div className="h-32 rounded-xl overflow-hidden border">
                    <Map center={[store.latitude, store.longitude]} markers={[store]} />
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Store className="mx-auto text-gray-300 mb-3" size={48} />
                  <p className="text-gray-400 italic">No store profile yet.</p>
                  <p className="text-gray-500 text-sm mt-2">Create your store profile to start adding products.</p>
                </div>
              )}
            </div>

            {/* Branches Section - HIDDEN FOR NOW
            {store && (
              <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold flex items-center">
                    <GitBranch size={20} className="mr-2 text-purple-600" />
                    Branches
                    <span className="ml-2 text-sm font-normal text-gray-500">
                      ({branches.length} {branches.length === 1 ? 'location' : 'locations'})
                    </span>
                  </h2>
                  <button
                    onClick={() => setIsAddingBranch(true)}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-md hover:shadow-lg text-sm"
                  >
                    <Plus size={16} /> Add Branch
                  </button>
                </div>

                {branches.length === 0 ? (
                  <div className="text-center py-6 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                    <GitBranch className="mx-auto text-gray-300 mb-2" size={32} />
                    <p className="text-gray-500 text-sm">No branches yet</p>
                    <p className="text-gray-400 text-xs mt-1">Add branch locations for your store</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {branches.map((branch: any) => (
                      <div key={branch.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-purple-50 transition-all">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900">{branch.name}</h3>
                          <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                            <MapPin size={12} /> {branch.address}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEditBranch(branch)}
                            className="text-gray-400 hover:text-emerald-500 p-2 hover:bg-emerald-50 rounded-lg transition"
                            title="Edit branch"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteBranch(branch.id)}
                            className="text-gray-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-lg transition"
                            title="Delete branch"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            */}
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-black flex items-center text-gray-900">
                    <Package size={24} className="mr-3 text-emerald-600" />
                    Products
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    {products.length} {products.length === 1 ? 'product' : 'products'}
                  </p>
                </div>
                {store && (
                  <button
                    onClick={() => setIsAddingProduct(true)}
                    className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 shadow-md hover:shadow-lg"
                  >
                    <Plus size={20} /> Add Product
                  </button>
                )}
              </div>

              {!store && (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                  <Package className="mx-auto text-gray-300 mb-3" size={48} />
                  <p className="text-gray-500 font-semibold">Create a store profile first</p>
                  <p className="text-gray-400 text-sm mt-1">You need to set up your store before adding products</p>
                </div>
              )}

              {store && isAddingProduct && (
                <form onSubmit={handleAddProduct} className="mb-8 p-6 bg-gradient-to-br from-emerald-50 to-purple-50 rounded-2xl border-2 border-emerald-100 space-y-4">
                  <h3 className="font-bold text-lg text-gray-900 mb-4">Add New Product</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Product Name</label>
                      <input
                        className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                        placeholder="e.g., Laptop"
                        required
                        value={productForm.name}
                        onChange={e => setProductForm({ ...productForm, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Price ({getCurrencySymbol()}) *</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                        placeholder="99.99"
                        required
                        value={productForm.price}
                        onChange={e => setProductForm({ ...productForm, price: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button type="submit" className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition">
                      Add Product
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingProduct(false);
                        setProductForm({ name: '', price: '', availability: 1 });
                      }}
                      className="bg-white px-6 py-2.5 border border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {store && products.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b-2 border-gray-200">
                        <th className="py-4 px-2 text-gray-600 font-bold text-sm">Product Name</th>
                        <th className="py-4 px-2 text-right text-gray-600 font-bold text-sm">Price</th>
                        <th className="py-4 px-2 text-center text-gray-600 font-bold text-sm">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {products.map(p => (
                        <tr key={p.id} className="hover:bg-gray-50 transition">
                          <td className="py-5 px-2 font-bold text-gray-900">{p.name}</td>
                          <td className="py-5 px-2 text-right font-black text-emerald-600 text-lg">${p.price}</td>
                          <td className="py-5 px-2 text-center">
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="text-gray-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-lg transition"
                              title="Delete product"
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {store && products.length === 0 && !isAddingProduct && (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                  <Package className="mx-auto text-gray-300 mb-3" size={48} />
                  <p className="text-gray-500 font-semibold mb-2">No products yet</p>
                  <p className="text-gray-400 text-sm mb-4">Start adding products to your store</p>
                  <button
                    onClick={() => setIsAddingProduct(true)}
                    className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition inline-flex items-center gap-2"
                  >
                    <Plus size={18} /> Add Your First Product
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Branch Modal - HIDDEN FOR NOW
      {isAddingBranch && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-hidden flex flex-col border border-gray-200">
            <div className="p-5 border-b flex justify-between items-center bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-2xl flex-shrink-0">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <GitBranch size={24} /> Add New Branch
              </h2>
              <button onClick={() => setIsAddingBranch(false)} className="hover:bg-white/20 p-2 rounded-full transition">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddBranch} className="p-6 space-y-4 overflow-y-auto flex-1" style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Branch Name *</label>
                <input
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                  placeholder="e.g., Tambaram Branch"
                  required
                  value={branchForm.name}
                  onChange={e => setBranchForm({ ...branchForm, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Category *</label>
                <select
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                  required
                  value={branchForm.category}
                  onChange={e => setBranchForm({ ...branchForm, category: e.target.value })}
                >
                  <option value="">Select a category</option>
                  <option value="food">🍕 Food & Dining</option>
                  <option value="grocery">🛒 Grocery</option>
                  <option value="pharmacy">💊 Pharmacy</option>
                  <option value="fashion">👕 Fashion</option>
                  <option value="electronics">📱 Electronics</option>
                  <option value="home">🏠 Home & Furniture</option>
                  <option value="automotive">🚗 Automotive</option>
                  <option value="beauty">💇 Beauty</option>
                  <option value="education">🎓 Education</option>
                  <option value="repair">🔧 Repair</option>
                  <option value="fitness">🏋️ Fitness</option>
                  <option value="books">📚 Books</option>
                  <option value="art">🎨 Art & Crafts</option>
                  <option value="flowers">🌸 Flowers & Gifts</option>
                  <option value="other">🏢 Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Business Type *</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className={`flex items-center p-3 border-2 rounded-xl cursor-pointer transition-all ${branchForm.business_type === 'product' ? 'border-purple-500 bg-purple-50' : 'border-gray-200'}`}>
                    <input type="radio" name="branch_business_type" value="product" checked={branchForm.business_type === 'product'} onChange={() => setBranchForm({ ...branchForm, business_type: 'product' })} className="w-4 h-4 text-purple-600" required />
                    <span className="ml-2 font-semibold">📦 Product</span>
                  </label>
                  <label className={`flex items-center p-3 border-2 rounded-xl cursor-pointer transition-all ${branchForm.business_type === 'service' ? 'border-purple-500 bg-purple-50' : 'border-gray-200'}`}>
                    <input type="radio" name="branch_business_type" value="service" checked={branchForm.business_type === 'service'} onChange={() => setBranchForm({ ...branchForm, business_type: 'service' })} className="w-4 h-4 text-purple-600" required />
                    <span className="ml-2 font-semibold">🛠️ Service</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Description *</label>
                <textarea
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none resize-none"
                  placeholder="Describe this branch location..."
                  required
                  rows={3}
                  value={branchForm.description}
                  onChange={e => setBranchForm({ ...branchForm, description: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Contact Number *</label>
                <input
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none"
                  placeholder="+91 1234567890"
                  required
                  value={branchForm.contact_number}
                  onChange={e => setBranchForm({ ...branchForm, contact_number: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Address *</label>
                <textarea
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none"
                  placeholder="Full address of the branch"
                  required
                  rows={2}
                  value={branchForm.address}
                  onChange={e => setBranchForm({ ...branchForm, address: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Branch Location *</label>
                <button
                  type="button"
                  onClick={handleBranchGPS}
                  disabled={gpsLoading}
                  className="w-full mb-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white p-3 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {gpsLoading ? (
                    <><Loader2 className="animate-spin" size={18} /> Detecting...</>
                  ) : (
                    <><MapPin size={18} /> Use Current Location</>
                  )}
                </button>
                <div className="h-40 rounded-xl overflow-hidden border-2 border-gray-200">
                  <Map
                    center={[branchForm.latitude, branchForm.longitude]}
                    onLocationSelect={(lat, lng) => setBranchForm({ ...branchForm, latitude: lat, longitude: lng })}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">Double-click on map to set location</p>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl font-bold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg">
                  Add Branch
                </button>
                <button type="button" onClick={() => setIsAddingBranch(false)} className="px-6 py-3 bg-gray-100 hover:bg-gray-200 rounded-xl font-semibold transition">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      */}

      {/* Edit Branch Modal - HIDDEN FOR NOW
      {editingBranch && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-hidden flex flex-col border border-gray-200">
            <div className="p-5 border-b flex justify-between items-center bg-gradient-to-r from-emerald-600 to-purple-600 text-white rounded-t-2xl flex-shrink-0">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Edit2 size={24} /> Edit Branch
              </h2>
              <button onClick={() => setEditingBranch(null)} className="hover:bg-white/20 p-2 rounded-full transition">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleUpdateBranch} className="p-6 space-y-4 overflow-y-auto flex-1" style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Branch Name *</label>
                <input
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                  required
                  value={branchForm.name}
                  onChange={e => setBranchForm({ ...branchForm, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Category *</label>
                <select
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                  required
                  value={branchForm.category}
                  onChange={e => setBranchForm({ ...branchForm, category: e.target.value })}
                >
                  <option value="">Select a category</option>
                  <option value="food">🍕 Food & Dining</option>
                  <option value="grocery">🛒 Grocery</option>
                  <option value="pharmacy">💊 Pharmacy</option>
                  <option value="fashion">👕 Fashion</option>
                  <option value="electronics">📱 Electronics</option>
                  <option value="home">🏠 Home & Furniture</option>
                  <option value="automotive">🚗 Automotive</option>
                  <option value="beauty">💇 Beauty</option>
                  <option value="education">🎓 Education</option>
                  <option value="repair">🔧 Repair</option>
                  <option value="fitness">🏋️ Fitness</option>
                  <option value="books">📚 Books</option>
                  <option value="art">🎨 Art & Crafts</option>
                  <option value="flowers">🌸 Flowers & Gifts</option>
                  <option value="other">🏢 Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Description *</label>
                <textarea
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none resize-none"
                  required
                  rows={3}
                  value={branchForm.description}
                  onChange={e => setBranchForm({ ...branchForm, description: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Contact Number *</label>
                <input
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                  required
                  value={branchForm.contact_number}
                  onChange={e => setBranchForm({ ...branchForm, contact_number: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Address *</label>
                <textarea
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                  required
                  rows={2}
                  value={branchForm.address}
                  onChange={e => setBranchForm({ ...branchForm, address: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Branch Location *</label>
                <button
                  type="button"
                  onClick={handleBranchGPS}
                  disabled={gpsLoading}
                  className="w-full mb-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white p-3 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {gpsLoading ? (
                    <><Loader2 className="animate-spin" size={18} /> Detecting...</>
                  ) : (
                    <><MapPin size={18} /> Use Current Location</>
                  )}
                </button>
                <div className="h-40 rounded-xl overflow-hidden border-2 border-gray-200">
                  <Map
                    center={[branchForm.latitude, branchForm.longitude]}
                    onLocationSelect={(lat, lng) => setBranchForm({ ...branchForm, latitude: lat, longitude: lng })}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 bg-gradient-to-r from-emerald-600 to-purple-600 text-white py-3 rounded-xl font-bold hover:from-emerald-700 hover:to-purple-700 transition-all shadow-lg">
                  Save Changes
                </button>
                <button type="button" onClick={() => setEditingBranch(null)} className="px-6 py-3 bg-gray-100 hover:bg-gray-200 rounded-xl font-semibold transition">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      */}
    </>
  );
};

export default Dashboard;
