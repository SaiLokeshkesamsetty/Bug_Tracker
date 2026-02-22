import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FaEdit, FaTrash, FaPlus, FaUsers } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

const ProjectList = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchProjects = async () => {
        try {
            const { data } = await api.get('/projects');
            setProjects(data);
        } catch (error) {
            toast.error('Failed to fetch projects');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this project?')) {
            try {
                await api.delete(`/projects/${id}`);
                setProjects(projects.filter(p => p.id !== id));
                toast.success('Project deleted successfully');
            } catch (error) {
                toast.error('Failed to delete project');
            }
        }
    };

    if (loading) return <div>Loading projects...</div>;

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-white">Project Management</h2>
                    <p className="text-slate-400">Manage all projects in the system.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                    <div key={project.id} className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-blue-500/50 transition-all duration-300 group relative">
                        <div className="flex justify-between items-start mb-3">
                            <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">{project.name}</h3>
                            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${project.status === 'Active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-slate-700 text-slate-400 border-slate-600'}`}>
                                {project.status}
                            </span>
                        </div>
                        <p className="text-slate-400 text-sm mb-4 line-clamp-2 h-10">{project.description}</p>

                        <div className="flex items-center gap-2 text-sm text-slate-500 mb-4 border-t border-slate-700/50 pt-3">
                            <FaUsers className="text-blue-400" />
                            <span>Manager: <span className="text-slate-300">{project.manager ? project.manager.username : 'Unassigned'}</span></span>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Link to={`edit/${project.id}`} className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors" title="Edit">
                                <FaEdit />
                            </Link>
                            <button
                                onClick={() => handleDelete(project.id)}
                                className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                title="Delete"
                            >
                                <FaTrash />
                            </button>
                        </div>
                    </div>
                ))}
                {projects.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-500 bg-slate-800/50 rounded-xl border border-dashed border-slate-700">
                        <p>No projects found.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectList;
