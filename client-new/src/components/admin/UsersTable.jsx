import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2, Shield, User, CheckCircle } from 'lucide-react';

const UsersTable = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await axios.get('/auth/users');
            setUsers(res.data.users);
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
        try {
            await axios.delete(`/auth/users/${userId}`);
            setUsers(users.filter(u => u._id !== userId));
        } catch (error) {
            alert("Failed to delete user");
        }
    };

    const handleRoleUpdate = async (userId, currentRole) => {
        const newRole = currentRole === 'admin' ? 'user' : 'admin';
        if (!window.confirm(`Change role to ${newRole}?`)) return;

        try {
            await axios.patch(`/auth/users/${userId}/role`, { role: newRole });
            setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
        } catch (error) {
            alert("Failed to update role");
        }
    };

    if (loading) return <div className="text-center py-10 text-white">Loading users...</div>;

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="text-gray-400 border-b border-white/10 text-xs uppercase tracking-wider">
                        <th className="p-4 font-bold">User</th>
                        <th className="p-4 font-bold">Role</th>
                        <th className="p-4 font-bold">Provider</th>
                        <th className="p-4 font-bold text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="text-white divide-y divide-white/5">
                    {users.map((user) => (
                        <tr key={user._id} className="hover:bg-white/5 transition-colors">
                            <td className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center text-secondary text-xs font-bold border border-secondary/50">
                                        {user.avatar ? <img src={user.avatar} className="w-full h-full rounded-full object-cover" /> : user.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-medium">{user.name}</p>
                                        <p className="text-xs text-gray-500">{user.email}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="p-4">
                                <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${user.role === 'admin' ? 'bg-secondary text-black' : 'bg-white/10 text-gray-300'}`}>
                                    {user.role}
                                </span>
                            </td>
                            <td className="p-4 text-sm text-gray-400 capitalize">{user.provider || 'Email'}</td>
                            <td className="p-4 text-right space-x-2">
                                <button
                                    onClick={() => handleRoleUpdate(user._id, user.role)}
                                    className="p-2 hover:bg-white/10 rounded-lg text-blue-400 transition-colors"
                                    title="Toggle Admin Role"
                                >
                                    <Shield size={16} />
                                </button>
                                <button
                                    onClick={() => handleDelete(user._id)}
                                    className="p-2 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors"
                                    title="Delete User"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default UsersTable;
