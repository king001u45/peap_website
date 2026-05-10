import React from 'react'
import { Link } from 'react-router-dom'
import { Shield, ArrowRight, Home, CheckCircle } from 'lucide-react'
import '../../styles/InfoPage.css'

const WhyWarranty = () => {
  const features = [
    {
      title: 'Full Coverage',
      description: "Our 90-day warranty covers both parts and labor. If a repaired component fails within the warranty period, we'll fix it again at no additional cost. This includes all replacement parts we installed during your original repair."
    },
    {
      title: 'No Hidden Conditions',
      description: 'Our warranty is straightforward with no confusing terms or hidden conditions. If we repaired it and it breaks within 90 days due to the repair or part failure (not new damage), we cover it. Simple as that.'
    },
    {
      title: 'Quality Parts Guarantee',
      description: "We use only high-quality parts that meet or exceed OEM specifications. Our suppliers provide warranties on their parts, which we pass on to you with additional coverage. You're getting the best parts available."
    },
    {
      title: 'Priority Warranty Service',
      description: "Warranty repairs get priority handling. If you have an issue covered by warranty, bring your device in and we'll address it immediately - often the same day. No appointment necessary for warranty work."
    },
    {
      title: 'Extended Warranty Options',
      description: 'Need longer coverage? We offer extended warranty plans up to 1 year for an additional fee. This is perfect for expensive repairs or if you want extra peace of mind for your device.'
    },
    {
      title: 'Transparent Documentation',
      description: "You'll receive detailed warranty documentation with your receipt. It clearly states what's covered, for how long, and how to claim warranty service. Keep it safe - it's your proof of quality work."
    },
    {
      title: 'Customer Satisfaction Guarantee',
      description: "Beyond the warranty, we guarantee your satisfaction. If you're not happy with our repair work for any reason, let us know within the first week and we'll make it right. Your satisfaction is our priority."
    }
  ]

  return (
    <div className="info-page">
      {/* Header */}
      <div className="info-header">
        <div className="info-header-container">
          <div className="info-header-content">
            <Shield className="info-header-icon" />
            <h1 className="info-header-title">Comprehensive 90-Day Warranty</h1>
            <p className="info-header-subtitle">
              We stand behind our work with one of the industry's best warranty programs.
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
            <span className="breadcrumb-current">Comprehensive 90-Day Warranty</span>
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

export default WhyWarranty