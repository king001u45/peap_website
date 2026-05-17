import React from 'react'
import { Link } from 'react-router-dom'
import { Fan, ArrowRight, CheckCircle } from 'lucide-react'
import { REPAIR_SERVICES } from '../../config/prices'
import ServicePrice from '../../components/repair/ServicePrice'
import '../../styles/RepairFans.css'

const RepairFans = () => {
  const services = REPAIR_SERVICES.fans

  const features = [
    'Safety inspection included',
    'Energy efficiency advice',
    'Replacement parts inventory',
    'Quick turnaround time',
    'Affordable pricing'
  ]

  return (
    <div className="repair-fans-page">
      <div className="page-header">
        <div className="container">
          <div className="header-content">
            <Fan className="header-icon" />
            <h1 className="page-title">Home Appliance Repairs</h1>
            <p className="page-description">
              Repair services for fans, small electronics, and appliances
            </p>
            <div className="header-actions">
              <Link to="/repairs/new" className="btn btn-primary">
                Book Repair Now
              </Link>
              <Link to="/contact" className="btn btn-secondary">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container content-section">
        <div className="section-header">
          <h2 className="section-title">Our Services</h2>
          <p className="section-description">
            We repair a wide range of home appliances and small electronics. Our electricians are certified and ensure all repairs meet safety standards.
          </p>
        </div>

        <div className="services-grid">
          {services.map((service, index) => (
            <div key={index} className="service-card">
              <h3 className="service-title">{service.name}</h3>
              <p className="service-desc">{service.desc}</p>
              <div className="service-footer">
                <div className="service-price">
                  <ServicePrice priceUgx={service.priceUgx} />
                </div>
                <Link to="/repairs/new" state={{ service }} className="service-book-link">
                  Book Now
                  <ArrowRight className="icon-xs" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="info-card">
          <h2 className="card-title">Why Choose Us?</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-item">
                <CheckCircle className="feature-icon" />
                <span className="feature-text">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="cta-section">
          <h2 className="cta-title">Ready to Get Started?</h2>
          <p className="cta-text">
            Book your repair appointment today or contact us for a free quote!
          </p>
          <div className="cta-buttons">
            <Link to="/repairs/new" className="btn btn-primary">
              Book Now
            </Link>
            <Link to="/services" className="btn btn-secondary">
              View All Services
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RepairFans