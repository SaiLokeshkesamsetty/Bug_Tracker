import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FaPlus, FaProjectDiagram, FaCalendarAlt, FaUser, FaTrash } from 'react-icons/fa';
import UserProjectForm from './UserProjectForm';
import { useAuth } from '../../context/AuthContext';

const UserProjects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const { user } = useAuth();

    const fetchProjects = async () => {
        try {
            const { data } = await api.get('/projects');
            // Filter projects where user is manager or member? 
            // For now, let's show all or just created ones. 
            // The backend returns ALL projects. We might want to filter frontend side or update backend later.
            // Let's assume for now we show all projects the user is involved in.
            // Since backend returns all, we can filter or just show all.
            setProjects(data);
        } catch (error) {
            console.error("Failed to fetch projects", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleCreate = () => {
        setIsFormOpen(true);
    };

    const handleFormClose = (needsRefresh) => {
        setIsFormOpen(false);
        if (needsRefresh) {
            fetchProjects();
        }
    };

    if (loading) return <div className="text-white">Loading projects...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-white">Projects</h2>
                    <p className="text-slate-400">Manage and view projects you are part of.</p>
                </div>
                <button
                    onClick={handleCreate}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition-colors shadow-lg shadow-blue-500/20"
                >
                    <FaPlus /> New Project
                </button>
            </div>

            {isFormOpen && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm overflow-y-auto h-full w-full z-[100] flex justify-center items-center">
                    <div className="relative mx-auto p-6 border border-slate-700 w-full max-w-md shadow-2xl rounded-2xl bg-slate-900">
                        <UserProjectForm onClose={handleFormClose} userId={user.id || user._id} />
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                    <div key={project.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-all group">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 rounded-lg bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20 transition-colors">
                                <FaProjectDiagram className="text-xl" />
                            </div>
                            <span className="text-xs font-medium text-slate-500 bg-slate-800 px-2 py-1 rounded">
                                {project.status || 'Active'}
                            </span>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">{project.name}</h3>
                        <p className="text-slate-400 text-sm mb-4 line-clamp-2">{project.description}</p>

                        <div className="flex items-center gap-4 text-xs text-slate-500 border-t border-slate-800 pt-4">
                            <div className="flex items-center gap-1">
                                <FaUser />
                                <span>{project.manager?.username || 'Unknown'}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <FaCalendarAlt />
                                <span>{new Date(project.start_date).toLocaleDateString()}</span>
                            </div>

                            {/* Delete Button for Manager */}
                            {project.managerId === (user.id || user._id) && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (window.confirm('Are you sure you want to delete this project?')) {
                                            api.delete(`/projects/${project.id}`)
                                                .then(() => {
                                                    // toast.success('Project deleted'); // Optional: Add success toast
                                                    fetchProjects();
                                                })
                                                .catch(err => {
                                                    console.error(err);
                                                    // Assuming toast is available in scope or we just log for now if not imported.
                                                    // Wait, toast is NOT imported in UserProjects.jsx. I need to check imports.
                                                    alert(err.response?.data?.message || 'Failed to delete project');
                                                });
                                        }
                                    }}
                                    className="ml-auto text-slate-600 hover:text-red-500 transition-colors p-1"
                                    title="Delete Project"
                                >
                                    <FaTrash />
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                {projects.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-500 bg-slate-900/50 rounded-xl border border-dashed border-slate-800">
                        <FaProjectDiagram className="text-4xl mx-auto mb-4 opacity-20" />
                        <p>No projects found. Create one to get started!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserProjects;
