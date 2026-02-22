import { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                // simple expiration check
                const decoded = jwtDecode(parsedUser.token);
                if (decoded.exp * 1000 < Date.now()) {
                    logout();
                } else {
                    setUser(parsedUser);
                }
            } catch (error) {
                console.error('Invalid token', error);
                logout();
            }
        }
        setLoading(false);
    }, []);

    const login = async (identifier, password, role) => {
        try {
            const { data } = await api.post('/auth/login', { identifier, password, role });
            localStorage.setItem('user', JSON.stringify(data));
            setUser(data);
            toast.success(`Welcome back, ${data.username}!`);

            // Redirect based on role
            switch (data.role) {
                case 'Admin': navigate('/admin/dashboard'); break;
                case 'Developer': navigate('/developer/dashboard'); break;
                case 'Tester': navigate('/tester/dashboard'); break;
                case 'User': navigate('/user/dashboard'); break;
                default: navigate('/');
            }
            return data;
        } catch (error) {
            const message = error.response?.data?.message || 'Login failed';
            toast.error(message);
            throw error;
        }
    };

    const register = async (userData) => {
        try {
            const { data } = await api.post('/auth/register', userData);
            localStorage.setItem('user', JSON.stringify(data));
            setUser(data);
            toast.success('Registration successful!');
            navigate('/');
        } catch (error) {
            const message = error.response?.data?.message || 'Registration failed';
            toast.error(message);
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('user');
        setUser(null);
        navigate('/login');
        toast.info('Logged out successfully');
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
