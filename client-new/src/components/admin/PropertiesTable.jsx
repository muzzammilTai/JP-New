import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2, Plus, Edit, MapPin, DollarSign } from 'lucide-react';
import { Link } from 'react-router-dom';

const PropertiesTable = ({ onCreate, onEdit }) => {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProperties();
    }, []);

    const fetchProperties = async () => {
        try {
            const res = await axios.get('/accommodation/get-all-accommodation?limit=1000');
            setProperties(res.data.data?.accommodations || []);
        } catch (error) {
            console.error("Failed to fetch properties", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this property?")) return;
        try {
            await axios.delete(`/accommodation/delete/${id}`);
            setProperties(properties.filter(p => p._id !== id));
        } catch (error) {
            alert("Failed to delete property");
        }
    };

    if (loading) return <div className="text-center py-10 text-white">Loading properties...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-serif text-white">Manage Properties</h3>
                <button
                    onClick={onCreate}
                    className="flex items-center gap-2 bg-secondary text-primary px-4 py-2 rounded-lg font-bold text-sm uppercase tracking-wider hover:bg-white transition-colors"
                >
                    <Plus size={16} /> Add New
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((property) => (
                    <div key={property._id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden group hover:border-secondary transition-all">
                        <div className="h-48 overflow-hidden relative">
                            <img
                                src={property.images?.[0] || 'https://via.placeholder.com/400x300'}
                                alt={property.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                            <div className="absolute top-2 right-2 flex gap-2">
                                <button
                                    onClick={() => onEdit(property)}
                                    className="p-2 bg-black/50 text-white rounded-lg backdrop-blur-md hover:bg-secondary hover:text-black transition-colors"
                                >
                                    <Edit size={16} />
                                </button>
                                <button
                                    onClick={() => handleDelete(property._id)}
                                    className="p-2 bg-black/50 text-red-400 rounded-lg backdrop-blur-md hover:bg-red-500 hover:text-white transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                        <div className="p-4">
                            <h4 className="text-lg font-serif text-white mb-1 truncate">{property.title}</h4>
                            <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
                                <span className="flex items-center gap-1"><MapPin size={14} /> {property.location}</span>
                                <span className="flex items-center gap-1"><DollarSign size={14} /> {property.price}</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <span className="px-2 py-1 bg-white/10 rounded text-xs text-gray-300">{property.accommodationType}</span>
                                {property.isAvailable ? (
                                    <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">Available</span>
                                ) : (
                                    <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs">Booked</span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PropertiesTable;
