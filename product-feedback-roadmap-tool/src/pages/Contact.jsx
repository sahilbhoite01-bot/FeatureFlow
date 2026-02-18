import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaPhone, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';
import { useToast } from '../context/ToastContext';

const Contact = () => {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setError('Please fill in all fields.');
      showToast('Please fill in all fields', 'error');
      return;
    }
    // Simulate API call
    console.log('Submitted:', formData);
    setSubmitted(true);
    setError('');
    showToast('Message sent successfully!', 'success');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
        
        {/* Contact Info Side */}
        <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col justify-center"
        >
            <h1 className="text-4xl font-extrabold text-slate-900 mb-6">Get in Touch</h1>
            <p className="text-lg text-slate-600 mb-12">
                Have questions or feedback? We'd love to hear from you. Reach out directly or fill out the form.
            </p>

            <div className="space-y-6">
                <div className="flex items-center space-x-4 text-slate-700">
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-xl">
                        <FaPhone />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">Phone</h3>
                        <p>+91 9209398131</p>
                    </div>
                </div>
                
                <div className="flex items-center space-x-4 text-slate-700">
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-xl">
                        <FaEnvelope />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">Email</h3>
                        <p>sahilbhoite01@gmail.com</p>
                    </div>
                </div>

                 <div className="flex items-center space-x-4 text-slate-700">
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-xl">
                        <FaMapMarkerAlt />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">Location</h3>
                        <p>Pune, India</p>
                    </div>
                </div>
            </div>
        </motion.div>

        {/* Form Side */}
        <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ duration: 0.6, delay: 0.2 }}
             className="bg-white shadow-2xl rounded-2xl overflow-hidden border border-slate-100"
        >
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-6">
             <h2 className="text-2xl font-bold text-white">Send Message</h2>
             <p className="text-indigo-100 mt-1">We'll get back to you shortly.</p>
          </div>
          <div className="p-8">
            {submitted ? (
                <div className="text-center py-12">
                    <div className="text-green-500 text-5xl mb-4 mx-auto">✓</div>
                    <h3 className="text-2xl font-bold text-slate-900">Message Sent!</h3>
                    <p className="text-slate-600 mt-2">Thank you for contacting us.</p>
                    <button 
                        onClick={() => {setSubmitted(false); setFormData({name:'', email:'', message:''})}}
                        className="mt-6 text-indigo-600 font-bold hover:underline"
                    >
                        Send another message
                    </button>
                </div>
            ) : (
                <form className="space-y-6" onSubmit={handleSubmit}>
                {error && <div className="text-red-500 text-sm bg-red-50 p-2 rounded">{error}</div>}
                <div className="grid grid-cols-1 gap-6">
                    <div>
                    <label htmlFor="name" className="block text-sm font-bold text-slate-700 mb-1">
                        Full Name
                    </label>
                    <input
                        type="text"
                        id="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="block w-full border border-slate-300 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-slate-50"
                        placeholder="John Doe"
                    />
                    </div>
                    <div>
                    <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-1">
                        Email
                    </label>
                    <input
                        type="email"
                        id="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="block w-full border border-slate-300 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-slate-50"
                        placeholder="john@example.com"
                    />
                    </div>
                </div>
                <div>
                    <label htmlFor="message" className="block text-sm font-bold text-slate-700 mb-1">
                    Message
                    </label>
                    <textarea
                    id="message"
                    rows="4"
                    value={formData.message}
                    onChange={handleChange}
                    className="block w-full border border-slate-300 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-slate-50"
                    placeholder="How can we help?"
                    ></textarea>
                </div>
                <div className="text-right">
                    <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex justify-center py-3 px-8 border border-transparent shadow-lg text-sm font-bold rounded-full text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all transform hover:scale-105"
                    >
                    Send Message
                    </button>
                </div>
                </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Contact;
