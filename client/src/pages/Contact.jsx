import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Check } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const officeIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2776/2776067.png',
  iconSize: [36, 36],
  iconAnchor: [18, 36]
});

const OFFICE_LOCATION = [20.3533, 85.8189]; // Patia, Bhubaneswar

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 1200);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-12 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="text-center space-y-3">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-indigo-600 dark:text-indigo-400">Contact Our Team</h1>
        <p className="max-w-lg mx-auto text-sm text-slate-500">Reach out for platform feedback, inquiries, or support assistance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Contact Form */}
        <div className="p-8 border rounded-2xl glass-card shadow-lg flex flex-col justify-between">
          <h2 className="text-2xl font-bold mb-4">Send a Message</h2>
          
          {submitted ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold">Message Sent!</h3>
              <p className="text-sm text-slate-500">Thank you. Our support coordinators will get back to you within 24 hours.</p>
              <button 
                onClick={() => setSubmitted(false)}
                className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Your Name</label>
                  <input
                    name="name"
                    type="text"
                    required
                    className="w-full px-3 py-2 border rounded-xl bg-transparent"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Email Address</label>
                  <input
                    name="email"
                    type="email"
                    required
                    className="w-full px-3 py-2 border rounded-xl bg-transparent"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Subject</label>
                <input
                  name="subject"
                  type="text"
                  required
                  className="w-full px-3 py-2 border rounded-xl bg-transparent"
                  value={formData.subject}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Message Body</label>
                <textarea
                  name="message"
                  rows="4"
                  required
                  className="w-full px-3 py-2 border rounded-xl bg-transparent text-sm"
                  value={formData.message}
                  onChange={handleChange}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex items-center justify-center gap-1.5 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl text-xs shadow transition ml-auto"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>

        {/* Office details & Leaflet Map */}
        <div className="space-y-6 flex flex-col justify-between">
          <div className="p-6 border rounded-2xl glass-card space-y-4">
            <h3 className="text-lg font-bold">Office Head Office</h3>
            <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-indigo-600" />
                <span>Infocity Road, Patia, Bhubaneswar, Odisha, 751024</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-indigo-600" />
                <span>+91 94391 23456</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-indigo-600" />
                <span>support@bhubaneswartuitionfinder.com</span>
              </p>
            </div>
          </div>

          <div className="h-[250px] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-lg flex-1">
            <MapContainer center={OFFICE_LOCATION} zoom={14} scrollWheelZoom={false}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={OFFICE_LOCATION} icon={officeIcon}>
                <Popup>
                  <div className="text-xs font-semibold">
                    <p className="font-bold text-indigo-600">Bhubaneswar Tuitions HQ</p>
                    <p className="text-slate-500">Patia Infocity Road</p>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
