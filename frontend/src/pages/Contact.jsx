import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { MapPin, Phone, Mail, Clock, Send, MessageSquare, Bot, X } from 'lucide-react'
import '../styles/Contact.css'
import useAuthStore from '../store/authStore'
import { aiAPI } from '../services/api'

const Contact = () => {
    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm()
    const [showAIChat, setShowAIChat] = useState(false)
    const [aiMessages, setAiMessages] = useState([
        { role: 'assistant', content: 'Hello! I\'m your AI assistant. How can I help you today?' }
    ])
    const [aiInput, setAiInput] = useState('')
    const [aiNote, setAiNote] = useState('')
    const [aiLoading, setAiLoading] = useState(false)
    const [aiError, setAiError] = useState(null)
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

    const contactInfo = [
        {
            icon: <MapPin className="icon-lg" />,
            title: 'Address',
            content: 'Kampala, William Street, Majestic Plaza: L2 10',
            link: null
        },
        {
            icon: <Phone className="icon-lg" />,
            title: 'Phone',
            content: '+256 7051 8974',
            link: 'tel:+25670518974'
        },
        {
            icon: <Mail className="icon-lg" />,
            title: 'Email',
            content: 'support@peaptechnologies7.com',
            link: 'mailto:peaptechnologies7@gmail.com'
        },
        {
            icon: <Clock className="icon-lg" />,
            title: 'Business Hours',
            content: 'Mon-Sat: 8AM-6PM\nSunday: Closed',
            link: null
        }
    ]

    const onSubmit = async (data) => {
        await new Promise(resolve => setTimeout(resolve, 1000))

        console.log('Contact form data:', data)
        toast.success('Message sent successfully! We\'ll get back to you soon.')
        reset()
    }

    const handleAISubmit = async (e) => {
        e.preventDefault()
        if (!aiInput.trim()) return

        setAiError(null)
        setAiLoading(true)

        const nextMessages = [...aiMessages, { role: 'user', content: aiInput }]
        setAiMessages(nextMessages)

        try {
            const response = await aiAPI.chat({
                messages: nextMessages,
                note: aiNote?.trim() || undefined,
            })
            const assistantReply = response.data?.reply || 'Sorry, the assistant could not respond. Please try again later.'

            setAiMessages((prev) => [
                ...prev,
                { role: 'assistant', content: assistantReply },
            ])
        } catch (error) {
            const detail = error?.response?.data?.detail || error?.message || 'AI assistant request failed.'
            setAiError(detail)
        } finally {
            setAiLoading(false)
            setAiInput('')
        }
    }

    return (
        <div className="contact-page">
            <div className="contact-header">
                <div className="container">
                    <h1 className="page-title">Contact Us</h1>
                    <p className="page-subtitle">
                        Get in touch with our team - we're here to help!
                    </p>
                </div>
            </div>

            <div className="container contact-content">
                <div className="contact-grid">
                    <div className="contact-sidebar">
                        <div className="contact-info-card">
                            <h2 className="section-title">Get In Touch</h2>
                        </div>

                        {contactInfo.map((info, index) => (
                            <div key={index} className="contact-info-card">
                                <div className="contact-info-item">
                                    <div className="contact-icon">
                                        {info.icon}
                                    </div>
                                    <div className="contact-text">
                                        <h3 className="contact-label">{info.title}</h3>
                                        {info.link ? (
                                            <a href={info.link} className="contact-value">
                                                {info.content}
                                            </a>
                                        ) : (
                                            <p className="contact-value">{info.content}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}


                        <div className="faq-card">
                            <MessageSquare className="faq-icon" />
                            <h3 className="faq-title">Need Quick Answers?</h3>
                            <p className="faq-text">
                                Check our FAQ section for instant answers to common questions about our services.
                            </p>
                            <a href="/services" className="faq-link">
                                View Services →
                            </a>
                        </div>
                    </div>

                    <div className="faq-card">
                        <Bot className="faq-icon" />
                        <h3 className="faq-title">Try Our AI Assistant</h3>
                        <p className="faq-text">
                            Get instant answers to common questions about our services, pricing, and repair process.
                        </p>
                        <button
                            onClick={() => setShowAIChat(!showAIChat)}
                            className="faq-link"
                        >
                            {showAIChat ? 'Close AI Chat' : 'Start AI Chat'} →
                        </button>
                    </div>


                    <div className="contact-form-section">
                        {showAIChat && (
                            <div className="ai-chat-card">
                                <div className="ai-chat-header">
                                    <div className="ai-chat-title-wrapper">
                                        <Bot className="ai-chat-icon" />
                                        <h3 className="ai-chat-title">AI Assistant (Beta)</h3>
                                    </div>
                                    <button
                                        onClick={() => setShowAIChat(false)}
                                        className="ai-chat-close-btn"
                                    >
                                        <X className="ai-chat-icon" />
                                    </button>
                                </div>
                                <div className="ai-chat-body">
                                    <div className="ai-chat-messages">
                                        {aiMessages.map((msg, idx) => (
                                            <div
                                                key={idx}
                                                className={`ai-message ${msg.role}`}
                                            >
                                                {msg.content}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="ai-chat-footer">
                                    {aiError && (
                                        <p className="ai-chat-error" style={{ color: '#e74c3c', marginBottom: '0.5rem' }}>
                                            {aiError}
                                        </p>
                                    )}
                                    <form onSubmit={handleAISubmit} className="ai-chat-form">
                                        <input
                                            type="text"
                                            value={aiInput}
                                            onChange={(e) => setAiInput(e.target.value)}
                                            placeholder="Ask me anything..."
                                            className="ai-chat-input"
                                            disabled={aiLoading}
                                        />
                                        <button
                                            type="submit"
                                            className="ai-chat-submit"
                                            disabled={aiLoading}
                                        >
                                            <Send className="ai-chat-icon" />
                                        </button>
                                    </form>
                                    <p className="ai-chat-notice">
                                        {isAuthenticated
                                            ? 'AI assistant can use your repair history automatically and optionally your note.'
                                            : 'You can use this assistant without signing in; add a note to help it understand your issue.'}
                                    </p>
                                </div>
                            </div>
                        )}

                        <div className="form-card">
                            <div className="form-header">
                                <h2 className="form-title">Send Us a Message</h2>
                                <p className="form-subtitle">
                                    Fill out the form below and we'll get back to you within 24 hours
                                </p>
                            </div>

                            <form onSubmit={handleSubmit(onSubmit)} className="contact-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label id="name-input" className="form-label">
                                            Full Name <span className="required">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            {...register('name', { required: 'Name is required' })}
                                            className="form-input"
                                            placeholder="Your Name"
                                        />
                                        {errors.name && (
                                            <p className="form-error">{errors.name.message}</p>
                                        )}
                                    </div>

                                    <div className="form-group">
                                        <label id="email-label" className="form-label">
                                            Email Address <span className="required">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            {...register('email', {
                                                required: 'Email is required',
                                                pattern: {
                                                    value: /^\S+@\S+$/i,
                                                    message: 'Invalid email address'
                                                }
                                            })}
                                            className="form-input"
                                            placeholder="Enter Email Address"
                                        />
                                        {errors.email && (
                                            <p className="form-error">{errors.email.message}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label id="phone-input" className="form-label">Phone Number</label>
                                        <input
                                            type="tel"
                                            {...register('phone')}
                                            className="form-input"
                                            placeholder="+256 XXX XXX XXX"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label id="subject" className="form-label">
                                            Subject <span className="required">*</span>
                                        </label>
                                        <select
                                            {...register('subject', { required: 'Please select a subject' })}
                                            className="form-select"
                                        >
                                            <option value="">Select a subject</option>
                                            <option value="repair_inquiry">Repair Inquiry</option>
                                            <option value="quote_request">Quote Request</option>
                                            <option value="programming_service">Programming/Microcontroller Service</option>
                                            <option value="existing_repair">Existing Repair Status</option>
                                            <option value="complaint">Complaint</option>
                                            <option value="feedback">Feedback</option>
                                            <option value="other">Other</option>
                                        </select>
                                        {errors.subject && (
                                            <p className="form-error">{errors.subject.message}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label id="massage" className="form-label">
                                        Message <span className="required">*</span>
                                    </label>
                                    <textarea
                                        {...register('message', {
                                            required: 'Message is required',
                                            minLength: {
                                                value: 20,
                                                message: 'Message must be at least 20 characters'
                                            }
                                        })}
                                        rows="6"
                                        className="form-textarea"
                                        placeholder="Tell us how we can help you..."
                                    />
                                    {errors.message && (
                                        <p className="form-error">{errors.message.message}</p>
                                    )}
                                </div>

                                <div className="privacy-notice">
                                    <p className="privacy-text">
                                        By submitting this form, you agree to our privacy policy. We'll only use
                                        your information to respond to your inquiry and won't share it with third parties.
                                    </p>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="submit-btn"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <svg className="spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="spinner-circle" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="spinner-path" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="btn-icon" />
                                            Send Message
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                <div className="map-section">
                    <div className="map-wrapper">
                        <iframe
                            title="Peap Technologies location - Kampala"

                            // todo the actual location of the shop just change the codinatez
                            src="https://www.google.com/maps?q=0.3476,32.5825+(Peap+Technologies)&hl=en&z=15&output=embed"
                            className="map-iframe"
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        />
                        <a
                            href="https://www.google.com/maps/search/?api=1&query=Peap+Technologies+Kampala"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="map-link"
                        >
                            <MapPin className="map-link-icon" /> View Peap Technologies on Google Maps
                        </a>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Contact