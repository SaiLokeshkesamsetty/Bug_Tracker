import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { useNavigate, useParams } from 'react-router-dom';

const ProjectForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        startDate: '',
        endDate: '',
        managerId: '' // Need to fetch users (managers) to populate this dropdown
    });
    const [managers, setManagers] = useState([]);

    useEffect(() => {
        const fetchManagers = async () => {
            try {
                const { data } = await api.get('/admin/users');
                // Filter for roles that can manage projects if needed, or just all users
                setManagers(data);
            } catch (error) {
                console.error("Failed to fetch managers", error);
            }
        };

        fetchManagers();

        if (id) {
            const fetchProject = async () => {
                try {
                    // We might need a specific get project by ID endpoint or reuse fetching all list
                    // For now assuming we can get one or filter from list. 
                    // Let's implement a direct get endpoint in backend later if needed, but we can try to filter from list in memory if performance allows, 
                    // BUT better to just fetch list and find, or implement GET /projects/:id
                    // Actually checking backend projectController... we don't have GET /:id public/private? 
                    // Checking projectRoutes.js... we only have GET / (GetAllProjects). 
                    // We need to implement GET /:id in backend project controller or just fetch all and find (inefficient but works for small app).
                    // Let's add GET /:id to backend projectController later. 
                    // For now, let's just fetch all and filter.
                    const { data } = await api.get('/projects');
                    const project = data.find(p => p.id === parseInt(id));
                    if (project) {
                        setFormData({
                            name: project.name,
                            description: project.description,
                            startDate: project.start_date,
                            endDate: project.end_date,
                            managerId: project.managerId || ''
                        });
                    }
                } catch (error) {
                    toast.error('Failed to fetch project details');
                }
            };
            fetchProject();
        }
    }, [id]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (id) {
                await api.put(`/projects/${id}`, formData);
                toast.success('Project updated successfully');
            } else {
                await api.post('/projects', formData);
                toast.success('Project created successfully');
            }
            navigate('/admin/projects');
        } catch (error) {
            const message = error.response?.data?.message || 'Operation failed';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow p-6 max-w-2xl mx-auto">
            <h2 className="text-xl font-bold text-gray-800 mb-6">{id ? 'Edit Project' : 'Create Project'}</h2>
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2">Project Name</label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        required
                    />
                </div>
                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2">Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="3"
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2">Start Date</label>
                        <input
                            type="date"
                            name="startDate"
                            value={formData.startDate}
                            onChange={handleChange}
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2">End Date</label>
                        <input
                            type="date"
                            name="endDate"
                            value={formData.endDate}
                            onChange={handleChange}
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        />
                    </div>
                </div>
                <div className="mb-6">
                    <label className="block text-gray-700 text-sm font-bold mb-2">Project Manager</label>
                    <select
                        name="managerId"
                        value={formData.managerId}
                        onChange={handleChange}
                        className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    >
                        <option value="">Select Manager</option>
                        {managers.map(user => (
                            <option key={user.id} value={user.id}>{user.username} ({user.email})</option>
                        ))}
                    </select>
                </div>

                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={() => navigate('/admin/projects')}
                        className="mr-2 px-4 py-2 text-gray-500 hover:text-gray-700 font-medium rounded-lg"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
                    >
                        {loading ? 'Saving...' : 'Save Project'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProjectForm;
