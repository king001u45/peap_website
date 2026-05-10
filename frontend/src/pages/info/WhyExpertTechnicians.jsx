import React from 'react'
import { Link } from 'react-router-dom'
import { Award, ArrowRight, Home, CheckCircle } from 'lucide-react'
import '../../styles/InfoPage.css'

const WhyExpertTechnicians = () => {
  const features = [
    {
      title: 'Professional Certifications',
      description: 'All our technicians hold industry-recognized certifications including CompTIA A+, Apple Certified Mac Technician (ACMT), and Samsung Certified Technician credentials. They undergo regular training to stay current with the latest technologies.'
    },
    {
      title: 'Years of Experience',
      description: "Our team has collectively repaired over 10,000 devices. From the latest smartphones to vintage electronics, we've seen and fixed it all. This experience translates to faster, more accurate repairs."
    },
    {
      title: 'Specialized Training',
      description: "We invest in ongoing education for our team. Each technician specializes in specific device types - whether it's mobile devices, computers, audio equipment, or microcontroller programming - ensuring you get an expert who knows your device inside out."
    },
    {
      title: 'Component-Level Repairs',
      description: 'Unlike many repair shops that only replace parts, our technicians can perform micro-soldering and component-level repairs. This means we can often fix devices others would declare unrepairable, saving you money.'
    },
    {
      title: 'Quality Assurance Process',
      description: 'Every repair goes through a rigorous QA process. A second technician reviews the work, and we run comprehensive diagnostic tests to ensure everything functions perfectly before returning your device.'
    },
    {
      title: 'Continuous Improvement',
      description: 'We regularly review repair cases and learn from each experience. Our team participates in workshops and conferences to stay ahead of industry trends and emerging technologies.'
    }
  ]

  return (
    <div className="info-page">
      {/* Header */}
      <div className="info-header">
        <div className="info-header-container">
          <div className="info-header-content">
            <Award className="info-header-icon" />
            <h1 className="info-header-title">Certified Expert Technicians</h1>
            <p className="info-header-subtitle">
              Our team consists of highly trained, certified professionals with years of hands-on experience.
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
            <span className="breadcrumb-current">Certified Expert Technicians</span>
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

export default WhyExpertTechnicians