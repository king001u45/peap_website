import React from 'react'
import { Link } from 'react-router-dom'
import { Smartphone, ArrowRight, CheckCircle, DollarSign, Clock } from 'lucide-react'
import '../../styles/RepairMobiles.css'

const RepairMobiles = () => {
  const services = [
    { 'name': 'Screen Replacement', 'desc': 'Cracked or broken screens for all brands', 'price': '89.99' },
    { 'name': 'Battery Replacement', 'desc': 'Original and compatible batteries', 'price': '59.99' },
    { 'name': 'Charging Port Repair', 'desc': 'Fix loose or broken charging ports', 'price': '49.99' },
    { 'name': 'Water Damage Repair', 'desc': 'Complete diagnostic and cleaning service', 'price': '79.99' },
    { 'name': 'Camera Repair', 'desc': 'Front and rear camera replacements', 'price': '69.99' },
    { 'name': 'Speaker/Mic Repair', 'desc': 'Audio issues and replacements', 'price': '54.99' },
    { 'name': 'Software Issues', 'desc': 'OS updates, virus removal, data recovery', 'price': '44.99' },
    { 'name': 'Tablet Screen Repair', 'desc': 'iPad and Android tablet screens', 'price': '129.99' }
  ]

  const features = [
    'Same-day service available for most repairs',
    'Free diagnostic for all devices',
    'Data preservation guarantee',
    '90-day warranty on parts and labor',
    'Support for latest and older models'
  ]

  return (
    <div className="repair-mobiles-page">
      <div className="page-header">
        <div className="container">
          <div className="header-content">
            <Smartphone className="header-icon" />
            <h1 className="page-title">Mobile Device Repairs</h1>
            <p className="page-description">
              Expert repair services for smartphones and tablets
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
            We repair all major smartphone brands including iPhone, Samsung, Huawei, Xiaomi, OPPO, and more. We also specialize in tablet repairs for iPad and Android devices. Our technicians use genuine parts and provide warranty on all repairs.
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

export default RepairMobiles