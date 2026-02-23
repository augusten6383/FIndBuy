import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Map from '../components/Map';
import api from '../lib/api';
import { Phone, MapPin, ArrowLeft } from 'lucide-react';
import { formatPrice } from '../utils/currency';

const StoreDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [store, setStore] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStore = async () => {
      try {
        const res = await api.get(`/stores/${id}`);
        setStore(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStore();
  }, [id]);

  if (loading) return <div className="p-8">Loading...</div>;
  if (!store) return <div className="p-8">Store not found.</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <Link to="/" className="inline-flex items-center text-emerald-600 font-bold">
        <ArrowLeft size={18} className="mr-2" /> Back
      </Link>
      <div className="bg-white p-8 rounded-3xl shadow-sm border">
        <h1 className="text-4xl font-bold mb-4">{store.name}</h1>
        <p className="text-gray-500 mb-6 flex items-center"><MapPin size={18} className="mr-2" /> {store.address}</p>
        <div className="bg-emerald-50 p-4 rounded-xl inline-flex items-center text-emerald-700 font-bold">
          <Phone size={18} className="mr-2" /> {store.contact_number}
        </div>
      </div>
      <div className="bg-white p-8 rounded-3xl shadow-sm border">
        <h2 className="text-2xl font-bold mb-6">Products</h2>
        <div className="divide-y">
          {store.products?.map((p: any) => (
            <div key={p.id} className="py-4 flex justify-between font-bold">
              <span>{p.name}</span>
              <span className="text-emerald-600">{formatPrice(p.price)}</span>
            </div>
          ))}
          {(!store.products || store.products.length === 0) && <p className="text-gray-400 italic">No products listed.</p>}
        </div>
      </div>
      <div className="h-[300px] rounded-3xl overflow-hidden border">
        <Map center={[store.latitude, store.longitude]} markers={[store]} />
      </div>
    </div>
  );
};

export default StoreDetails;
