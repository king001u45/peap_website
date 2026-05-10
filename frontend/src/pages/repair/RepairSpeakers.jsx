import React from 'react'
import { Link } from 'react-router-dom'
import { Speaker, ArrowRight, CheckCircle, DollarSign } from 'lucide-react'
import '../../styles/RepairSpeakers.css'

const RepairSpeakers = () => {
  const services = [
    { 'name': 'Speaker Reconing', 'desc': 'Repair blown woofers and speakers', 'price': '79.99' },
    { 'name': 'Amplifier Repair', 'desc': 'Fix power and audio amplifiers', 'price': '99.99' },
    { 'name': 'Headphone Jack Repair', 'desc': 'Replace broken audio jacks', 'price': '39.99' },
    { 'name': 'Bluetooth Module', 'desc': 'Wireless connectivity repairs', 'price': '59.99' },
    { 'name': 'Cable Replacement', 'desc': 'Audio and power cable repairs', 'price': '29.99' },
    { 'name': 'Volume Control Repair', 'desc': 'Fix potentiometers and controls', 'price': '44.99' },
    { 'name': 'Sound System Setup', 'desc': 'Installation and calibration', 'price': '89.99' },
    { 'name': 'Microphone Repair', 'desc': 'Studio and device mic repairs', 'price': '49.99' }
  ]

  const features = [
    'Professional audio testing',
    'Custom cable manufacturing',
    'Speaker impedance matching',
    'Acoustic consultation',
    'Vintage audio restoration'
  ]

  return (
    <div className="repair-speakers-page">
      <div className="page-header">
        <div className="container">
          <div className="header-content">
            <Speaker className="header-icon" />
            <h1 className="page-title">Audio Device Repairs</h1>
            <p className="page-description">
              Speaker, headphone, and sound system repair services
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
            We repair all types of audio equipment including home theater systems, studio monitors, Bluetooth speakers, headphones, and professional audio gear.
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

export default RepairSpeakers