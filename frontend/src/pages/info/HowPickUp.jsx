import React from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, ArrowRight, Home } from 'lucide-react'
import '../../styles/InfoPage.css'

const HowPickUp = () => {
  const steps = [
    {
      heading: 'Pickup Notification',
      text: "You'll receive an email and SMS notification as soon as your device is ready for pickup. We'll let you know the exact time your repair was completed and when you can collect it."
    },
    {
      heading: 'Flexible Pickup Times',
      text: "You can pick up your device any time during our business hours (Mon-Sat, 8AM-6PM). If you can't make it during these times, let us know and we'll arrange something that works for you."
    },
    {
      heading: 'Device Demonstration',
      text: "When you arrive, our technician will demonstrate that your device is working perfectly. We'll show you all the repairs we performed and ensure you're satisfied with the work."
    },
    {
      heading: 'Testing in Your Presence',
      text: "We encourage you to test your device thoroughly before leaving. Make calls, test the camera, check the screen - whatever was repaired, we want you to verify it's working correctly."
    },
    {
      heading: 'Warranty Documentation',
      text: "You'll receive warranty documentation covering all repairs for 90 days. Keep this safe - it's your guarantee of quality work. The warranty covers both parts and labor."
    },
    {
      heading: 'Payment & Receipt',
      text: 'Pay the final amount (if any balance remains) and receive your detailed receipt. We accept cash, mobile money, and card payments. Your receipt includes a breakdown of all services performed.'
    },
    {
      heading: 'Post-Repair Support',
      text: 'If you have any questions or concerns after leaving, our support team is always available. We provide free post-repair consultations and are here to help if any issues arise.'
    }
  ]

  return (
    <div className="info-page">
      {/* Header */}
      <div className="info-header">
        <div className="info-header-container">
          <div className="info-header-content">
            <CheckCircle className="info-header-icon" />
            <h1 className="info-header-title">Step 4: Pick Up Your Device</h1>
            <p className="info-header-subtitle">
              Collect your fully repaired device and get back to using it immediately.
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
            <span className="breadcrumb-current">Step 4: Pick Up Your Device</span>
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

export default HowPickUp