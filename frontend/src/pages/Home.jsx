import React from 'react'
import '../styles/Home.css'
import { Link } from 'react-router-dom'
import {
  Wrench, Smartphone, Laptop, Clock, Award, Shield,
  Speaker, Fan, Tv, Code, CheckCircle, ArrowRight
} from 'lucide-react'

const Home = () => {
  const features = [
    {
      icon: <Clock className="icon-md" />,
      title: 'Fast Service',
      description: 'Most repairs completed within 24-48 hours',
      link: '/why-choose-us/fast-service'
    },
    {
      icon: <Award className="icon-md" />,
      title: 'Expert Technicians',
      description: 'Certified professionals with years of experience',
      link: '/why-choose-us/expert-technicians'
    },
    {
      icon: <Shield className="icon-md" />,
      title: 'Warranty Guaranteed',
      description: '90-day warranty on all repairs',
      link: '/why-choose-us/warranty'
    }
  ]

  const services = [
    {
      icon: <Smartphone className="icon-lg" />,
      name: 'Mobile Devices',
      description: 'Phones, tablets, and smartwatches',
      path: '/repair/mobiles',
      color: 'primary'
    },
    {
      icon: <Laptop className="icon-lg" />,
      name: 'Computers',
      description: 'Laptops, desktops, servers and monitors',
      path: '/repair/laptops',
      color: 'blue'
    },
    {
      icon: <Speaker className="icon-lg" />,
      name: 'Audio Devices',
      description: 'Speakers, headphones, and sound systems',
      path: '/repair/speakers',
      color: 'purple'
    },
    {
      icon: <Tv className="icon-lg" />,
      name: 'TVs & Displays',
      description: 'LED, LCD, OLED screens and monitors',
      path: '/repair/tvs',
      color: 'red'
    },
    {
      icon: <Fan className="icon-lg" />,
      name: 'Home Appliances',
      description: 'Fans, small electronics, and more',
      path: '/repair/fans',
      color: 'green'
    },
    {
      icon: <Code className="icon-lg" />,
      name: 'Programming & Microcontrollers',
      description: 'Arduino, Raspberry Pi, firmware development',
      path: '/repair/programming',
      color: 'indigo'
    }
  ]

  const benefits = [
    'Free diagnostics on all devices',
    'Genuine and compatible parts',
    'Same-day service available',
    'Transparent pricing',
    'Expert advice included',
    'Post-repair support'
  ]

  const stats = [
    { value: '10,000+', label: 'Devices Repaired' },
    { value: '98%', label: 'Success Rate' },
    { value: '5,000+', label: 'Happy Customers' },
    { value: '24-48h', label: 'Avg. Turnaround' }
  ]

  const howItWorksSteps = [
    {
      step: '1',
      title: 'Book Online',
      description: 'Submit your repair request through our website',
      link: '/how-it-works/book-online'
    },
    {
      step: '2',
      title: 'Drop Off Device',
      description: 'Bring your device to our repair center',
      link: '/how-it-works/drop-off'
    },
    {
      step: '3',
      title: 'We Fix It',
      description: 'Our experts repair your device quickly',
      link: '/how-it-works/we-fix-it'
    },
    {
      step: '4',
      title: 'Pick Up',
      description: 'Collect your repaired device',
      link: '/how-it-works/pick-up'
    }
  ]

  return (
    <div className="page-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">Professional Electronics Repair Services</h1>
            <p className="hero-description">
              Fast, reliable, and affordable repairs for all your electronic devices -
              from smartphones to microcontrollers
            </p>
            <div className="hero-buttons">
              <Link to="/services" className="hero-btn-primary">
                View Services
                <ArrowRight className="icon-sm" />
              </Link>
              <Link to="/register" className="hero-btn-secondary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-item">
                <p className="stat-value">{stat.value}</p>
                <p className="stat-label">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2 id="why-us-title" className="section-title">Why Choose Peap Technologies?</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <Link key={index} to={feature.link} className="feature-card">
                <div className="feature-icon">
                  {feature.icon}
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
                <span className="feature-link">
                  Learn More →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services-section">
        <div id="service-container" className="container">
          <div className="services-header">
            <h2 id="header2" className="section-title">What We Repair</h2>
            <p className="services-subtitle">
              We handle repairs for all types of electronic devices
            </p>
          </div>
          <div className="services-grid">
            {services.map((service, index) => (
              <Link key={index} to={service.path} className="service-card">
                <div className="service-icon">
                  {service.icon}
                </div>
                <h3 className="service-title">{service.name}</h3>
                <p className="service-description">{service.description}</p>
              </Link>
            ))}
          </div>
          <div className="services-footer">
            <Link to="/services" className="btn-view-all">
              View All Services
              <ArrowRight className="icon-sm" />
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="benefits-section">
        <div className="container">
          <div className="benefits-container">
            <h2 className="section-title">What You Get With Us</h2>
            <div className="benefits-grid">
              {benefits.map((benefit, index) => (
                <div key={index} className="benefit-item">
                  <CheckCircle className="benefit-icon" />
                  <span className="benefit-text">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works-section">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div className="steps-grid">
            {howItWorksSteps.map((step, index) => (
              <Link key={index} to={step.link} className="step-item">
                <div className="step-number">
                  {step.step}
                </div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-description">{step.description}</p>
                <span className="step-link">
                  Learn More →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials-section">
        <div className="container">
          <h2 id="testimonials-head" className="section-title">What Our Customers Say</h2>
          <div className="testimonials-grid">
            {[
              {
                name: 'Sarah M.',
                text: 'Fixed my laptop in just one day! Professional service and great prices.',
                rating: 5
              },
              {
                name: 'John K.',
                text: 'They repaired my speaker system perfectly. Sounds better than new!',
                rating: 5
              },
              {
                name: 'Maria L.',
                text: 'Excellent service! They explained everything clearly and the repair was quick.',
                rating: 5
              }
            ].map((testimonial, index) => (
              <div key={index} className="testimonial-card">
                <div className="rating">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} className="star">★</span>
                  ))}
                </div>
                <p className="testimonial-text">"{testimonial.text}"</p>
                <p className="testimonial-author">- {testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container cta-container">
          <h2 className="cta-title">Ready to Get Your Device Fixed?</h2>
          <p className="cta-description">
            {/*  TODO*/}
            Book your repair appointment today and get your device back in perfect condition!
          </p>
          <div className="cta-buttons">
            <Link to="/repairs/new" className="cta-btn cta-btn-white">
              <Wrench className="icon-sm" />
              Book Repair Now
            </Link>
            <Link to="/contact" className="cta-btn cta-btn-border">

              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home