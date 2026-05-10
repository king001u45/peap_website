import React from 'react'
import { Link } from 'react-router-dom'
import { Tv, ArrowRight, CheckCircle, DollarSign } from 'lucide-react'
import '../../styles/RepairTVs.css'

const RepairTVs = () => {
  const services = [
    { 'name': 'Screen Replacement', 'desc': 'All types of TV screens', 'price': '299.99' },
    { 'name': 'Backlight Repair', 'desc': 'LED backlight strip replacement', 'price': '149.99' },
    { 'name': 'Power Supply Repair', 'desc': 'Fix power board issues', 'price': '99.99' },
    { 'name': 'HDMI Port Repair', 'desc': 'Replace damaged ports', 'price': '79.99' },
    { 'name': 'Sound Issues', 'desc': 'Internal speaker repairs', 'price': '89.99' },
    { 'name': 'Smart TV Software', 'desc': 'Firmware updates and fixes', 'price': '59.99' },
    { 'name': 'Monitor Calibration', 'desc': 'Color and display settings', 'price': '69.99' },
    { 'name': 'Stand/Mount Repair', 'desc': 'Wall mount and stand fixes', 'price': '49.99' }
  ]

  const features = [
    'Free pickup and delivery service',
    'In-home diagnosis available',
    'Panel quality testing',
    'Color calibration service',
    'Extended warranty options'
  ]

  return (
    <div className="repair-tvs-page">
      <div className="page-header">
        <div className="container">
          <div className="header-content">
            <Tv className="header-icon" />
            <h1 className="page-title">TV & Display Repairs</h1>
            <p className="page-description">
              Expert repairs for LED, LCD, OLED, and monitor screens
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
            We repair all major TV brands (Samsung, LG, Sony, TCL, Hisense) and computer monitors. Our services cover LED, LCD, OLED, QLED, and plasma displays.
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

export default RepairTVs