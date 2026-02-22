import { useState, useRef } from 'react';
import { FaVial, FaUpload, FaPlay, FaSpinner, FaCheckCircle, FaTimesCircle, FaTerminal } from 'react-icons/fa';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const TestCases = () => {
    const [file, setFile] = useState(null);
    const [isTesting, setIsTesting] = useState(false);
    const [testResult, setTestResult] = useState(null); // { status: 'Passed' | 'Failed', logs: string }
    const [saveForRegression, setSaveForRegression] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && (selectedFile.type === 'application/zip' || selectedFile.type === 'application/x-zip-compressed' || selectedFile.name.endsWith('.zip'))) {
            setFile(selectedFile);
            setTestResult(null); // Reset previous results
        } else {
            toast.error('Please upload a valid ZIP file.');
            e.target.value = null;
        }
    };

    const handleRunTests = async () => {
        if (!file) {
            toast.warning('Please select a project ZIP file first.');
            return;
        }

        setIsTesting(true);
        setTestResult(null);
        toast.info('Uploading and preparing tests... This may take a minute.');

        const formData = new FormData();
        formData.append('projectZip', file);
        formData.append('saveForRegression', saveForRegression);

        try {
            const { data } = await api.post('/tests/run-tests', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                timeout: 300000 // 5 minutes timeout for npm install + test
            });

            setTestResult({
                status: data.status,
                logs: data.logs
            });

            if (data.status === 'Passed') {
                toast.success('All test cases passed successfully!');
            } else {
                toast.error('Test cases failed. Check logs for details.');
            }
        } catch (error) {
            console.error('Test execution error:', error);
            const msg = error.response?.data?.message || 'Failed to execute tests. Server might have timed out.';
            toast.error(msg);
            setTestResult({
                status: 'Error',
                logs: error.response?.data?.logs || error.message
            });
        } finally {
            setIsTesting(false);
        }
    };

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 min-h-[600px] flex flex-col">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                        <FaVial className="text-purple-500" />
                        Automated Test Execution
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">
                        Upload a zipped project to automatically run its test suite via npm test.
                    </p>
                </div>
            </div>

            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 mb-8">
                <div className="flex flex-col md:flex-row gap-6 items-center">
                    <div className="flex-1 w-full relative">
                        <input
                            type="file"
                            accept=".zip,application/zip"
                            onChange={handleFileChange}
                            ref={fileInputRef}
                            className="hidden"
                            id="zip-upload"
                            disabled={isTesting}
                        />
                        <label
                            htmlFor="zip-upload"
                            className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-colors
                                ${file ? 'border-purple-500 bg-purple-500/10' : 'border-slate-600 bg-slate-800 hover:bg-slate-700 hover:border-slate-500'}
                                ${isTesting ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                        >
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <FaUpload className={`text-3xl mb-3 ${file ? 'text-purple-400' : 'text-slate-400'}`} />
                                <p className="mb-2 text-sm text-slate-300">
                                    <span className="font-semibold">{file ? 'File Selected:' : 'Click to upload'}</span> {file ? '' : 'or drag and drop'}
                                </p>
                                <p className="text-xs text-slate-500">{file ? file.name : 'ZIP format only (must contain package.json)'}</p>
                            </div>
                        </label>

                        <div className="mt-4 flex flex-col md:flex-row gap-4 items-center pl-2">
                            <label className="flex items-center gap-2 text-slate-300 cursor-pointer hover:text-white transition-colors">
                                <input
                                    type="checkbox"
                                    className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-purple-500 focus:ring-purple-500 focus:ring-offset-slate-900"
                                    checked={saveForRegression}
                                    onChange={(e) => setSaveForRegression(e.target.checked)}
                                    disabled={isTesting}
                                />
                                <span className="text-sm">Link as Target Project for Regression Suite</span>
                            </label>
                            <p className="text-xs text-slate-500 italic">Check this if you want the Regression tab to run tests against this exact zip.</p>
                        </div>
                    </div>

                    <div className="flex-none whitespace-nowrap">
                        <button
                            onClick={handleRunTests}
                            disabled={!file || isTesting}
                            className={`px-8 py-4 rounded-xl font-bold text-lg flex items-center gap-3 shadow-lg transition-all
                                ${!file ? 'bg-slate-700 text-slate-500 cursor-not-allowed' :
                                    isTesting ? 'bg-blue-600/50 text-white cursor-wait animate-pulse' :
                                        'bg-blue-600 hover:bg-blue-500 text-white hover:shadow-blue-500/25 hover:-translate-y-1'}
                            `}
                        >
                            {isTesting ? (
                                <>
                                    <FaSpinner className="animate-spin" /> Running Tests...
                                </>
                            ) : (
                                <>
                                    <FaPlay /> Execute Source Code
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Test Results Area */}
            {testResult && (
                <div className="flex-1 flex flex-col min-h-0 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner">
                    <div className={`px-6 py-4 border-b flex items-center gap-3 font-bold text-lg
                        ${testResult.status === 'Passed' ? 'border-green-500/30 bg-green-500/10 text-green-400' :
                            testResult.status === 'Error' ? 'border-orange-500/30 bg-orange-500/10 text-orange-400' :
                                'border-red-500/30 bg-red-500/10 text-red-400'}
                    `}>
                        {testResult.status === 'Passed' ? <FaCheckCircle size={24} /> : <FaTimesCircle size={24} />}
                        TEST SUITE {testResult.status.toUpperCase()}
                    </div>

                    <div className="p-4 bg-slate-950 flex-1 overflow-hidden flex flex-col">
                        <div className="flex items-center gap-2 text-slate-500 text-xs mb-3 font-mono uppercase tracking-wider">
                            <FaTerminal /> Terminal Output
                        </div>
                        <div className="flex-1 bg-black rounded-lg p-4 overflow-y-auto font-mono text-sm text-slate-300 border border-slate-800 custom-scrollbar whitespace-pre-wrap">
                            {testResult.logs || 'No output generated.'}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TestCases;
