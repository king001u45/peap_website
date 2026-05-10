import React from 'react'
import { Link } from 'react-router-dom'
import { MapPin, ArrowRight, Home } from 'lucide-react'
import '../../styles/InfoPage.css'

const HowDropOff = () => {
  const steps = [
    {
      heading: 'Backup Your Data',
      text: "Before bringing in your device, make sure to backup all important data. While we take every precaution to protect your data, it's always best to have a backup. For phones, use cloud backup services like iCloud or Google Drive."
    },
    {
      heading: 'Bring Your Booking Confirmation',
      text: 'Have your booking confirmation email or reference number ready. This helps us quickly locate your repair request and start working on your device immediately.'
    },
    {
      heading: 'Visit Our Repair Center',
      text: 'Come to our location during business hours (Mon-Sat, 8AM-6PM). Our address is in Kampala, Central Region, Uganda. Free parking is available for customers.'
    },
    {
      heading: 'Device Inspection',
      text: "Our technician will perform a quick inspection of your device in front of you. We'll verify the issues you reported and check for any additional problems. You'll receive a detailed diagnosis report."
    },
    {
      heading: 'Final Quote Confirmation',
      text: "If the initial diagnosis reveals any additional issues, we'll provide you with an updated quote. You can choose to proceed with all repairs or only the essential ones - it's completely up to you."
    },
    {
      heading: 'Sign Agreement & Leave Device',
      text: "Once you approve the quote, you'll sign a simple repair agreement. We'll give you a receipt with an estimated completion date. You can track your repair progress online using your account."
    }
  ]

  return (
    <div className="info-page">
      {/* Header */}
      <div className="info-header">
        <div className="info-header-container">
          <div className="info-header-content">
            <MapPin className="info-header-icon" />
            <h1 className="info-header-title">Step 2: Drop Off Your Device</h1>
            <p className="info-header-subtitle">
              Bring your device to our repair center following these simple steps.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="info-content">
        <div className="info-content-wrapper">
          {/* Navigation */}
          <nav className="info-breadcrumb" aria-label="Breadcrumb">
            <Link to="/" className="breadcrumb-link">
              <Home className="breadcrumb-icon" />
              Home
            </Link>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-text">How It Works</span>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-current">Step 2: Drop Off Your Device</span>
          </nav>

          {/* Steps */}
          <div className="info-cards-container">
            {steps.map((step, index) => (
              <div key={index} className="info-card">
                <div className="info-card-content">
                  <div className="step-badge">{index + 1}</div>
                  <div className="info-card-text">
                    <h2 className="info-card-title">{step.heading}</h2>
                    <p className="info-card-description">{step.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="info-cta">
            <div className="info-cta-content">
              <h2 className="info-cta-title">Ready to Get Started?</h2>
              <p className="info-cta-subtitle">
                Book your repair now and experience our professional service!
              </p>
              <div className="info-cta-buttons">
                <Link to="/repairs/new" className="cta-button-primary">
                  Book Repair Now
                  <ArrowRight className="cta-button-icon" />
                </Link>
                <Link to="/" className="cta-button-secondary">
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HowDropOff