import { useState } from 'react'
import { Scale, Eye, EyeOff, User, Lock, Mail, Shield, Brain } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuthStore } from '../../stores/authStore'
import toast from 'react-hot-toast'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { login, register } = useAuthStore()
  
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    full_name: '',
    role: 'citizen',
    password: '',
    confirmPassword: '',
    organization: '',
    jurisdiction: ''
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (isLogin) {
        await login(formData.email, formData.password)
        toast.success('Welcome to the Global Justice Ecosystem!')
      } else {
        if (formData.password !== formData.confirmPassword) {
          toast.error('Passwords do not match')
          setIsLoading(false)
          return
        }
        
        await register({
          email: formData.email,
          username: formData.username,
          full_name: formData.full_name,
          role: formData.role,
          password: formData.password,
          organization: formData.organization,
          jurisdiction: formData.jurisdiction
        })
        toast.success('Account created successfully!')
      }
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const roles = [
    { value: 'citizen', label: 'Citizen', description: 'Report crimes and file disputes' },
    { value: 'business', label: 'Business', description: 'Resolve commercial disputes' },
    { value: 'lawyer', label: 'Legal Professional', description: 'Represent clients in cases' },
    { value: 'judge', label: 'Judge', description: 'Oversee court proceedings' },
    { value: 'police', label: 'Law Enforcement', description: 'Investigate criminal cases' },
    { value: 'admin', label: 'System Administrator', description: 'Manage platform operations' }
  ]

  return (
    <div className="min-h-screen bg-neutral-1000 flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-primary-900 to-primary-700 items-center justify-center p-12">
        <div className="max-w-md text-center">
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="bg-white p-4 rounded-2xl inline-block">
              <Scale className="h-16 w-16 text-primary-600" />
            </div>
          </motion.div>
          
          <motion.h1
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-4xl font-bold text-white mb-4"
          >
            Global Justice Ecosystem
          </motion.h1>
          
          <motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-xl text-primary-100 mb-8"
          >
            World's First Complete Digital Justice Platform
          </motion.p>
          
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="space-y-4 text-primary-100"
          >
            <div className="flex items-center space-x-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Scale className="h-5 w-5" />
              </div>
              <span>Criminal & Civil Justice</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Shield className="h-5 w-5" />
              </div>
              <span>Blockchain Security</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Brain className="h-5 w-5" />
              </div>
              <span>AI-Powered Analysis</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right side - Auth form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden text-center">
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="mb-6"
            >
              <div className="bg-primary-500 p-3 rounded-2xl inline-block">
                <Scale className="h-8 w-8 text-white" />
              </div>
            </motion.div>
            <h1 className="text-2xl font-bold text-neutral-100">Global Justice Ecosystem</h1>
            <p className="text-neutral-400 mt-2">Complete Digital Justice Platform</p>
          </div>

          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-center">
              <h2 className="text-3xl font-bold text-neutral-100">
                {isLogin ? 'Welcome Back' : 'Join the Revolution'}
              </h2>
              <p className="mt-2 text-neutral-400">
                {isLogin 
                  ? 'Sign in to access your justice dashboard' 
                  : 'Create your account to start resolving disputes'
                }
              </p>
            </div>

            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-4">
                {!isLogin && (
                  <>
                    {/* Full Name */}
                    <div>
                      <label htmlFor="full_name" className="sr-only">
                        Full Name
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <User className="h-5 w-5 text-neutral-400" />
                        </div>
                        <input
                          id="full_name"
                          name="full_name"
                          type="text"
                          required={!isLogin}
                          value={formData.full_name}
                          onChange={handleInputChange}
                          className="input-field pl-10"
                          placeholder="Full Name"
                        />
                      </div>
                    </div>

                    {/* Username */}
                    <div>
                      <label htmlFor="username" className="sr-only">
                        Username
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <User className="h-5 w-5 text-neutral-400" />
                        </div>
                        <input
                          id="username"
                          name="username"
                          type="text"
                          required={!isLogin}
                          value={formData.username}
                          onChange={handleInputChange}
                          className="input-field pl-10"
                          placeholder="Username"
                        />
                      </div>
                    </div>

                    {/* Role */}
                    <div>
                      <label htmlFor="role" className="sr-only">
                        Role
                      </label>
                      <select
                        id="role"
                        name="role"
                        required={!isLogin}
                        value={formData.role}
                        onChange={handleInputChange}
                        className="input-field"
                      >
                        {roles.map((role) => (
                          <option key={role.value} value={role.value}>
                            {role.label}
                          </option>
                        ))}
                      </select>
                      {!isLogin && formData.role && (
                        <p className="mt-1 text-sm text-neutral-400">
                          {roles.find(r => r.value === formData.role)?.description}
                        </p>
                      )}
                    </div>

                    {/* Organization & Jurisdiction */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="organization" className="sr-only">
                          Organization
                        </label>
                        <input
                          id="organization"
                          name="organization"
                          type="text"
                          value={formData.organization}
                          onChange={handleInputChange}
                          className="input-field"
                          placeholder="Organization (Optional)"
                        />
                      </div>
                      <div>
                        <label htmlFor="jurisdiction" className="sr-only">
                          Jurisdiction
                        </label>
                        <input
                          id="jurisdiction"
                          name="jurisdiction"
                          type="text"
                          value={formData.jurisdiction}
                          onChange={handleInputChange}
                          className="input-field"
                          placeholder="Jurisdiction (Optional)"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Email */}
                <div>
                  <label htmlFor="email" className="sr-only">
                    Email address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-neutral-400" />
                    </div>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      className="input-field pl-10"
                      placeholder="Email address"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="password" className="sr-only">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-neutral-400" />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={formData.password}
                      onChange={handleInputChange}
                      className="input-field pl-10 pr-10"
                      placeholder="Password"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5 text-neutral-400" />
                      ) : (
                        <Eye className="h-5 w-5 text-neutral-400" />
                      )}
                    </button>
                  </div>
                </div>

                {!isLogin && (
                  <div>
                    <label htmlFor="confirmPassword" className="sr-only">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-neutral-400" />
                      </div>
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        required={!isLogin}
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        className="input-field pl-10"
                        placeholder="Confirm Password"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-500 hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="loading-spinner" />
                      <span>Processing...</span>
                    </div>
                  ) : (
                    isLogin ? 'Sign In' : 'Create Account'
                  )}
                </button>
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-primary-400 hover:text-primary-300 text-sm transition-colors duration-200"
                >
                  {isLogin 
                    ? "Don't have an account? Sign up" 
                    : "Already have an account? Sign in"
                  }
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  )
}