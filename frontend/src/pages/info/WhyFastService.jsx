import React from 'react'
import { Link } from 'react-router-dom'
import { Clock, ArrowRight, Home, CheckCircle } from 'lucide-react'
import '../../styles/InfoPage.css'

const WhyFastService = () => {
  const features = [
    {
      title: '24-48 Hour Turnaround',
      description: 'Most repairs are completed within 24-48 hours. For simple fixes like screen replacements or battery changes, we often finish the same day. We value your time and work efficiently to get your device back to you quickly.'
    },
    {
      title: 'Express Service Available',
      description: "Need your device urgently? Our express service can handle most repairs within 2-4 hours for an additional fee. Perfect for business professionals who can't afford to be without their devices."
    },
    {
      title: 'Real-Time Updates',
      description: "Track your repair progress in real-time through your account. You'll receive notifications at each stage: device received, diagnosis complete, repair in progress, and ready for pickup. No more wondering about your device status."
    },
    {
      title: 'Efficient Diagnosis',
      description: 'Our experienced technicians can quickly identify issues using advanced diagnostic tools. What might take others days, we accomplish in hours, thanks to our systematic approach and specialized equipment.'
    },
    {
      title: 'Parts Inventory',
      description: 'We maintain a large inventory of common replacement parts for popular devices. This means no waiting for parts to arrive - we have what you need in stock and ready to install.'
    },
    {
      title: 'Streamlined Process',
      description: 'Our optimized workflow ensures smooth handling from booking to pickup. Online booking, automated updates, and organized systems mean minimal delays and maximum efficiency.'
    }
  ]

  return (
    <div className="info-page">
      {/* Header */}
      <div className="info-header">
        <div className="info-header-container">
          <div className="info-header-content">
            <Clock className="info-header-icon" />
            <h1 className="info-header-title">Lightning-Fast Repair Service</h1>
            <p className="info-header-subtitle">
              We understand your device is essential. That's why we prioritize speed without compromising quality.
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
            <span className="breadcrumb-text">Why Choose Us</span>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-current">Lightning-Fast Repair Service</span>
          </nav>

          {/* Features */}
          <div className="info-cards-container">
            {features.map((feature, index) => (
              <div key={index} className="info-card">
                <div className="info-card-content">
                  <CheckCircle className="feature-icon" />
                  <div className="info-card-text">
                    <h2 className="info-card-title">{feature.title}</h2>
                    <p className="info-card-description">{feature.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="info-cta">
            <div className="info-cta-content">
              <h2 className="info-cta-title">Experience the Difference</h2>
              <p className="info-cta-subtitle">
                See why thousands of customers trust us with their device repairs!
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

export default WhyFastService