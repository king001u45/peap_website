import React, { useState } from 'react'
import '../styles/NewRepair.css'
import { useForm } from 'react-hook-form'
import { useNavigate, useLocation } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Wrench, Upload, X } from 'lucide-react'
import { repairsAPI } from '../services/api'

// These match what the API accepts for device_type
const DEVICE_TYPES = [
  { value: 'phone',   label: 'Phone / Smartphone' },
  { value: 'laptop',  label: 'Laptop / PC' },
  { value: 'tablet',  label: 'Tablet' },
  { value: 'console', label: 'Gaming Console' },
  { value: 'other',   label: 'Other' },
]

const NewRepair = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const preSelectedService = location.state?.service
  const [images, setImages] = useState([])

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { device_type: preSelectedService?.device_type || '' },
  })

  const createRepairMutation = useMutation({
    mutationFn: async (data) => {
      // 1. Create the repair
      const res = await repairsAPI.create(data)
      const repairId = res.data.id

      // 2. Upload any attached photos
      if (images.length > 0) {
        const uploads = await Promise.allSettled(
          images.map((img) =>
            repairsAPI.uploadFile(repairId, img.file, 'device_photo', 'Device photo')
          )
        )
        const failed = uploads.filter((u) => u.status === 'rejected').length
        if (failed > 0) {
          toast.error(`${failed} photo(s) could not be uploaded. You can add them from the repair page.`)
        }
      }
      return res
    },
    onSuccess: (res) => {
      toast.success('Repair request submitted!')
      navigate(`/repairs/${res.data.id}`)
    },
    onError: (error) => {
      const data = error.response?.data
      const msg = data?.detail || Object.values(data || {})[0]?.[0] || 'Failed to create repair request'
      toast.error(typeof msg === 'string' ? msg : 'Failed to create repair request')
    },
  })

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files)
    if (images.length + files.length > 5) {
      toast.error('Maximum 5 images allowed')
      return
    }
    const newImages = files.map((file) => ({ file, preview: URL.createObjectURL(file) }))
    setImages((prev) => [...prev, ...newImages])
  }

  const removeImage = (index) => {
    const next = [...images]
    URL.revokeObjectURL(next[index].preview)
    next.splice(index, 1)
    setImages(next)
  }

  const onSubmit = (data) => {
    // Remove empty optional fields so API doesn't get empty strings
    const cleaned = Object.fromEntries(
      Object.entries(data).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    )
    createRepairMutation.mutate(cleaned)
  }

  return (
    <div className="new-repair-page">
      <div className="container">
        <div className="new-repair-container">
          <div className="page-header">
            <div className="header-content">
              <div className="header-icon"><Wrench className="icon-md" /></div>
              <div>
                <h1 className="header-title">New Repair Request</h1>
                <p className="header-subtitle">Fill in the details about your device</p>
              </div>
            </div>
            {preSelectedService && (
              <div className="service-notice">
                <p className="service-notice-title">Service: <span>{preSelectedService.name}</span></p>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="repair-form">
            {/* Device type */}
            <div className="form-group">
              <label className="form-label">Device Type <span className="required">*</span></label>
              <select {...register('device_type', { required: 'Device type is required' })} className="form-select">
                <option value="">Select device type</option>
                {DEVICE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
              {errors.device_type && <p className="form-error">{errors.device_type.message}</p>}
            </div>

            {/* Brand / Model */}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Brand</label>
                <input
                  type="text"
                  {...register('device_brand')}
                  placeholder="e.g., Apple, Samsung"
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Model</label>
                <input
                  type="text"
                  {...register('device_model')}
                  placeholder="e.g., iPhone 14, Galaxy S21"
                  className="form-input"
                />
              </div>
            </div>

            {/* Serial number */}
            <div className="form-group">
              <label className="form-label">Serial Number (optional)</label>
              <input
                type="text"
                {...register('serial_number')}
                placeholder="Device serial number"
                className="form-input"
              />
            </div>

            {/* Issue description */}
            <div className="form-group">
              <label className="form-label">Issue Description <span className="required">*</span></label>
              <textarea
                {...register('issue_description', {
                  required: 'Please describe the issue',
                  minLength: { value: 10, message: 'Please provide more detail (min 10 characters)' },
                })}
                rows="5"
                placeholder="Describe the problem in detail..."
                className="form-textarea"
              />
              {errors.issue_description && <p className="form-error">{errors.issue_description.message}</p>}
              <p className="form-help">More detail helps us assign the right technician faster.</p>
            </div>

            {/* Estimated completion */}
            <div className="form-group">
              <label className="form-label">Requested Completion Date (optional)</label>
              <input
                type="date"
                {...register('estimated_completion')}
                className="form-input"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            {/* Photos */}
            <div className="form-group">
              <label className="form-label">Device Photos (optional)</label>
              <div className="upload-area">
                <div className="upload-content">
                  <Upload className="upload-icon" />
                  <div className="upload-label">
                    <label>
                      <span className="upload-text">Upload photos</span>
                      <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="upload-input" />
                    </label>
                  </div>
                  <p className="upload-hint">PNG, JPG up to 10 MB each (max 5 images)</p>
                </div>
                {images.length > 0 && (
                  <div className="image-previews">
                    {images.map((image, index) => (
                      <div key={index} className="image-preview">
                        <img src={image.preview} alt={`Preview ${index + 1}`} />
                        <button type="button" onClick={() => removeImage(index)} className="remove-image-btn">
                          <X className="icon-xs" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="terms-box">
              <h3 className="terms-title">Before Submitting:</h3>
              <ul className="terms-list">
                <li>Our system will auto-assign a suitable technician</li>
                <li>You'll be notified when a technician is assigned</li>
                <li>You'll receive a cost estimate before any work begins</li>
                <li>All repairs come with a 90-day warranty</li>
              </ul>
            </div>

            <div className="form-actions">
              <button type="button" onClick={() => navigate(-1)} className="cancel-btn">Cancel</button>
              <button type="submit" disabled={createRepairMutation.isPending} className="submit-btn">
                {createRepairMutation.isPending ? (
                  <span className="submit-loading">
                    <svg className="submit-spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="submit-spinner-circle" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="submit-spinner-path" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Submitting...
                  </span>
                ) : 'Submit Repair Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default NewRepair
