import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiLock, FiEye, FiEyeOff, FiBriefcase } from 'react-icons/fi';

const Login = () => {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('User'); // Default role
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const { login } = useAuth();
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await login(identifier, password, role);
        } catch (error) {
            console.error("Login failed", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen w-full overflow-hidden bg-[#0f172a]">
            {/* Left Side - Branding */}
            <div className="hidden lg:flex w-1/2 relative justify-center items-center overflow-hidden">
                {/* Background Gradients/Effects */}
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-900/40 via-purple-900/40 to-slate-900/90"></div>
                    {/* Abstract shapes */}
                    <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full bg-blue-600/20 blur-[120px]"></div>
                    <div className="absolute top-[40%] -right-[10%] w-[60%] h-[60%] rounded-full bg-purple-600/20 blur-[120px]"></div>
                </div>

                <div className="relative z-10 p-12 text-white/90 w-full max-w-2xl flex flex-col items-center lg:items-start text-center lg:text-left">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="w-full"
                    >
                        <h1 className="text-5xl font-extrabold tracking-tight mb-6">
                            Bug Tracker <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Metrics Dashboard</span>
                        </h1>
                        <p className="text-lg text-blue-100/80 mb-8 leading-relaxed max-w-lg">
                            Streamline your development workflow with intelligent bug tracking and real-time performance metrics.
                        </p>

                        {/* Abstract UI representation - Bug Tracker Dashboard */}
                        <div className="relative w-full aspect-[16/9] bg-slate-900/40 backdrop-blur-md rounded-xl border border-white/10 shadow-2xl overflow-hidden transform rotate-[-2deg] hover:rotate-0 transition-transform duration-500 group mx-auto lg:mx-0">

                            {/* Mock Header */}
                            <div className="h-8 bg-white/5 border-b border-white/5 flex items-center px-4 gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                                <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                                <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                            </div>

                            {/* Dashboard Grid */}
                            <div className="p-4 grid grid-cols-3 gap-4 h-full">

                                {/* Stat Card 1: Total Bugs */}
                                <div className="col-span-1 bg-white/5 rounded-lg p-3 border border-white/5 flex flex-col justify-between">
                                    <div className="flex justify-between items-start">
                                        <div className="h-2 w-12 bg-slate-600 rounded"></div>
                                        <div className="h-4 w-4 bg-red-500/20 rounded-full flex items-center justify-center">
                                            <div className="h-1.5 w-1.5 bg-red-400 rounded-full animate-pulse"></div>
                                        </div>
                                    </div>
                                    <div className="mt-2">
                                        <div className="text-2xl font-bold text-white">248</div>
                                        <div className="text-[10px] text-slate-400 mt-1">+12% from last week</div>
                                    </div>
                                    <div className="mt-2 h-1 w-full bg-slate-700 rounded-full overflow-hidden">
                                        <div className="h-full bg-red-500 w-3/4"></div>
                                    </div>
                                </div>

                                {/* Stat Card 2: Resolved */}
                                <div className="col-span-1 bg-white/5 rounded-lg p-3 border border-white/5 flex flex-col justify-between">
                                    <div className="flex justify-between items-start">
                                        <div className="h-2 w-12 bg-slate-600 rounded"></div>
                                        <div className="h-4 w-4 bg-green-500/20 rounded-full flex items-center justify-center">
                                            <div className="h-1.5 w-1.5 bg-green-400 rounded-full"></div>
                                        </div>
                                    </div>
                                    <div className="mt-2">
                                        <div className="text-2xl font-bold text-white">192</div>
                                        <div className="text-[10px] text-slate-400 mt-1">+8% resolution rate</div>
                                    </div>
                                    <div className="mt-2 h-1 w-full bg-slate-700 rounded-full overflow-hidden">
                                        <div className="h-full bg-green-500 w-2/3"></div>
                                    </div>
                                </div>

                                {/* Main Chart Area */}
                                <div className="col-span-1 bg-white/5 rounded-lg p-3 border border-white/5 flex flex-col relative overflow-hidden">
                                    <div className="h-2 w-16 bg-slate-600 rounded mb-2"></div>
                                    <div className="flex items-end justify-between h-16 gap-1 mt-auto z-10">
                                        {[30, 50, 40, 70, 50, 80].map((h, i) => (
                                            <div key={i} className="w-full bg-gradient-to-t from-blue-500/60 to-purple-500/60 rounded-t-[2px]" style={{ height: `${h}%` }}></div>
                                        ))}
                                    </div>
                                </div>

                                {/* Activity List (Spans 2 cols) */}
                                <div className="col-span-2 bg-white/5 rounded-lg p-3 border border-white/5 flex flex-col gap-2">
                                    <div className="h-2 w-20 bg-slate-600 rounded mb-1"></div>
                                    {[1, 2].map((_, i) => (
                                        <div key={i} className="flex items-center gap-2 p-1.5 rounded hover:bg-white/5 transition-colors">
                                            <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-orange-400' : 'bg-blue-400'}`}></div>
                                            <div className="flex-1 h-1.5 bg-slate-600 rounded w-full"></div>
                                            <div className="w-8 h-1.5 bg-slate-700 rounded"></div>
                                        </div>
                                    ))}
                                </div>

                                {/* Circular Progress */}
                                <div className="col-span-1 bg-white/5 rounded-lg p-3 border border-white/5 flex items-center justify-center relative">
                                    <div className="w-16 h-16 rounded-full border-4 border-slate-700 relative flex items-center justify-center">
                                        <div className="text-xs font-bold text-white">85%</div>
                                        <svg className="absolute inset-0 w-full h-full rotate-[-90deg]">
                                            <circle cx="50%" cy="50%" r="28" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-blue-500" strokeDasharray="176" strokeDashoffset="26" strokeLinecap="round" />
                                        </svg>
                                    </div>
                                </div>

                            </div>

                            {/* Floating Elements/Toasts */}
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                                className="absolute top-12 -right-6 bg-slate-800/90 backdrop-blur border border-green-500/30 p-2 rounded-lg shadow-xl flex items-center gap-3 z-20"
                            >
                                <div className="p-1.5 bg-green-500/20 rounded-md">
                                    <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                </div>
                                <div>
                                    <div className="text-xs font-semibold text-white">Issue #402 Fixed</div>
                                    <div className="text-[10px] text-slate-400">Just now · by @alex</div>
                                </div>
                            </motion.div>

                            <motion.div
                                animate={{ y: [0, 10, 0] }}
                                transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
                                className="absolute bottom-12 -left-6 bg-slate-800/90 backdrop-blur border border-red-500/30 p-2 rounded-lg shadow-xl flex items-center gap-3 z-20"
                            >
                                <div className="p-1.5 bg-red-500/20 rounded-md">
                                    <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                </div>
                                <div>
                                    <div className="text-xs font-semibold text-white">Critical Bug Report</div>
                                    <div className="text-[10px] text-slate-400">2 mins ago · High Priority</div>
                                </div>
                            </motion.div>

                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 relative">
                {/* Mobile Background (visible only on small screens) */}
                <div className="absolute inset-0 lg:hidden z-0 bg-gradient-to-br from-blue-900/20 to-slate-900"></div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="w-full max-w-md bg-white/5 backdrop-blur-2xl border border-white/10 p-8 rounded-3xl shadow-2xl relative z-10"
                >
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold text-white mb-2">Welcome Back 👋</h2>
                        <p className="text-slate-400">Sign in to your dashboard</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Identifier Input (Username or Email) */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300 ml-1">Username or Email</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <FiUser className="h-5 w-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    required
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    className="block w-full pl-11 pr-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                                    placeholder="Enter your username or email"
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-sm font-medium text-slate-300">Password</label>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <FiLock className="h-5 w-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-11 pr-11 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-white transition-colors"
                                >
                                    {showPassword ? <FiEyeOff className="h-5 w-5" /> : <FiEye className="h-5 w-5" />}
                                </button>
                            </div>
                        </div>

                        {/* Role Selection */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300 ml-1">Login as</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <FiBriefcase className="h-5 w-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                                </div>
                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    className="block w-full pl-11 pr-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white font-medium bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all appearance-none cursor-pointer"
                                >
                                    <option value="User" className="bg-slate-800 text-white">User</option>
                                    <option value="Developer" className="bg-slate-800 text-white">Developer</option>
                                    <option value="Tester" className="bg-slate-800 text-white">Tester</option>
                                    <option value="Admin" className="bg-slate-800 text-white">Admin</option>
                                </select>
                                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                                    <svg className="h-4 w-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </div>
                        </div>

                        {/* Remember Me & Forgot Password */}
                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center space-x-2 cursor-pointer group">
                                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${rememberMe ? 'bg-blue-500 border-blue-500' : 'border-slate-600 group-hover:border-slate-500'}`}>
                                    {rememberMe && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                </div>
                                <input
                                    type="checkbox"
                                    className="hidden"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                />
                                <span className="text-slate-400 group-hover:text-slate-300 transition-colors">Remember me</span>
                            </label>

                            <a href="#" className="font-medium text-blue-400 hover:text-blue-300 transition-colors">
                                Forgot password?
                            </a>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/20 transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
                        >
                            {isLoading ? (
                                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : (
                                "Log In"
                            )}
                        </button>
                    </form>



                    <div className="mt-8 text-center">
                        <p className="text-slate-400 text-sm">
                            Don't have an account?{' '}
                            <Link to="/register" className="font-semibold text-blue-400 hover:text-blue-300 transition-colors">
                                Create one
                            </Link>
                        </p>
                    </div>
                </motion.div>

                {/* Footer copyright */}
                <div className="absolute bottom-6 text-slate-600 text-xs text-center w-full">
                    &copy; {new Date().getFullYear()} BugTracker Metrics. All rights reserved.
                </div>
            </div>
        </div>
    );
};

export default Login;
