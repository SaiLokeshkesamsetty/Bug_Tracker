import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import { toast } from 'react-toastify';
import UserForm from './UserForm';

const UserList = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    const fetchUsers = async () => {
        try {
            const { data } = await api.get('/admin/users');
            setUsers(data);
        } catch (error) {
            toast.error('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/admin/delete-user/${id}`);
                setUsers(users.filter(user => user.id !== id));
                toast.success('User deleted successfully');
            } catch (error) {
                toast.error('Failed to delete user');
            }
        }
    };

    const handleEdit = (user) => {
        setSelectedUser(user);
        setIsFormOpen(true);
    };

    const handleCreate = () => {
        setSelectedUser(null);
        setIsFormOpen(true);
    };

    const handleFormClose = (needsRefresh) => {
        setIsFormOpen(false);
        setSelectedUser(null);
        if (needsRefresh) {
            fetchUsers();
        }
    };

    if (loading) return <div>Loading users...</div>;

    // Filter and split users
    const staffUsers = users.filter(user => user.Role && ['Tester', 'Developer'].includes(user.Role.name));
    const regularUsers = users.filter(user => user.Role && user.Role.name === 'User');

    const UserTable = ({ title, data, iconColor }) => (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg flex flex-col h-full">
            <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span className={`w-2 h-6 rounded-full ${iconColor}`}></span>
                    {title}
                    <span className="ml-2 text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">{data.length}</span>
                </h3>
            </div>
            <div className="overflow-auto flex-1 custom-scrollbar">
                <table className="min-w-full divide-y divide-slate-800">
                    <thead className="bg-slate-950/30 sticky top-0 z-10 backdrop-blur-sm">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">User</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Role</th>
                            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {data.map((user) => (
                            <tr key={user.id} className="hover:bg-slate-800/50 transition-colors">
                                <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold text-xs mr-3 border border-slate-700">
                                            {user.username.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-slate-200">{user.username}</div>
                                            <div className="text-xs text-slate-500">{user.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                    <span className={`px-2 py-0.5 inline-flex text-xs leading-4 font-semibold rounded-full border ${user.Role?.name === 'Developer' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                                            user.Role?.name === 'Tester' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                                'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                        }`}>
                                        {user.Role ? user.Role.name : 'N/A'}
                                    </span>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => handleEdit(user)} className="text-blue-400 hover:text-blue-300 mr-3 transition-colors p-1 rounded hover:bg-slate-800">
                                        <FaEdit />
                                    </button>
                                    <button onClick={() => handleDelete(user.id)} className="text-red-400 hover:text-red-300 transition-colors p-1 rounded hover:bg-slate-800">
                                        <FaTrash />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {data.length === 0 && (
                            <tr>
                                <td colSpan="3" className="px-4 py-8 text-center text-slate-500 text-sm">
                                    No users found in this category.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

    if (loading) return <div className="text-slate-400 p-6">Loading users...</div>;

    return (
        <div className="h-[calc(100vh-6rem)] flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-white">User Management</h2>
                    <p className="text-slate-400 text-sm">Manage team members and registered users</p>
                </div>
                <button
                    onClick={handleCreate}
                    className="flex items-center bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition-colors shadow-lg shadow-blue-500/20"
                >
                    <FaPlus className="mr-2" /> Add User
                </button>
            </div>

            {isFormOpen && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm overflow-y-auto h-full w-full z-[100] flex justify-center items-center">
                    <div className="relative mx-auto p-6 border border-slate-700 w-full max-w-md shadow-2xl rounded-2xl bg-slate-900">
                        <UserForm user={selectedUser} onClose={handleFormClose} />
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0">
                <UserTable
                    title="Testers & Devs"
                    data={staffUsers}
                    iconColor="bg-amber-500"
                />
                <UserTable
                    title="Registered Users"
                    data={regularUsers}
                    iconColor="bg-blue-500"
                />
            </div>
        </div>
    );
};

export default UserList;
