import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaTachometerAlt, FaBug, FaProjectDiagram, FaUsers,
    FaChartBar, FaBolt, FaExclamationTriangle, FaCogs,
    FaSignOutAlt, FaChevronLeft, FaChevronRight,
    FaCheckCircle, FaFlask, FaSyncAlt, FaLayerGroup,
    FaRegCommentDots, FaBell, FaDatabase
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

// Simple tooltip component inline to avoid creating new files unnecessarily
const Tooltip = ({ children, text, isCollapsed }) => {
    if (!isCollapsed) return children;
    return (
        <div className="group/tooltip relative flex items-center justify-center">
            {children}
            <div className="absolute left-full ml-4 px-3 py-1.5 bg-slate-800 text-white text-xs font-semibold rounded-md opacity-0 group-hover/tooltip:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-[100] shadow-xl border border-white/10 flex items-center gap-2">
                {text}
                {/* Little triangle arrow pointing left */}
                <div className="absolute top-1/2 -translate-y-1/2 -left-1 w-2 h-2 bg-slate-800 rotate-45 border-l border-b border-white/10"></div>
            </div>
        </div>
    );
};

const Sidebar = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const { user, logout } = useAuth();

    const toggleSidebar = () => setIsCollapsed(!isCollapsed);

    // Standard links builder logic
    const getMenuItems = (role) => {
        switch (role) {
            case 'Admin':
                return [
                    { path: '/admin/dashboard', name: 'Dashboard', icon: <FaTachometerAlt /> },
                    { path: '/admin/users', name: 'Users', icon: <FaUsers /> },
                    { path: '/admin/critical', name: 'Critical Issues', icon: <FaExclamationTriangle /> },
                    { path: '/admin/bugs', name: 'Bug Management', icon: <FaBug /> },
                    { path: '/admin/projects', name: 'Projects', icon: <FaProjectDiagram /> },
                    { path: '/admin/reports', name: 'Reports & Analytics', icon: <FaChartBar /> },
                    { path: '/admin/settings', name: 'Settings', icon: <FaCogs /> },
                ];
            case 'Tester':
                return [
                    { path: '/tester/dashboard', name: 'Dashboard', icon: <FaTachometerAlt /> },
                    { path: '/tester/my-bugs', name: 'My Reported Bugs', icon: <FaBug /> },
                    { path: '/tester/verify-fixes', name: 'Verify Fixes', icon: <FaCheckCircle /> },
                    { path: '/tester/test-cases', name: 'Test Cases', icon: <FaFlask /> },
                    { path: '/tester/regression', name: 'Regression', icon: <FaSyncAlt /> },
                    { path: '/tester/fixed-projects', name: 'Fixed Project', icon: <FaProjectDiagram /> },
                ];
            case 'User':
                return [
                    { path: '/user/dashboard', name: 'Dashboard', icon: <FaTachometerAlt /> },
                    { path: '/user/projects', name: 'Projects', icon: <FaProjectDiagram /> },
                    { path: '/user/report-issue', name: 'Report Issue', icon: <FaBug /> },
                    { path: '/user/sprint-board', name: 'Sprint Board', icon: <FaBolt /> },
                    { path: '/user/teams', name: 'Teams', icon: <FaUsers /> },
                    { path: '/user/tester-updates', name: 'Tester Updates', icon: <FaCheckCircle /> },
                ];

            case 'Developer':
                // Structured categories for premium layout
                return [
                    {
                        section: 'Main',
                        items: [
                            { path: '/developer/dashboard', name: 'Dashboard', icon: <FaTachometerAlt /> },
                        ]
                    },
                    {
                        section: 'Work',
                        items: [
                            { path: '/developer/my-bugs', name: 'My Issues', icon: <FaBug /> },
                            { path: '/developer/verify-fixes', name: 'Verify Fixes', icon: <FaCheckCircle /> },
                        ]
                    }
                ];

            default:
                return [];
        }
    };

    const menuData = getMenuItems(user?.role);

    // Determine if parsing legacy flat list vs new categorized list
    const isCategorized = user?.role === 'Developer';

    // Helper to render an individual navigation link correctly
    const renderNavLink = (item) => (
        <Tooltip key={item.path} text={item.name} isCollapsed={isCollapsed}>
            <NavLink
                to={item.path}
                className={({ isActive }) => `
                    relative flex items-center justify-between px-4 py-3 rounded-[14px] transition-all duration-300 group
                    ${isActive && item.path !== '#' && !item.path.startsWith('#')
                        ? 'bg-white/5 text-blue-400 shadow-md border border-white/10'
                        : 'hover:bg-white/[0.03] text-slate-400 hover:text-slate-200 border border-transparent'
                    }
                    ${isCollapsed ? 'justify-center' : ''}
                `}
            >
                {({ isActive }) => (
                    <>
                        {/* Active Glow Vertical Bar */}
                        {isActive && item.path !== '#' && !item.path.startsWith('#') && (
                            <motion.div
                                layoutId="activeIndicator"
                                className="absolute left-0 top-1/4 bottom-1/4 w-[3px] bg-blue-500 rounded-r-full shadow-[0_0_15px_rgba(59,130,246,0.9)]"
                            />
                        )}

                        <div className="flex items-center gap-4">
                            {/* Icon Wrapper that slightly elevates on hover */}
                            <motion.span
                                whileHover={{ scale: 1.1 }}
                                className={`text-[20px] transition-colors duration-300 ${isActive && !item.path.startsWith('#') ? 'text-blue-400 drop-shadow-[0_0_8px_rgba(96,165,250,0.8)]' : 'group-hover:text-blue-300'}`}
                            >
                                {item.icon}
                            </motion.span>

                            {!isCollapsed && (
                                <motion.span
                                    initial={{ opacity: 0, x: -5 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className={`text-sm font-semibold tracking-wide whitespace-nowrap transition-transform duration-200 ${isActive ? 'translate-x-1' : 'group-hover:translate-x-1'}`}
                                >
                                    {item.name}
                                </motion.span>
                            )}
                        </div>

                        {/* Badges */}
                        {!isCollapsed && item.badge && (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badge.color}`}>
                                {item.badge.count}
                            </span>
                        )}
                        {/* Dot indicator if collapsed and has badge */}
                        {isCollapsed && item.badge && (
                            <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${item.badge.color.split(' ')[0]}`} />
                        )}
                    </>
                )}
            </NavLink>
        </Tooltip>
    );

    return (
        <motion.div
            initial={{ width: 280 }}
            animate={{ width: isCollapsed ? 84 : 280 }}
            // Apply gradient specifically for developers, fallback to dark blue for others
            className={`h-screen border-r shadow-2xl relative z-50 flex flex-col transition-all duration-300 custom-scrollbar 
             ${isCategorized ? 'bg-gradient-to-br from-[#0B1120] to-[#111827] border-white/5' : 'bg-slate-900 border-slate-800'}`}
        >
            {/* Header / Logo */}
            <div className={`h-20 flex items-center justify-between px-6 border-b backdrop-blur-md ${isCategorized ? 'border-white/5 bg-white/[0.02]' : 'border-slate-800/50 bg-slate-900/50'}`}>
                <AnimatePresence>
                    {!isCollapsed && (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                            className="flex items-center gap-3"
                        >
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                                <FaBug className="text-white text-sm" />
                            </div>
                            <h1 className="text-xl font-extrabold tracking-tight text-white">
                                Code<span className="text-blue-500">Tracker</span>
                            </h1>
                        </motion.div>
                    )}
                </AnimatePresence>
                <button
                    onClick={toggleSidebar}
                    className="p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-all focus:outline-none absolute right-4 top-6 z-50"
                    style={{ right: isCollapsed ? '50%' : '1rem', transform: isCollapsed ? 'translateX(50%)' : 'none' }}
                >
                    {isCollapsed ? <FaChevronRight size={14} /> : <FaChevronLeft size={14} />}
                </button>
            </div>

            {/* Navigation Menu */}
            <nav className="flex-1 overflow-y-auto overflow-x-hidden py-6 px-4 space-y-1 custom-scrollbar">
                {isCategorized ? (
                    // Render Sections for Developer
                    menuData.map((sectionObj, idx) => (
                        <div key={sectionObj.section} className="mb-6 last:mb-0">
                            {!isCollapsed && (
                                <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3 px-4">
                                    {sectionObj.section}
                                </h3>
                            )}
                            <div className="space-y-1">
                                {sectionObj.items.map(renderNavLink)}
                            </div>
                        </div>
                    ))
                ) : (
                    // Render Flat List for others
                    menuData.map(renderNavLink)
                )}
            </nav>

            {/* Footer / User Profile */}
            <div className={`p-4 border-t backdrop-blur-xl ${isCategorized ? 'border-white/5 bg-white/[0.01]' : 'border-slate-800/50 bg-slate-900/50'}`}>
                <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-[0_0_15px_rgba(59,130,246,0.3)] ring-2 ring-white/10 shrink-0">
                        {user?.username?.charAt(0).toUpperCase()}
                    </div>

                    {!isCollapsed && (
                        <div className="flex flex-col overflow-hidden">
                            <span className="text-sm font-semibold text-slate-200 truncate">{user?.username}</span>
                            <span className="text-[10px] font-bold tracking-wide uppercase text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full w-max mt-1 border border-blue-500/20">
                                {user?.role}
                            </span>
                        </div>
                    )}
                </div>

                <Tooltip text="Logout" isCollapsed={isCollapsed}>
                    <button
                        onClick={logout}
                        className={`
                            mt-5 w-full flex items-center gap-3 px-4 py-2.5 rounded-[12px] text-rose-400/80 
                            hover:bg-rose-500/10 hover:text-rose-400 font-semibold transition-all duration-300 border border-transparent hover:border-rose-500/20 group
                            ${isCollapsed ? 'justify-center' : ''}
                        `}
                    >
                        <FaSignOutAlt className="text-lg group-hover:scale-110 transition-transform" />
                        {!isCollapsed && <span>Sign Out</span>}
                    </button>
                </Tooltip>
            </div>
        </motion.div>
    );
};

export default Sidebar;
