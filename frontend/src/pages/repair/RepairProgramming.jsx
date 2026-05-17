import React from 'react'
import { Link } from 'react-router-dom'
import { Code, ArrowRight, CheckCircle } from 'lucide-react'
import { REPAIR_SERVICES } from '../../config/prices'
import ServicePrice from '../../components/repair/ServicePrice'
import '../../styles/RepairProgramming.css'

const RepairProgramming = () => {
  const services = REPAIR_SERVICES.programming

  const features = [
    'Free project consultation',
    'Code documentation included',
    'Educational support available',
    'Custom PCB manufacturing',
    'Long-term technical support'
  ]

  return (
    <div className="repair-programming-page">
      <div className="page-header">
        <div className="container">
          <div className="header-content">
            <Code className="header-icon" />
            <h1 className="page-title">Programming & Microcontroller Services</h1>
            <p className="page-description">
              Arduino, Raspberry Pi, firmware development, and embedded systems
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
            We provide programming services for hobbyists, students, and professionals. Whether you need help with Arduino projects, Raspberry Pi setups, or custom firmware development, our team has expertise in embedded systems and IoT.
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

export default RepairProgramming