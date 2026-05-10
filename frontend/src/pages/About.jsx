import React from 'react'
import { Link } from 'react-router-dom'
import { Award, Users, Wrench, Clock, Shield, Heart, Target, Zap } from 'lucide-react'
import '../styles/About.css'

const About = () => {
  const values = [
    {
      icon: <Award className="value-icon" />,
      title: 'Quality First',
      description: 'We use only genuine and high-quality replacement parts for all repairs'
    },
    {
      icon: <Clock className="value-icon" />,
      title: 'Fast Service',
      description: 'Most repairs completed within 24-48 hours without compromising quality'
    },
    {
      icon: <Shield className="value-icon" />,
      title: 'Warranty Guaranteed',
      description: '90-day warranty on all repairs and replacement parts'
    },
    {
      icon: <Heart className="value-icon" />,
      title: 'Customer Focused',
      description: 'Your satisfaction is our priority. We keep you informed every step'
    }
  ]

  const team = [
    {
      name: 'Technical Director',
      role: 'Electronics Engineering Expert',
      description: '15+ years experience in consumer electronics repair'
    },
    {
      name: 'Senior Technicians',
      role: 'Certified Repair Specialists',
      description: 'Factory-trained on major brands and devices'
    },
    {
      name: 'Customer Service',
      role: 'Support Team',
      description: 'Dedicated to providing exceptional customer experience'
    }
  ]

  const stats = [
    { value: '10,000+', label: 'Devices Repaired' },
    { value: '98%', label: 'Success Rate' },
    { value: '5,000+', label: 'Happy Customers' },
    { value: '24-48h', label: 'Average Turnaround' }
  ]

  const services = [
    { icon: <Wrench className="service-icon-sm" />, name: 'Screen Repairs' },
    { icon: <Zap className="service-icon-sm" />, name: 'Battery Replacement' },
    { icon: <Target className="service-icon-sm" />, name: 'Component Repair' },
    { icon: <Shield className="service-icon-sm" />, name: 'Water Damage' }
  ]

  return (
    <div className="about-page">
      <section id="head" className="about-hero">
        <div  className="container">
          <div className="hero-content">
            <h1 className="hero-title">About Peap Technologies</h1>
            <p className="hero-subtitle">
              Your trusted partner for professional electronics repair services
            </p>
          </div>
        </div>
      </section>

      <section className="mission-section">
        <div className="container">
          <div className="mission-card">
            <h2 className="section-title-center">Our Mission</h2>
            <p className="mission-text">
              At Peap Technologies, we're committed to providing fast, reliable, and affordable
              repair services for all types of electronic devices. From smartphones and laptops
              to household appliances like fans and speakers, we handle it all with expertise
              and care.
            </p>
            <p className="mission-text">
              We believe that quality repairs shouldn't break the bank, and everyone deserves
              access to professional service that extends the life of their devices.
            </p>
          </div>
        </div>
      </section>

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

      <section className="values-section">
        <div className="container">
          <h2 className="section-title-center">Our Core Values</h2>
          <div className="values-grid">
            {values.map((value, index) => (
              <div key={index} className="value-card">
                <div className="value-icon-wrapper">
                  {value.icon}
                </div>
                <h3 className="value-title">{value.title}</h3>
                <p className="value-description">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="repair-types-section">
        <div className="container">
          <h2 className="section-title-center">What We Repair</h2>
          <div className="repair-grid">
            <div className="repair-card">
              <h3 className="repair-category">Mobile Devices</h3>
              <ul className="repair-list">
                <li>• Smartphones (iPhone, Android, etc.)</li>
                <li>• Tablets and iPads</li>
                <li>• Smartwatches</li>
                <li>• E-readers</li>
              </ul>
            </div>

            <div className="repair-card">
              <h3 className="repair-category">Computers</h3>
              <ul className="repair-list">
                <li>• Laptops (all brands)</li>
                <li>• Desktop computers</li>
                <li>• Monitors and displays</li>
                <li>• Hard drives and storage</li>
              </ul>
            </div>

            <div className="repair-card">
              <h3 className="repair-category">Audio Devices</h3>
              <ul className="repair-list">
                <li>• Speakers and sound systems</li>
                <li>• Headphones and earbuds</li>
                <li>• Amplifiers</li>
                <li>• Microphones</li>
              </ul>
            </div>

            <div className="repair-card">
              <h3 className="repair-category">Home Appliances</h3>
              <ul className="repair-list">
                <li>• Ceiling and standing fans</li>
                <li>• Televisions (LED/LCD/OLED)</li>
                <li>• Gaming consoles</li>
                <li>• Printers and scanners</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="team-section">
        <div className="container">
          <h2 className="section-title-center">Our Expert Team</h2>
          <div className="team-grid">
            {team.map((member, index) => (
              <div key={index} className="team-card">
                <div className="team-avatar">
                  <Users className="avatar-icon" />
                </div>
                <h3 className="team-name">{member.name}</h3>
                <p className="team-role">{member.role}</p>
                <p className="team-description">{member.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="services-quick-section">
        <div className="container">
          <h2 className="section-title-center">Common Repairs We Handle</h2>
          <div className="services-quick-grid">
            {services.map((service, index) => (
              <div key={index} className="service-quick-card">
                <div className="service-icon-wrapper">
                  {service.icon}
                </div>
                <p className="service-name">{service.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container cta-content">
          <h2 id="ready-title" className="cta-title">Ready to Get Your Device Fixed?</h2>
          <p className="cta-subtitle">
            Join thousands of satisfied customers who trust us with their electronics
          </p>
          <div className="cta-buttons">
            <Link to="/services" className="cta-btn-primary">
              View Services
            </Link>
            <Link to="/register" className="cta-btn-secondary">
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About