import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  FileText, 
  User, 
  Building, 
  Scale, 
  AlertTriangle,
  Upload,
  ArrowRight,
  Check
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { useAuthStore } from '../../stores/authStore'

export default function CaseFiling() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    case_type: '',
    title: '',
    description: '',
    priority: 'normal',
    jurisdiction: '',
    district: '',
    police_station: '',
    court_name: '',
    dispute_amount: '',
    dispute_category: '',
    crime_type: '',
    sections_of_law: '',
    
    // Parties
    complainants: [{ name: '', email: '', phone: '', address: '' }],
    respondents: [{ name: '', email: '', phone: '', address: '' }],
    accused: [{ name: '', email: '', phone: '', address: '' }],
    victims: [{ name: '', email: '', phone: '', address: '' }],
    witnesses: [{ name: '', email: '', phone: '', address: '' }],
  })

  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      setUploadedFiles(prev => [...prev, ...acceptedFiles])
    },
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc', '.docx'],
      'text/plain': ['.txt']
    }
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handlePartyChange = (partyType: string, index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [partyType]: prev[partyType as keyof typeof prev].map((party: any, i: number) => 
        i === index ? { ...party, [field]: value } : party
      )
    }))
  }

  const addParty = (partyType: string) => {
    setFormData(prev => ({
      ...prev,
      [partyType]: [...prev[partyType as keyof typeof prev], { name: '', email: '', phone: '', address: '' }]
    }))
  }

  const removeParty = (partyType: string, index: number) => {
    setFormData(prev => ({
      ...prev,
      [partyType]: prev[partyType as keyof typeof prev].filter((_: any, i: number) => i !== index)
    }))
  }

  const handleSubmit = async () => {
    if (!formData.case_type || !formData.title || !formData.description) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsLoading(true)
    try {
      const caseData = {
        case_type: formData.case_type,
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        jurisdiction: formData.jurisdiction,
        district: formData.district,
        police_station: formData.police_station,
        court_name: formData.court_name,
        dispute_amount: formData.dispute_amount ? parseFloat(formData.dispute_amount) : undefined,
        dispute_category: formData.dispute_category,
        crime_type: formData.crime_type,
        sections_of_law: formData.sections_of_law ? formData.sections_of_law.split(',').map(s => s.trim()) : undefined,
        
        // Filter out empty parties
        complainants: formData.complainants.filter(p => p.name),
        respondents: formData.respondents.filter(p => p.name),
        accused: formData.accused.filter(p => p.name),
        victims: formData.victims.filter(p => p.name),
        witnesses: formData.witnesses.filter(p => p.name),
      }

      const response = await api.post('/cases', caseData)
      
      // Upload files if any
      if (uploadedFiles.length > 0) {
        for (const file of uploadedFiles) {
          const formData_ = new FormData()
          formData_.append('file', file)
          formData_.append('evidence_type', 'initial_evidence')
          
          await api.post(`/cases/${response.data.case_id}/evidence`, formData_, {
            headers: { 'Content-Type': 'multipart/form-data' }
          })
        }
      }

      toast.success('Case created successfully!')
      navigate(`/cases/${response.data.case_id}`)
    } catch (error: any) {
      console.error('Case creation failed:', error)
      toast.error(error.response?.data?.detail || 'Failed to create case')
    } finally {
      setIsLoading(false)
    }
  }

  const canProceedToStep2 = () => {
    return formData.case_type && formData.title && formData.description && formData.jurisdiction
  }

  const canProceedToStep3 = () => {
    const requiredParties = formData.case_type === 'criminal' 
      ? ['accused', 'victims'] 
      : ['complainants', 'respondents']
    
    return requiredParties.every(partyType => 
      formData[partyType as keyof typeof formData].some((party: any) => party.name)
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-neutral-100">File New Case</h1>
        <p className="text-neutral-400 mt-2">
          Create a new criminal or civil case in the justice ecosystem
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center space-x-4">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              currentStep >= step 
                ? 'bg-primary-500 text-white' 
                : 'bg-neutral-800 text-neutral-400'
            }`}>
              {currentStep > step ? <Check className="h-5 w-5" /> : step}
            </div>
            {step < 3 && (
              <div className={`w-12 h-0.5 mx-2 ${
                currentStep > step ? 'bg-primary-500' : 'bg-neutral-800'
              }`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Basic Information */}
      {currentStep === 1 && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div className="card">
            <h2 className="text-xl font-semibold text-neutral-100 mb-6">Basic Case Information</h2>
            
            {/* Case Type Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-neutral-300 mb-3">
                Case Type *
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div
                  onClick={() => setFormData({...formData, case_type: 'criminal'})}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    formData.case_type === 'criminal'
                      ? 'border-error-500 bg-error-500/10'
                      : 'border-neutral-700 hover:border-neutral-600'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className={`h-6 w-6 ${
                      formData.case_type === 'criminal' ? 'text-error-500' : 'text-neutral-400'
                    }`} />
                    <div>
                      <h3 className="font-medium text-neutral-100">Criminal Case</h3>
                      <p className="text-sm text-neutral-400">Police investigation and court proceedings</p>
                    </div>
                  </div>
                </div>
                
                <div
                  onClick={() => setFormData({...formData, case_type: 'civil'})}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    formData.case_type === 'civil'
                      ? 'border-info-500 bg-info-500/10'
                      : 'border-neutral-700 hover:border-neutral-600'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Scale className={`h-6 w-6 ${
                      formData.case_type === 'civil' ? 'text-info-500' : 'text-neutral-400'
                    }`} />
                    <div>
                      <h3 className="font-medium text-neutral-100">Civil Dispute</h3>
                      <p className="text-sm text-neutral-400">Contract, property, and commercial disputes</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Case Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Case Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Brief description of the case"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Priority
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="input-field"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                Case Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                className="input-field"
                placeholder="Detailed description of the incident or dispute"
                required
              />
            </div>

            {/* Location/Jurisdiction */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Jurisdiction *
                </label>
                <input
                  type="text"
                  name="jurisdiction"
                  value={formData.jurisdiction}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="State/Country"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  District
                </label>
                <input
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="District"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  {formData.case_type === 'criminal' ? 'Police Station' : 'Court Name'}
                </label>
                <input
                  type="text"
                  name={formData.case_type === 'criminal' ? 'police_station' : 'court_name'}
                  value={formData.case_type === 'criminal' ? formData.police_station : formData.court_name}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder={formData.case_type === 'criminal' ? 'Police Station' : 'Court Name'}
                />
              </div>
            </div>

            {/* Type-specific fields */}
            {formData.case_type === 'civil' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">
                    Dispute Category
                  </label>
                  <select
                    name="dispute_category"
                    value={formData.dispute_category}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="">Select category</option>
                    <option value="contract">Contract Dispute</option>
                    <option value="property">Property Dispute</option>
                    <option value="family">Family Law</option>
                    <option value="business">Business Dispute</option>
                    <option value="consumer">Consumer Protection</option>
                    <option value="employment">Employment Dispute</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">
                    Dispute Amount (USD)
                  </label>
                  <input
                    type="number"
                    name="dispute_amount"
                    value={formData.dispute_amount}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="0.00"
                  />
                </div>
              </div>
            )}

            {formData.case_type === 'criminal' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">
                    Crime Type
                  </label>
                  <input
                    type="text"
                    name="crime_type"
                    value={formData.crime_type}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="e.g., Theft, Fraud, Assault"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">
                    Sections of Law
                  </label>
                  <input
                    type="text"
                    name="sections_of_law"
                    value={formData.sections_of_law}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="IPC sections (comma separated)"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                onClick={() => setCurrentStep(2)}
                disabled={!canProceedToStep2()}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Step 2: Parties Information */}
      {currentStep === 2 && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div className="card">
            <h2 className="text-xl font-semibold text-neutral-100 mb-6">Parties Involved</h2>
            
            {/* Required Parties */}
            <div className="space-y-8">
              {formData.case_type === 'criminal' ? (
                <>
                  {/* Accused */}
                  <PartySection
                    title="Accused *"
                    description="Person(s) accused of the crime"
                    parties={formData.accused}
                    onChange={(index, field, value) => handlePartyChange('accused', index, field, value)}
                    onAdd={() => addParty('accused')}
                    onRemove={(index) => removeParty('accused', index)}
                  />
                  
                  {/* Victims */}
                  <PartySection
                    title="Victims *"
                    description="Person(s) affected by the crime"
                    parties={formData.victims}
                    onChange={(index, field, value) => handlePartyChange('victims', index, field, value)}
                    onAdd={() => addParty('victims')}
                    onRemove={(index) => removeParty('victims', index)}
                  />
                </>
              ) : (
                <>
                  {/* Complainants */}
                  <PartySection
                    title="Complainants *"
                    description="Person(s) filing the complaint"
                    parties={formData.complainants}
                    onChange={(index, field, value) => handlePartyChange('complainants', index, field, value)}
                    onAdd={() => addParty('complainants')}
                    onRemove={(index) => removeParty('complainants', index)}
                  />
                  
                  {/* Respondents */}
                  <PartySection
                    title="Respondents *"
                    description="Person(s) against whom complaint is filed"
                    parties={formData.respondents}
                    onChange={(index, field, value) => handlePartyChange('respondents', index, field, value)}
                    onAdd={() => addParty('respondents')}
                    onRemove={(index) => removeParty('respondents', index)}
                  />
                </>
              )}
              
              {/* Optional: Witnesses */}
              <PartySection
                title="Witnesses"
                description="Person(s) who witnessed the incident (optional)"
                parties={formData.witnesses}
                onChange={(index, field, value) => handlePartyChange('witnesses', index, field, value)}
                onAdd={() => addParty('witnesses')}
                onRemove={(index) => removeParty('witnesses', index)}
                isOptional={true}
              />
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setCurrentStep(1)}
                className="btn-secondary"
              >
                Back
              </button>
              <button
                onClick={() => setCurrentStep(3)}
                disabled={!canProceedToStep3()}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Step 3: Evidence Upload */}
      {currentStep === 3 && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div className="card">
            <h2 className="text-xl font-semibold text-neutral-100 mb-6">Evidence Upload</h2>
            <p className="text-neutral-400 mb-6">
              Upload supporting documents, images, or files related to your case. This helps AI analysis and provides blockchain-verified evidence.
            </p>
            
            {/* Upload Zone */}
            <div
              {...getRootProps()}
              className={`upload-zone ${isDragActive ? 'drag-over' : ''}`}
            >
              <input {...getInputProps()} />
              <Upload className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-neutral-100 mb-2">
                {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
              </p>
              <p className="text-neutral-400 mb-4">
                or click to browse files
              </p>
              <p className="text-sm text-neutral-500">
                Supports: Images (PNG, JPG), Documents (PDF, DOC), Text files
              </p>
            </div>

            {/* Uploaded Files */}
            {uploadedFiles.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-medium text-neutral-100 mb-4">Uploaded Files</h3>
                <div className="space-y-2">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-neutral-800 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-5 w-5 text-primary-500" />
                        <div>
                          <p className="text-sm text-neutral-100">{file.name}</p>
                          <p className="text-xs text-neutral-400">
                            {(file.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setUploadedFiles(prev => prev.filter((_, i) => i !== index))}
                        className="text-error-500 hover:text-error-400"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-between mt-8">
              <button
                onClick={() => setCurrentStep(2)}
                className="btn-secondary"
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="loading-spinner" />
                    <span>Creating Case...</span>
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Create Case</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

// Party Section Component
interface PartySectionProps {
  title: string
  description: string
  parties: Array<{ name: string; email: string; phone: string; address: string }>
  onChange: (index: number, field: string, value: string) => void
  onAdd: () => void
  onRemove: (index: number) => void
  isOptional?: boolean
}

function PartySection({ title, description, parties, onChange, onAdd, onRemove, isOptional = false }: PartySectionProps) {
  return (
    <div>
      <div className="flex-between mb-4">
        <div>
          <h3 className="text-lg font-medium text-neutral-100">{title}</h3>
          <p className="text-sm text-neutral-400">{description}</p>
        </div>
        <button
          onClick={onAdd}
          className="btn-secondary text-sm px-3 py-1"
        >
          Add {title.slice(0, -1)}
        </button>
      </div>
      
      <div className="space-y-4">
        {parties.map((party, index) => (
          <div key={index} className="p-4 bg-neutral-800 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1">
                  Name {!isOptional && '*'}
                </label>
                <input
                  type="text"
                  value={party.name}
                  onChange={(e) => onChange(index, 'name', e.target.value)}
                  className="input-field"
                  placeholder="Full name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={party.email}
                  onChange={(e) => onChange(index, 'email', e.target.value)}
                  className="input-field"
                  placeholder="email@example.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={party.phone}
                  onChange={(e) => onChange(index, 'phone', e.target.value)}
                  className="input-field"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1">
                  Address
                </label>
                <input
                  type="text"
                  value={party.address}
                  onChange={(e) => onChange(index, 'address', e.target.value)}
                  className="input-field"
                  placeholder="Street address"
                />
              </div>
            </div>
            
            {parties.length > 1 && (
              <div className="mt-3 flex justify-end">
                <button
                  onClick={() => onRemove(index)}
                  className="text-error-500 hover:text-error-400 text-sm"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}