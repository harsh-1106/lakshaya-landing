import { useState, useEffect, type FormEvent } from 'react';
import { 
  Send, 
  CheckCircle2, 
  Calendar, 
  Phone, 
  MessageSquare, 
  Download, 
  User, 
  Mail, 
  GraduationCap, 
  Sparkles,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { SCHOOL } from '../data/content';
import { Dialog } from './Overlay';
import { publicApi } from '../../services/schoolApi';

interface QuickInquiryModalProps {
  open: boolean;
  onClose: () => void;
  defaultGrade?: string;
}

const GRADES = [
  'Pre-Nursery (2.5+ years)',
  'Nursery (3+ years)',
  'Junior KG (4+ years)',
  'Senior KG (5+ years)',
  'Grade 1 (6+ years)',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
  'Grade 6',
  'Grade 7',
  'Grade 8',
  'Grade 9 (CBSE)',
  'Grade 10 (CBSE)',
  'Grade 11 - Science Stream',
  'Grade 11 - Commerce Stream'
];

export function QuickInquiryModal({ open, onClose, defaultGrade }: QuickInquiryModalProps) {
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [grade, setGrade] = useState(defaultGrade || 'Nursery (3+ years)');
  const [visitDate, setVisitDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (defaultGrade) {
      setGrade(defaultGrade);
    }
  }, [defaultGrade]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!parentName.trim() || !phone.trim()) return;

    setSubmitting(true);
    setSubmitError('');
    // Saved by lakshya-backend as an admission inquiry (shows up in the admin console).
    publicApi
      .submitInquiry({
        type: 'admission',
        name: parentName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        grade: grade.slice(0, 40),
        studentName: studentName.trim() || undefined,
        message: [message.trim(), visitDate ? `Preferred campus visit: ${visitDate}` : '', 'Session 2026-27.'].filter(Boolean).join('\n'),
        source: 'Enquire Now popup',
      })
      .then(() => setSubmitted(true))
      .catch((err: Error) => setSubmitError(err.message || 'Could not send your enquiry. Please call us instead.'))
      .finally(() => setSubmitting(false));
  };

  const handleReset = () => {
    setSubmitted(false);
    setStudentName('');
    setParentName('');
    setPhone('');
    setEmail('');
    setMessage('');
    onClose();
  };

  const whatsappMessage = encodeURIComponent(
    `Hello Lakshaya Admissions Team, I would like to book a campus walkthrough for Grade: ${grade}. Parent Name: ${parentName || 'Parent'}, Contact: ${phone || 'My number'}.`
  );
  const whatsappUrl = `https://wa.me/919099785000?text=${whatsappMessage}`;

  return (
    <Dialog open={open} onClose={onClose} label="Admissions Quick Inquiry & Campus Tour" wide>
      <div className="lis-quick-modal">
        {/* Left Col: Brand & Highlights */}
        <div className="lis-quick-sidebar">
          <div className="lis-quick-badge">
            <Sparkles size={14} />
            <span>Admissions Open {SCHOOL.admissionsYear}</span>
          </div>

          <h3>Begin Your Child's Journey at Lakshaya</h3>
          <p className="lis-quick-desc">
            Experience our 2-acre green, earthquake-resistant campus on Sardar Patel Ring Road, Ahmedabad.
          </p>

          <div className="lis-quick-features">
            <div className="lis-q-feat">
              <ShieldCheck size={18} className="lis-feat-icon" />
              <div>
                <strong>35-Year Agrawal Group Lineage</strong>
                <span>Trusted educational heritage in Gujarat</span>
              </div>
            </div>
            <div className="lis-q-feat">
              <GraduationCap size={18} className="lis-feat-icon" />
              <div>
                <strong>CBSE Affiliated & Award Winning</strong>
                <span>27th ECI National Education Award Winner</span>
              </div>
            </div>
            <div className="lis-q-feat">
              <Clock size={18} className="lis-feat-icon" />
              <div>
                <strong>1:15 Student-Teacher Ratio</strong>
                <span>Individual mentoring, safety & caring attention</span>
              </div>
            </div>
          </div>

          <div className="lis-quick-contacts-card">
            <span className="lis-contacts-title">Direct Admissions Helpline</span>
            <div className="lis-contacts-links">
              <a href={`tel:${SCHOOL.phones[0].replace(/\s/g, '')}`} className="lis-c-link">
                <Phone size={14} /> {SCHOOL.phones[0]}
              </a>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="lis-c-link whatsapp">
                <MessageSquare size={14} /> Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Right Col: Form or Success */}
        <div className="lis-quick-main">
          {submitted ? (
            <div className="lis-quick-success">
              <div className="lis-success-icon-wrap">
                <CheckCircle2 size={48} className="lis-success-icon" />
              </div>
              <h4>Inquiry Received Successfully!</h4>
              <p>
                Thank you, <strong>{parentName || 'Parent'}</strong>! Our admissions counselor will call you at{' '}
                <strong>{phone}</strong> within 24 hours to confirm your personalized campus walkthrough slot.
              </p>

              <div className="lis-success-details">
                <div><span>Grade:</span> <strong>{grade}</strong></div>
                {studentName && <div><span>Student:</span> <strong>{studentName}</strong></div>}
                {visitDate && <div><span>Preferred Visit:</span> <strong>{visitDate}</strong></div>}
              </div>

              <div className="lis-success-actions">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn gold sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <MessageSquare size={16} /> Instant WhatsApp Connect
                </a>

                <a
                  href={SCHOOL.brochure}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn ghost sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <Download size={16} /> Download E-Brochure (PDF)
                </a>

                <button type="button" className="btn sm" onClick={handleReset} style={{ marginTop: 8 }}>
                  Done / Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="lis-quick-form">
              <div className="lis-form-header">
                <h4>Schedule a Guided Campus Walkthrough</h4>
                <p>Fill this quick 30-second inquiry. No obligation.</p>
              </div>

              <div className="lis-form-row">
                <div className="lis-field">
                  <label htmlFor="q-parent">Parent / Guardian Name *</label>
                  <div className="lis-input-wrap">
                    <User size={16} className="lis-input-icon" />
                    <input
                      id="q-parent"
                      type="text"
                      required
                      placeholder="e.g. Ramesh Patel"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="lis-field">
                  <label htmlFor="q-phone">Mobile / WhatsApp Number *</label>
                  <div className="lis-input-wrap">
                    <Phone size={16} className="lis-input-icon" />
                    <input
                      id="q-phone"
                      type="tel"
                      required
                      placeholder="e.g. 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="lis-form-row">
                <div className="lis-field">
                  <label htmlFor="q-student">Child's Name (Optional)</label>
                  <div className="lis-input-wrap">
                    <User size={16} className="lis-input-icon" />
                    <input
                      id="q-student"
                      type="text"
                      placeholder="e.g. Aarav Patel"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="lis-field">
                  <label htmlFor="q-grade">Grade Applying For *</label>
                  <div className="lis-input-wrap">
                    <GraduationCap size={16} className="lis-input-icon" />
                    <select
                      id="q-grade"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                    >
                      {GRADES.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="lis-form-row">
                <div className="lis-field">
                  <label htmlFor="q-email">Email Address</label>
                  <div className="lis-input-wrap">
                    <Mail size={16} className="lis-input-icon" />
                    <input
                      id="q-email"
                      type="email"
                      placeholder="e.g. ramesh@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="lis-field">
                  <label htmlFor="q-date">Preferred Visit Date (Optional)</label>
                  <div className="lis-input-wrap">
                    <Calendar size={16} className="lis-input-icon" />
                    <input
                      id="q-date"
                      type="date"
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="lis-field">
                <label htmlFor="q-msg">Questions / Special Interests (Optional)</label>
                <textarea
                  id="q-msg"
                  rows={2}
                  placeholder="e.g. Inquiring about transport bus routes, karate dojo, or CBSE science curriculum..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <div className="lis-form-actions">
                {submitError && (
                  <p role="alert" style={{ color: 'var(--red)', fontSize: '0.85rem', margin: '0 0 8px' }}>
                    {submitError}
                  </p>
                )}
                <button type="submit" className="btn red" disabled={submitting}>
                  {submitting ? 'Submitting Inquiry...' : 'Submit Inquiry & Book Tour'}
                  <Send size={16} />
                </button>

                <div className="lis-form-security-note">
                  <ShieldCheck size={14} />
                  <span>Your contact details remain 100% private and confidential.</span>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </Dialog>
  );
}
