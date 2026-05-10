import React from 'react'
import { Link } from 'react-router-dom'
import { Laptop, ArrowRight, CheckCircle, DollarSign } from 'lucide-react'
import '../../styles/RepairLaptops.css'

const RepairLaptops = () => {
  const services = [
    { 'name': 'Screen Replacement', 'desc': 'LCD, LED, and touch screen repairs', 'price': '149.99' },
    { 'name': 'Keyboard Replacement', 'desc': 'Individual keys or full keyboard', 'price': '79.99' },
    { 'name': 'Battery Replacement', 'desc': 'Genuine laptop batteries', 'price': '89.99' },
    { 'name': 'Hard Drive Upgrade', 'desc': 'HDD to SSD conversion and upgrades', 'price': '99.99' },
    { 'name': 'RAM Upgrade', 'desc': 'Memory expansion for better performance', 'price': '69.99' },
    { 'name': 'Virus Removal', 'desc': 'Complete malware and virus cleanup', 'price': '59.99' },
    { 'name': 'Data Recovery', 'desc': 'Recover lost or deleted files', 'price': '129.99' },
    { 'name': 'Motherboard Repair', 'desc': 'Component-level repairs', 'price': '179.99' }
  ]

  const features = [
    'Free system health check',
    'Professional cable management',
    'Operating system installation',
    'Network setup and configuration',
    'Performance optimization'
  ]

  return (
    <div className="repair-laptops-page">
      <div className="page-header">
        <div className="container">
          <div className="header-content">
            <Laptop className="header-icon" />
            <h1 className="page-title">Computer Repairs</h1>
            <p className="page-description">
              Professional laptop, desktop, and server repair services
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
            We service all laptop brands (Dell, HP, Lenovo, ASUS, Acer, MacBook) and desktop computers. Our services include hardware repairs, software troubleshooting, upgrades, and server maintenance.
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

export default RepairLaptops