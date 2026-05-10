import React from 'react'
import { Link } from 'react-router-dom'
import { Globe, ArrowRight, Home } from 'lucide-react'
import '../../styles/InfoPage.css'

const HowBookOnline = () => {
  const steps = [
    {
      heading: 'Create Your Account',
      text: "Sign up for a free account in less than a minute. All you need is your email address and a password. Once registered, you'll have access to track all your repairs in one place."
    },
    {
      heading: 'Describe Your Issue',
      text: "Tell us what's wrong with your device. Be as specific as possible - whether it's a cracked screen, battery issue, or something else. The more details you provide, the better we can prepare for your repair."
    },
    {
      heading: 'Upload Photos (Optional)',
      text: 'If possible, upload photos of the damage. This helps our technicians assess the issue beforehand and prepare any necessary parts, speeding up your repair time.'
    },
    {
      heading: 'Select Service Type',
      text: "Choose whether you want to drop off your device at our center or if you prefer our pickup service (available in select areas). We'll also ask for your preferred time slot."
    },
    {
      heading: 'Get Instant Estimate',
      text: "Based on your description, you'll receive an estimated repair cost and timeframe immediately. No hidden fees - what you see is what you pay (unless additional issues are found during diagnosis)."
    },
    {
      heading: 'Confirm Your Booking',
      text: "Review all details and confirm your booking. You'll receive a confirmation email with your repair reference number and all the information you need for the next steps."
    }
  ]

  return (
    <div className="info-page">
      {/* Header */}
      <div className="info-header">
        <div className="info-header-container">
          <div className="info-header-content">
            <Globe className="info-header-icon" />
            <h1 className="info-header-title">Step 1: Book Online</h1>
            <p className="info-header-subtitle">
              Getting started with your repair is easy! Our online booking system is available 24/7.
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
            <span className="breadcrumb-current">Step 1: Book Online</span>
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

export default HowBookOnline