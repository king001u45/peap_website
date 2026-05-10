import React from 'react'
import { Link } from 'react-router-dom'
import { Fan, ArrowRight, CheckCircle, DollarSign, Clock } from 'lucide-react'
import '../../styles/RepairFans.css'

const RepairFans = () => {
  const services = [
    { 'name': 'Fan Motor Replacement', 'desc': 'Ceiling and standing fans', 'price': '49.99' },
    { 'name': 'Regulator Repair', 'desc': 'Speed control and regulators', 'price': '29.99' },
    { 'name': 'Capacitor Replacement', 'desc': 'Fix starting issues', 'price': '24.99' },
    { 'name': 'Blade Balancing', 'desc': 'Reduce noise and wobble', 'price': '34.99' },
    { 'name': 'Small Appliance Repair', 'desc': 'Irons, kettles, blenders', 'price': '39.99' },
    { 'name': 'Wiring Repair', 'desc': 'Electrical safety checks', 'price': '44.99' },
    { 'name': 'Remote Control Repair', 'desc': 'Universal remote programming', 'price': '29.99' },
    { 'name': 'Power Tool Repair', 'desc': 'Drills, saws, and more', 'price': '59.99' }
  ]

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
                  <DollarSign className="icon-sm" />
                  <span>{service.price}</span>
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