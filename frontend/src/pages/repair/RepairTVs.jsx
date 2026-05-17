import React from 'react'
import { Link } from 'react-router-dom'
import { Tv, ArrowRight, CheckCircle } from 'lucide-react'
import { REPAIR_SERVICES } from '../../config/prices'
import ServicePrice from '../../components/repair/ServicePrice'
import '../../styles/RepairTVs.css'

const RepairTVs = () => {
  const services = REPAIR_SERVICES.tvs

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

export default RepairTVs