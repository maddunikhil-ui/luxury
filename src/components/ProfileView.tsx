import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Address } from '../types';
import { User, Heart, MapPin, KeyRound, Plus, Trash2, ShieldCheck, Mail, ShoppingCart } from 'lucide-react';

export const ProfileView: React.FC = () => {
  const {
    user,
    wishlist,
    removeFromWishlist,
    addToCart,
    updateProfile
  } = useApp();

  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  
  // Saved addresses editing states
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState<Partial<Address>>({
    name: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    phone: ''
  });

  const [passwordForm, setPasswordForm] = useState({ old: '', new: '', confirm: '' });
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);

  if (!user) return null;

  const handleUpdateInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await updateProfile({ name, avatar });
    alert('Profile details updated successfully.');
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name: aName, street, city, state, zipCode, phone } = newAddress;
    if (!aName || !street || !city || !state || !zipCode || !phone) {
      alert('Please fill in all address parameters.');
      return;
    }

    const addedAddr: Address = {
      id: `addr-${Date.now()}`,
      name: aName,
      street,
      city,
      state,
      zipCode,
      country: newAddress.country || 'United States',
      phone
    };

    const currentAddrs = user.savedAddresses || [];
    await updateProfile({
      savedAddresses: [...currentAddrs, addedAddr]
    });

    setNewAddress({ name: '', street: '', city: '', state: '', zipCode: '', country: 'United States', phone: '' });
    setShowAddressForm(false);
  };

  const handleDeleteAddress = async (addrId: string) => {
    const updated = (user.savedAddresses || []).filter(a => a.id !== addrId);
    await updateProfile({ savedAddresses: updated });
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.old || !passwordForm.new || !passwordForm.confirm) {
      setPasswordStatus('Please fill in all fields.');
      return;
    }
    if (passwordForm.new !== passwordForm.confirm) {
      setPasswordStatus('New passwords do not match.');
      return;
    }
    // Simulate API update
    setPasswordStatus('Password changed successfully (Simulated).');
    setPasswordForm({ old: '', new: '', confirm: '' });
  };

  const moveWishlistToCart = (product: any) => {
    addToCart(product);
    removeFromWishlist(product.id);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 mb-8">
        <User className="h-6 w-6 text-gray-950" />
        <h1 className="text-2xl font-bold tracking-tight text-gray-950">My Account Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Col: Edit profile Details & passwords */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card: details */}
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">Personal Info</h2>
            <form onSubmit={handleUpdateInfo} className="space-y-4 text-xs">
              <div className="flex items-center gap-4">
                <img src={avatar} alt={name} className="h-16 w-16 rounded-full border border-gray-100 object-cover" />
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-gray-950 text-sm">
                    <span>{user.name}</span>
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="text-gray-400 flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    <span>{user.email}</span>
                  </p>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-500 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium outline-none focus:border-gray-950"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-500 uppercase mb-1">Avatar Image URL</label>
                <input
                  type="text"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs outline-none focus:border-gray-950"
                />
              </div>

              <button 
                type="submit"
                className="w-full rounded-lg bg-gray-900 py-2.5 font-bold text-white hover:bg-gray-800 transition-all cursor-pointer"
              >
                Save Details
              </button>
            </form>
          </div>

          {/* Card: Passwords change */}
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
              <KeyRound className="h-4 w-4 text-gray-400" />
              <span>Security Credentials</span>
            </h2>
            <form onSubmit={handlePasswordChange} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-500 uppercase mb-0.5">Current Password</label>
                <input
                  type="password"
                  value={passwordForm.old}
                  onChange={(e) => setPasswordForm({ ...passwordForm, old: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-gray-950"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-500 uppercase mb-0.5">New Password</label>
                <input
                  type="password"
                  value={passwordForm.new}
                  onChange={(e) => setPasswordForm({ ...passwordForm, new: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-gray-950"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-500 uppercase mb-0.5">Confirm New Password</label>
                <input
                  type="password"
                  value={passwordForm.confirm}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-gray-950"
                />
              </div>
              {passwordStatus && <p className="text-[10px] text-amber-700 font-semibold">{passwordStatus}</p>}
              <button 
                type="submit"
                className="w-full rounded-lg border border-gray-200 py-2 font-bold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>

        {/* Right Col: Address Manager & Wishlist display */}
        <div className="lg:col-span-8 space-y-6">
          {/* Wishlist display */}
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
              <Heart className="h-4 w-4 text-rose-500" />
              <span>My Saved Wishlist ({wishlist.length})</span>
            </h2>

            {wishlist.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 text-center">Your wishlist is currently empty.</p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {wishlist.map(p => (
                  <div key={p.id} className="flex border border-gray-100 rounded-lg p-3 justify-between items-center text-xs">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="h-12 w-12 rounded object-cover border border-gray-100" />
                      <div>
                        <p className="font-semibold text-gray-900 truncate max-w-[120px]">{p.name}</p>
                        <p className="font-bold text-gray-950 mt-0.5">${p.price.toFixed(2)}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => moveWishlistToCart(p)}
                        className="rounded-lg bg-gray-950 text-white p-2 hover:bg-gray-800 transition-colors"
                        title="Add to Cart"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => removeFromWishlist(p.id)}
                        className="rounded-lg border border-gray-100 p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                        title="Remove"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Address Manager */}
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span>Saved Addresses</span>
              </h2>
              <button 
                onClick={() => setShowAddressForm(!showAddressForm)}
                className="flex items-center gap-1 rounded-lg bg-gray-50 border border-gray-150 px-3 py-1 text-xs font-bold text-gray-950 hover:bg-gray-100 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Address</span>
              </button>
            </div>

            {/* Address Form */}
            {showAddressForm && (
              <form onSubmit={handleAddAddress} className="rounded-lg border border-gray-200 p-4 space-y-3 text-xs bg-gray-50/50">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase">Contact Name</label>
                    <input
                      type="text"
                      value={newAddress.name || ''}
                      onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                      className="w-full rounded border border-gray-200 bg-white px-3 py-2 text-xs focus:border-gray-950 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase">Phone</label>
                    <input
                      type="text"
                      value={newAddress.phone || ''}
                      onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                      className="w-full rounded border border-gray-200 bg-white px-3 py-2 text-xs focus:border-gray-950 outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase">Street Address</label>
                    <input
                      type="text"
                      value={newAddress.street || ''}
                      onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                      className="w-full rounded border border-gray-200 bg-white px-3 py-2 text-xs focus:border-gray-950 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase">City</label>
                    <input
                      type="text"
                      value={newAddress.city || ''}
                      onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      className="w-full rounded border border-gray-200 bg-white px-3 py-2 text-xs focus:border-gray-950 outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase">State</label>
                      <input
                        type="text"
                        value={newAddress.state || ''}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        className="w-full rounded border border-gray-200 bg-white px-3 py-2 text-xs focus:border-gray-950 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase">ZIP</label>
                      <input
                        type="text"
                        value={newAddress.zipCode || ''}
                        onChange={(e) => setNewAddress({ ...newAddress, zipCode: e.target.value })}
                        className="w-full rounded border border-gray-200 bg-white px-3 py-2 text-xs focus:border-gray-950 outline-none"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowAddressForm(false)} className="px-3 py-1.5 border border-gray-200 rounded text-gray-600">Cancel</button>
                  <button type="submit" className="px-4 py-1.5 bg-gray-950 text-white rounded font-bold">Add Address</button>
                </div>
              </form>
            )}

            {/* Address list */}
            <div className="space-y-3.5">
              {!user.savedAddresses || user.savedAddresses.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-2">No saved addresses. Please add an address to streamline your future checkout.</p>
              ) : (
                user.savedAddresses.map(a => (
                  <div key={a.id} className="flex justify-between items-start border border-gray-100 rounded-lg p-4 text-xs bg-gray-50/20">
                    <div className="space-y-1 text-gray-600">
                      <p className="font-bold text-gray-900">{a.name}</p>
                      <p>{a.street}</p>
                      <p>{a.city}, {a.state} {a.zipCode}, {a.country}</p>
                      <p className="text-[10px] font-mono mt-1 text-gray-400">Phone: {a.phone}</p>
                    </div>
                    <button 
                      onClick={() => handleDeleteAddress(a.id)}
                      className="p-1.5 rounded-lg border border-gray-100 text-gray-400 hover:text-red-500 hover:bg-white transition-all cursor-pointer"
                      title="Delete Address"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
