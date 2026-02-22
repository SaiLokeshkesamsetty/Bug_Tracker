import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { FaProjectDiagram, FaCalendarAlt } from 'react-icons/fa';

const FixedProjects = () => {
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal state
    const [modal, setModal] = useState({ isOpen: false, type: null, project: null });
    const [formData, setFormData] = useState({ targetUserId: '', content: '', file: null });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [projectsRes, usersRes] = await Promise.all([
                    api.get('/tests/fixed-projects'),
                    api.get('/tester-updates/users')
                ]);
                setProjects(projectsRes.data);
                setUsers(usersRes.data);
            } catch (error) {
                console.error("Failed to fetch data", error);
                toast.error("Failed to load dashboard data");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const openModal = (type, project) => {
        setModal({ isOpen: true, type, project });
        setFormData({ targetUserId: '', content: '', file: null });
    };

    const closeModal = () => {
        setModal({ isOpen: false, type: null, project: null });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.targetUserId || !formData.content) {
            toast.error("Target user and message are required.");
            return;
        }

        if (modal.type === 'ProjectFile' && !formData.file) {
            toast.error("ZIP file is required for Project updates.");
            return;
        }

        setSubmitting(true);
        try {
            const data = new FormData();
            data.append('userId', formData.targetUserId);
            data.append('projectId', modal.project.id);
            data.append('type', modal.type);
            data.append('content', formData.content);
            if (formData.file) {
                data.append('projectZip', formData.file);
            }

            await api.post('/tester-updates', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success("Update sent successfully!");
            closeModal();
        } catch (error) {
            console.error("Failed to send update:", error);
            toast.error("Failed to send update to user.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="text-white">Loading data...</div>;

    if (projects.length === 0) return (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-400">
            No projects have been resolved by you yet. When you verify and close all your assigned bugs for a project, it will appear here.
        </div>
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                    <FaProjectDiagram className="text-blue-500" />
                    Fixed Projects
                </h1>
                <p className="text-slate-400 text-sm">Projects that have been resolved and verified by you.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map(project => (
                    <div key={project.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors group">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
                                {project.name}
                            </h3>
                            <span className="px-3 py-1 bg-green-500/10 text-green-400 text-xs rounded-full border border-green-500/20 font-medium">
                                Resolved
                            </span>
                        </div>

                        {project.description && (
                            <p className="text-slate-400 text-sm mb-6 line-clamp-2">
                                {project.description}
                            </p>
                        )}

                        <div className="space-y-3">
                            <div className="flex items-center text-sm text-slate-400">
                                <FaCalendarAlt className="w-4 h-4 mr-3 text-slate-500" />
                                <span>Created: {new Date(project.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="mt-6 flex items-center gap-3 pt-4 border-t border-slate-800/50">
                            <button
                                onClick={() => openModal('Note', project)}
                                className="flex-1 py-2 px-4 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 text-sm font-medium rounded-lg border border-blue-500/20 transition-colors"
                            >
                                Send Updates
                            </button>
                            <button
                                onClick={() => openModal('ProjectFile', project)}
                                className="flex-1 py-2 px-4 bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 text-sm font-medium rounded-lg border border-purple-500/20 transition-colors"
                            >
                                Add Project
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {modal.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
                        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
                            <h3 className="text-xl font-bold text-white">
                                {modal.type === 'Note' ? 'Send Update to User' : 'Attach Project to User'}
                            </h3>
                            <button onClick={closeModal} className="text-slate-400 hover:text-white transition-colors">&times;</button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Target User</label>
                                <select
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-300 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                    value={formData.targetUserId}
                                    onChange={(e) => setFormData({ ...formData, targetUserId: e.target.value })}
                                    required
                                >
                                    <option value="">-- Select a User --</option>
                                    {users.map(u => (
                                        <option key={u.id} value={u.id}>{u.username} ({u.email})</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">
                                    {modal.type === 'Note' ? 'Update Message' : 'Project Description'}
                                </label>
                                <textarea
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-300 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 h-24 resize-none"
                                    placeholder="Write a message to the user..."
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    required
                                />
                            </div>

                            {modal.type === 'ProjectFile' && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Upload Project ZIP</label>
                                    <input
                                        type="file"
                                        accept=".zip,application/zip"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-purple-600/20 file:text-purple-400 hover:file:bg-purple-600/30"
                                        onChange={(e) => setFormData({ ...formData, file: e.target.files[0] })}
                                        required
                                    />
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                                <button type="button" onClick={closeModal} className="px-4 py-2 text-slate-400 hover:text-white transition-colors">
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className={`px-6 py-2 rounded-xl text-white font-medium transition-all ${submitting ? 'bg-blue-600/50 cursor-wait' : 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-500/20'}`}
                                >
                                    {submitting ? 'Sending...' : 'Send to User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FixedProjects;
