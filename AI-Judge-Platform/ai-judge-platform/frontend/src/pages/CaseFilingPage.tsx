import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X } from 'lucide-react';
import { caseAPI } from '../api';
import { CaseCreate } from '../types';

const CaseFilingPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [formData, setFormData] = useState<CaseCreate>({
    category: 'Contract',
    claimant_name: '',
    claimant_email: '',
    respondent_name: '',
    respondent_email: '',
    description: '',
    dispute_amount: 0,
  });

  const categories = [
    'Contract',
    'E-commerce',
    'Property',
    'Family',
    'Business',
    'Fraud',
    'Cross-border'
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'dispute_amount' ? parseFloat(value) || 0 : value
    }));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setUploadedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Create case
      const newCase = await caseAPI.createCase(formData);

      // Upload evidence files
      for (const file of uploadedFiles) {
        await caseAPI.uploadEvidence(newCase.id, file);
      }

      // Navigate to case detail
      navigate(`/case/${newCase.id}`);
    } catch (error) {
      console.error('Failed to create case:', error);
      alert('Failed to create case. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-xxl">
      <div className="max-w-4xl mx-auto px-xxl">
        <h1 className="text-h1 mb-md">File a New Case</h1>
        <p className="text-body text-neutral-600 mb-xl">
          Provide details about your dispute and upload relevant evidence. Our AI will analyze your case and provide a fair judgment.
        </p>

        <form onSubmit={handleSubmit} className="bg-neutral-100 p-xl rounded-md shadow-md">
          {/* Category */}
          <div className="mb-lg">
            <label className="block text-ui mb-sm">Dispute Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="input-field w-full"
              required
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Claimant Details */}
          <div className="mb-lg">
            <h3 className="text-h3 mb-md">Claimant Information</h3>
            <div className="grid grid-cols-2 gap-md">
              <div>
                <label className="block text-ui mb-sm">Full Name *</label>
                <input
                  type="text"
                  name="claimant_name"
                  value={formData.claimant_name}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-ui mb-sm">Email Address *</label>
                <input
                  type="email"
                  name="claimant_email"
                  value={formData.claimant_email}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  required
                />
              </div>
            </div>
          </div>

          {/* Respondent Details */}
          <div className="mb-lg">
            <h3 className="text-h3 mb-md">Respondent Information</h3>
            <div className="grid grid-cols-2 gap-md">
              <div>
                <label className="block text-ui mb-sm">Full Name *</label>
                <input
                  type="text"
                  name="respondent_name"
                  value={formData.respondent_name}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-ui mb-sm">Email Address *</label>
                <input
                  type="email"
                  name="respondent_email"
                  value={formData.respondent_email}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  required
                />
              </div>
            </div>
          </div>

          {/* Dispute Details */}
          <div className="mb-lg">
            <label className="block text-ui mb-sm">Dispute Amount (USD) *</label>
            <input
              type="number"
              name="dispute_amount"
              value={formData.dispute_amount}
              onChange={handleInputChange}
              className="input-field w-full"
              min="0"
              step="0.01"
              required
            />
          </div>

          <div className="mb-lg">
            <label className="block text-ui mb-sm">Case Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className="textarea-field w-full"
              rows={6}
              placeholder="Describe your dispute in detail. Include relevant dates, agreements, and what went wrong..."
              required
            />
          </div>

          {/* Evidence Upload */}
          <div className="mb-lg">
            <label className="block text-ui mb-sm">Upload Evidence</label>
            <div className="border-2 border-dashed border-neutral-400 rounded-md p-xl text-center">
              <Upload className="w-12 h-12 text-neutral-600 mx-auto mb-md" />
              <p className="text-body text-neutral-600 mb-md">
                Upload contracts, screenshots, chat logs, receipts, or other evidence
              </p>
              <input
                type="file"
                multiple
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="btn-secondary cursor-pointer">
                Select Files
              </label>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="mt-md space-y-sm">
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-neutral-50 p-sm rounded-md">
                    <span className="text-body">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="text-error hover:text-error/80"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex gap-md">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1"
            >
              {loading ? 'Filing Case...' : 'File Case'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CaseFilingPage;
