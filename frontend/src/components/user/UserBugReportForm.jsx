import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const UserBugReportForm = ({ onClose, onSuccess }) => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: 'Bug',
        priority: 'Medium',
        severity: 'Minor',
        projectId: ''
    });
    const [projects, setProjects] = useState([]);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const { data } = await api.get('/projects');
                setProjects(data);
            } catch (error) {
                console.error("Failed to fetch projects", error);
            }
        };
        fetchProjects();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/bugs', formData);
            toast.success('Issue reported successfully');
            if (onSuccess) {
                onSuccess();
            } else {
                navigate('/user/dashboard');
            }
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to report issue';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`bg-slate-900 rounded-2xl p-6 w-full ${!onClose ? 'max-w-2xl mx-auto shadow' : ''}`}>
            <h2 className="text-xl font-bold text-white mb-6">Report an Issue</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-slate-400 text-sm font-bold mb-2">Issue Title <span className="text-red-500">*</span></label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl py-3 px-4 focus:outline-none focus:border-blue-500 transition-colors placeholder-slate-500"
                        required
                        placeholder="Brief summary of the issue"
                    />
                </div>

                <div>
                    <label className="block text-slate-400 text-sm font-bold mb-2">Project / Application <span className="text-red-500">*</span></label>
                    <select
                        name="projectId"
                        value={formData.projectId}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl py-3 px-4 focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                        required
                    >
                        <option value="" className="bg-slate-800">Select Project</option>
                        {projects.map(p => (
                            <option key={p.id} value={p.id} className="bg-slate-800">{p.name}</option>
                        ))}
                    </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-slate-400 text-sm font-bold mb-2">Issue Type</label>
                        <select
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl py-3 px-4 focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                        >
                            <option value="Bug" className="bg-slate-800">Bug 🐞</option>
                            <option value="Feature Request" className="bg-slate-800">Feature Request 💡</option>
                            <option value="Improvement" className="bg-slate-800">Improvement 🚀</option>
                            <option value="Task" className="bg-slate-800">Task ✅</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-slate-400 text-sm font-bold mb-2">Priority</label>
                        <select
                            name="priority"
                            value={formData.priority}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl py-3 px-4 focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                        >
                            <option value="Low" className="bg-slate-800">Low 🟢</option>
                            <option value="Medium" className="bg-slate-800">Medium 🟡</option>
                            <option value="High" className="bg-slate-800">High 🟠</option>
                            <option value="Critical" className="bg-slate-800">Critical 🔴</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-slate-400 text-sm font-bold mb-2">Severity</label>
                        <select
                            name="severity"
                            value={formData.severity}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl py-3 px-4 focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                        >
                            <option value="Minor" className="bg-slate-800">Minor 📉</option>
                            <option value="Major" className="bg-slate-800">Major 📊</option>
                            <option value="Critical" className="bg-slate-800">Critical 💥</option>
                            <option value="Blocker" className="bg-slate-800">Blocker 🚫</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-slate-400 text-sm font-bold mb-2">Detailed Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="5"
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl py-3 px-4 focus:outline-none focus:border-blue-500 transition-colors placeholder-slate-500 resize-none"
                        required
                        placeholder="Please describe the issue in detail..."
                    />
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <button
                        type="button"
                        onClick={onClose || (() => navigate('/user/dashboard'))}
                        className="px-5 py-2.5 text-slate-400 hover:text-white font-medium rounded-xl hover:bg-slate-800 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-500 shadow-lg shadow-blue-500/20 transition-all transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Submitting...' : 'Submit Issue'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default UserBugReportForm;
