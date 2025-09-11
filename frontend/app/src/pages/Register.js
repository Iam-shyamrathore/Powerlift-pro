import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Eye, EyeOff, User, Mail, Lock, Scale, Loader2 } from 'lucide-react';

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        bodyweight: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        // Basic client-side validation
        const newErrors = {};
        if (!formData.username) newErrors.username = 'Username is required.';
        if (!formData.email) newErrors.email = 'Email is required.';
        if (!formData.password) newErrors.password = 'Password is required.';
        if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters.';
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match.';
        }
        if (!formData.bodyweight) newErrors.bodyweight = 'Bodyweight is required.';
        
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);
        try {
            const { confirmPassword, ...submissionData } = formData;
            const result = await register(submissionData);
            if (result.success) {
                navigate('/'); // Redirect to dashboard on success
            }
        } catch (error) {
            // Error toast is handled in AuthContext
        } finally {
            setIsLoading(false);
        }
    };

    const inputClasses = (field) => 
        `w-full pl-12 pr-4 py-3 bg-black/30 border-2 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/30 transition-all ${
            errors[field] ? 'border-red-500' : 'border-white/20 focus:border-orange-500'
        }`;

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-4">
            <div className="w-full max-w-lg">
                <div className="text-center mb-8">
                    <div className="text-4xl font-bold text-orange-500 mb-2 drop-shadow-lg">LIFTRANK</div>
                    <p className="text-gray-400 text-lg">Join the Elite</p>
                </div>

                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/10 shadow-2xl">
                    <h2 className="text-2xl font-bold text-white text-center mb-6">Create Account</h2>
                    
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <InputField icon={User} name="username" value={formData.username} onChange={handleChange} placeholder="Username" error={errors.username} />
                        <InputField icon={Mail} name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Email" error={errors.email} />
                        <InputField icon={Scale} name="bodyweight" type="number" value={formData.bodyweight} onChange={handleChange} placeholder="Bodyweight (kg)" error={errors.bodyweight} />
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <PasswordField name="password" value={formData.password} onChange={handleChange} show={showPassword} setShow={setShowPassword} placeholder="Password" error={errors.password} />
                            <PasswordField name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} show={showConfirmPassword} setShow={setShowConfirmPassword} placeholder="Confirm Password" error={errors.confirmPassword} />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold py-3 px-6 rounded-xl hover:from-orange-600 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 transition-all duration-200 shadow-lg flex items-center justify-center gap-2"
                        >
                            {isLoading ? <><Loader2 className="animate-spin w-5 h-5" /> CREATING ACCOUNT...</> : 'CREATE ACCOUNT'}
                        </button>
                    </form>

                    <div className="text-center mt-6 pt-6 border-t border-white/10">
                        <p className="text-gray-400">
                            Already have an account?{' '}
                            <Link to="/login" className="text-orange-500 hover:text-orange-400 font-semibold transition-colors">
                                Sign in here
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Helper Components ---
const InputField = ({ icon: Icon, name, type = 'text', value, onChange, placeholder, error }) => (
    <div>
        <div className="relative">
            <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`w-full pl-12 pr-4 py-3 bg-black/30 border-2 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/30 transition-all ${
                    error ? 'border-red-500' : 'border-white/20 focus:border-orange-500'
                }`}
            />
        </div>
        {error && <p className="text-red-400 text-sm mt-1">{error}</p>}
    </div>
);

const PasswordField = ({ name, value, onChange, show, setShow, placeholder, error }) => (
    <div>
        <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
                type={show ? "text" : "password"}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`w-full pl-12 pr-12 py-3 bg-black/30 border-2 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/30 transition-all ${
                    error ? 'border-red-500' : 'border-white/20 focus:border-orange-500'
                }`}
            />
            <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
            >
                {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
        </div>
        {error && <p className="text-red-400 text-sm mt-1">{error}</p>}
    </div>
);

export default Register;
