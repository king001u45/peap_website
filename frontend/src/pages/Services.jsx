import React, { useState } from 'react'
import '../styles/Services.css'
import { CATALOG_SERVICES, getServicePriceUgx } from '../config/prices'
import ServicePrice from '../components/repair/ServicePrice'
import { useQuery } from '@tanstack/react-query'
import '../styles/Services.css'
import { Link } from 'react-router-dom'
import '../styles/Services.css'

import '../styles/Services.css'
import {
  Smartphone, Laptop, Tablet, Monitor, Speaker, Fan,
  Headphones, Tv, Camera, Printer, HardDrive, Battery,
  Search, Filter, Clock, DollarSign
} from 'lucide-react'
import { servicesAPI } from '../services/api'
import '../styles/Services.css'

const Services = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const { data: servicesData, isLoading } = useQuery({
    queryKey: ['services'],
    queryFn: () => servicesAPI.getAll().then(res => res.data)
  })

  const categories = [
    { id: 'all', name: 'All Services', icon: <Filter className="w-5 h-5" /> },
    { id: 'phone', name: 'Phones', icon: <Smartphone className="w-5 h-5" /> },
    { id: 'computer', name: 'Computers', icon: <Laptop className="w-5 h-5" /> },
    { id: 'tablet', name: 'Tablets', icon: <Tablet className="w-5 h-5" /> },
    { id: 'audio', name: 'Audio Devices', icon: <Speaker className="w-5 h-5" /> },
    { id: 'appliance', name: 'Appliances', icon: <Fan className="w-5 h-5" /> },
    { id: 'display', name: 'Displays', icon: <Monitor className="w-5 h-5" /> },
    { id: 'other', name: 'Other Electronics', icon: <HardDrive className="w-5 h-5" /> }
  ]

  const services = servicesData?.services?.length
    ? servicesData.services.map((s) => ({ ...s, priceUgx: getServicePriceUgx(s) }))
    : CATALOG_SERVICES

  const filteredServices = services.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const getServiceIcon = (iconName) => {
    const icons = {
      smartphone: <Smartphone className="icon-xl" />,
      laptop: <Laptop className="icon-xl" />,
      tablet: <Tablet className="icon-xl" />,
      speaker: <Speaker className="icon-xl" />,
      fan: <Fan className="icon-xl" />,
      tv: <Tv className="icon-xl" />,
      headphones: <Headphones className="icon-xl" />,
      harddrive: <HardDrive className="icon-xl" />,
      printer: <Printer className="icon-xl" />,
      camera: <Camera className="icon-xl" />,
      monitor: <Monitor className="icon-xl" />,
      battery: <Battery className="icon-xl" />,
      search: <Search className="icon-xl" />
    }
    return icons[iconName] || <HardDrive className="icon-xl" />
  }

  return (
    <div className="services-page">
      {/* Header */}
      <div className="services-header">
        <div className="container">
          <h1 className="services-title">Our Repair Services</h1>
          <p className="services-subtitle">
            Professional repair services for all your electronic devices
          </p>
        </div>
      </div>

      <div className="container services-content">{/* Search and Filter */}
        <div className="search-filter-card">
          <div className="search-wrapper">
            {/* Search */}
            <div className="search-input-wrapper">
              <Search className="search-icon" />
              <input
                type="text"
                placeholder="Search services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="category-filters">
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
              >
                {category.icon}
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        {isLoading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p className="loading-text">Loading services...</p>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="empty-container">
            <Search className="empty-icon" />
            <h3 className="empty-title">No services found</h3>
            <p className="empty-text">Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className="services-grid">
            {filteredServices.map((service) => (
              <div key={service.id} className="service-card">
                <div className="service-content">
                  <div className="service-icon">
                    {getServiceIcon(service.icon)}
                  </div>

                  <h3 className="service-name">
                    {service.name}
                  </h3>

                  <p className="service-description">
                    {service.description}
                  </p>

                  <div className="service-info">
                    <div className="service-price">
                      <DollarSign className="icon-xs" />
                      <span className="price-value">
                        <ServicePrice priceUgx={getServicePriceUgx(service)} />
                      </span>
                    </div>

                    {service.estimated_time && (
                      <div className="service-time">
                        <Clock className="icon-xs" />
                        <span>{service.estimated_time} min</span>
                      </div>
                    )}
                  </div>

                  <Link
                    to="/repairs/new"
                    state={{ service }}
                    className="book-service-btn"
                  >
                    Book This Service
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CTA Section */}
        <div className="services-cta">
          <h2 className="services-cta-title">Can't Find What You're Looking For?</h2>
          <p className="services-cta-subtitle">
            We repair all kinds of electronic devices. Contact us for a custom quote!
          </p>
          <div className="services-cta-buttons">
            <Link to="/contact" className="services-cta-btn services-cta-btn-white">
              Contact Us
            </Link>
            <Link to="/repairs/new" className="services-cta-btn services-cta-btn-border">
              Request Custom Repair
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Services