import React from 'react'
import { Link } from 'react-router-dom'
import { Wrench, ArrowRight, Home } from 'lucide-react'
import '../../styles/InfoPage.css'

const HowWeFixIt = () => {
  const steps = [
    {
      heading: 'Professional Diagnosis',
      text: 'Our certified technicians begin with a comprehensive diagnostic using professional equipment. We test all functions and identify both obvious and hidden issues to ensure nothing is missed.'
    },
    {
      heading: 'Quality Parts Selection',
      text: 'We use only genuine or high-quality compatible parts. For phones and tablets, we source OEM (Original Equipment Manufacturer) parts whenever possible. For other devices, we ensure all replacement parts meet or exceed original specifications.'
    },
    {
      heading: 'Precise Repair Work',
      text: 'Our technicians have years of experience and specialized training. They use professional tools and follow strict quality control procedures. Every repair is performed in a clean, static-free environment.'
    },
    {
      heading: 'Component Testing',
      text: "After the repair, we test every component to ensure everything works perfectly. For screens, we check for dead pixels and touch responsiveness. For batteries, we verify charging and capacity. Nothing leaves our shop until it's 100% functional."
    },
    {
      heading: 'Quality Assurance',
      text: 'A second technician reviews the repair work to ensure it meets our quality standards. We run diagnostic software to verify all functions and stress-test repaired components.'
    },
    {
      heading: 'Final Cleaning & Packaging',
      text: "We clean your device inside and out, removing any dust or fingerprints. It's then carefully packaged and ready for pickup. We also update your repair status online so you know it's ready."
    }
  ]

  return (
    <div className="info-page">
      {/* Header */}
      <div className="info-header">
        <div className="info-header-container">
          <div className="info-header-content">
            <Wrench className="info-header-icon" />
            <h1 className="info-header-title">Step 3: We Fix It</h1>
            <p className="info-header-subtitle">
              Our expert technicians get to work on your device with precision and care.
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
            <span className="breadcrumb-current">Step 3: We Fix It</span>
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

export default HowWeFixIt