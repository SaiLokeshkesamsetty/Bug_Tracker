import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { FaTimes, FaProjectDiagram, FaCloudUploadAlt } from 'react-icons/fa';

const schema = yup.object().shape({
    name: yup.string().required('Project name is required'),
    description: yup.string(),
    file: yup.mixed().nullable(), // Optional file
    // Start/End date removed from required schema or made optional
});

const UserProjectForm = ({ onClose, userId }) => {
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: yupResolver(schema)
    });
    const [fileName, setFileName] = useState("");

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFileName(e.target.files[0].name);
        } else {
            setFileName("");
        }
    };

    const onSubmit = async (data) => {
        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('description', data.description || '');
        formData.append('managerId', userId);

        // Dates are removed as requested, but if needed, we can send null or specific values.
        // Backend handles null dates now.

        if (data.file && data.file[0]) {
            formData.append('file', data.file[0]);
        }

        try {
            await api.post('/projects', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            toast.success('Project created successfully!');
            onClose(true); // Refresh list
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to create project');
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <FaProjectDiagram className="text-blue-500" />
                    Create New Project
                </h3>
                <button onClick={() => onClose(false)} className="text-slate-400 hover:text-white transition-colors">
                    <FaTimes size={20} />
                </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Project Name</label>
                    <input
                        type="text"
                        {...register('name')}
                        className={`w-full bg-slate-950 border ${errors.name ? 'border-red-500' : 'border-slate-700'} rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors`}
                        placeholder="e.g. Website Redesign"
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                    <textarea
                        {...register('description')}
                        rows="3"
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors"
                        placeholder="Brief description of the project..."
                    ></textarea>
                </div>

                {/* File Upload Section */}
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Project Files (Optional .zip)</label>
                    <div className="relative border-2 border-dashed border-slate-700 rounded-lg p-6 hover:border-blue-500 transition-colors group text-center cursor-pointer">
                        <input
                            type="file"
                            id="project-file"
                            accept=".zip,.rar,.7z"
                            {...register('file')}
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <div className="flex flex-col items-center justify-center pointer-events-none">
                            <div className="p-3 bg-slate-800 rounded-full mb-3 group-hover:bg-slate-700 transition">
                                <FaCloudUploadAlt className="text-2xl text-blue-400" />
                            </div>
                            <p className="text-sm text-slate-400 font-medium">
                                {fileName ? (
                                    <span className="text-blue-400">{fileName}</span>
                                ) : (
                                    "Click or Drag to Upload Zip"
                                )}
                            </p>
                            <p className="text-xs text-slate-600 mt-1">Max file size 50MB</p>
                        </div>
                    </div>
                </div>

                {/* Removed Date Fields as per request */}

                <div className="pt-4 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => onClose(false)}
                        className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20"
                    >
                        {isSubmitting ? 'Creating...' : 'Create Project'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default UserProjectForm;
