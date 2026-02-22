import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { FaCheck, FaTimes, FaEye } from 'react-icons/fa';
import BugDetail from '../common/BugDetail';

const BugVerificationList = () => {
    const [bugs, setBugs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedBugId, setSelectedBugId] = useState(null);

    const fetchBugs = async () => {
        try {
            // Logic: Testers verify bugs that are 'Ready for Test'
            // Need to filter client side or implement backend filter. 
            // getAllBugs returns all. Let's filter client side for now.
            const { data } = await api.get('/bugs');
            const readyBugs = data.filter(bug => bug.status === 'In Review');
            setBugs(readyBugs);
        } catch (error) {
            console.error("Failed to fetch bugs", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBugs();
    }, []);

    const handleAction = async (bugId, action) => {
        try {
            const newStatus = action === 'pass' ? 'Closed' : 'Open';
            await api.put(`/bugs/${bugId}/status`, { status: newStatus });
            toast.success(`Bug marked as ${newStatus}`);
            fetchBugs();
        } catch (error) {
            toast.error('Operation failed');
        }
    };

    if (loading) return <div>Loading bugs...</div>;

    if (bugs.length === 0) return <div className="text-gray-500">No bugs pending verification.</div>;

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dev</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {bugs.map((bug) => (
                        <tr key={bug.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{bug.title}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{bug.Project ? bug.Project.name : '-'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{bug.assignee ? bug.assignee.username : 'Unassigned'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <button onClick={() => setSelectedBugId(bug.id)} className="text-gray-600 hover:text-gray-900 mr-4" title="View Details">
                                    <FaEye />
                                </button>
                                <button
                                    onClick={() => handleAction(bug.id, 'pass')}
                                    className="text-green-600 hover:text-green-900 mr-4"
                                    title="Verify (Pass)"
                                >
                                    <FaCheck /> Pass
                                </button>
                                <button
                                    onClick={() => handleAction(bug.id, 'fail')}
                                    className="text-red-600 hover:text-red-900"
                                    title="Reopen (Fail)"
                                >
                                    <FaTimes /> Fail
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {selectedBugId && (
                <BugDetail bugId={selectedBugId} onClose={() => setSelectedBugId(null)} />
            )}
        </div>
    );
};

export default BugVerificationList;
