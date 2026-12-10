import { FormEvent, useState } from 'react';
import { Facebook, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ATELIER_CONTACT, PRODUCTS, buildWhatsAppOrderLink } from '../data/catalog';

interface ContactConciergeProps {
  savedPieceNames: string[];
}

export function ContactConcierge({ savedPieceNames }: ContactConciergeProps) {
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [selectedPiece, setSelectedPiece] = useState('General Order / Multiple Pieces');
  const [preferredSize, setPreferredSize] = useState('M');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [submittedChannel, setSubmittedChannel] = useState<string | null>(null);

  const composeMessage = () => {
    const pieceLine =
      selectedPiece === 'My Saved Looklist' && savedPieceNames.length > 0
        ? savedPieceNames.join(', ')
        : selectedPiece;

    return [
      `Hello Serenity Collective Atelier,`,
      ``,
      `I would like to place an order inquiry:`,
      `• Name: ${clientName || 'Not specified'}`,
      `• Phone / WhatsApp: ${clientPhone || 'Not specified'}`,
      `• Piece(s) of Interest: ${pieceLine}`,
      `• Preferred Size / Tailoring: ${preferredSize}`,
      deliveryLocation ? `• Delivery City / Country: ${deliveryLocation}` : '',
      notes ? `• Additional Notes: ${notes}` : '',
      ``,
      `Please confirm availability, pricing, and next steps. Thank you.`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleWhatsAppSubmit = (e: FormEvent) => {
    e.preventDefault();
    const url = buildWhatsAppOrderLink(composeMessage());
    setSubmittedChannel('WhatsApp');
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleEmailSend = () => {
    const subject = `Serenity Collective Order Inquiry — ${clientName || 'New Client'}`;
    const mailto = `mailto:${ATELIER_CONTACT.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(composeMessage())}`;
    setSubmittedChannel('Email');
    window.location.href = mailto;
  };

  return (
    <section id="contact" className="contact-section" aria-labelledby="contact-heading">
      <div className="container">
        <div className="contact-grid">
          {/* Left Concierge Channels */}
          <div className="contact-info-col">
            <span className="eyebrow eyebrow-gold">Private Atelier Concierge</span>
            <h2 id="contact-heading">Contact Us to Place an Order</h2>
            <p>
              We are currently taking all orders personally rather than through automated online
              checkout—ensuring personal fabric guidance, tailored fit advice, and seamless
              Sri Lanka or international delivery.
            </p>

            <div className="contact-channels">
              <a
                href={buildWhatsAppOrderLink(
                  'Hello Serenity Collective Atelier, I would like to inquire about placing an order.'
                )}
                target="_blank"
                rel="noreferrer"
                className="channel-card"
              >
                <span className="channel-icon" aria-hidden="true">
                  <MessageCircle size={18} strokeWidth={1.5} />
                </span>
                <div>
                  <span className="channel-label">WhatsApp &amp; Direct Order Line (Fastest)</span>
                  <span className="channel-value">{ATELIER_CONTACT.phonePrimaryDisplay}</span>
                  <span className="channel-sub">Tap to message our atelier directly on WhatsApp</span>
                </div>
              </a>

              <a href={ATELIER_CONTACT.phoneSecondaryHref} className="channel-card">
                <span className="channel-icon" aria-hidden="true">
                  <Phone size={18} strokeWidth={1.5} />
                </span>
                <div>
                  <span className="channel-label">Boutique Landline</span>
                  <span className="channel-value">{ATELIER_CONTACT.phoneSecondaryDisplay}</span>
                  <span className="channel-sub">{ATELIER_CONTACT.hours}</span>
                </div>
              </a>

              <a href={`mailto:${ATELIER_CONTACT.email}`} className="channel-card">
                <span className="channel-icon" aria-hidden="true">
                  <Mail size={18} strokeWidth={1.5} />
                </span>
                <div>
                  <span className="channel-label">Email Concierge</span>
                  <span className="channel-value">{ATELIER_CONTACT.email}</span>
                  <span className="channel-sub">For international orders, bridal &amp; bespoke requests</span>
                </div>
              </a>

              <div className="channel-card">
                <span className="channel-icon" aria-hidden="true">
                  <MapPin size={18} strokeWidth={1.5} />
                </span>
                <div>
                  <span className="channel-label">Madiwela Flagship Boutique</span>
                  <span className="channel-value">{ATELIER_CONTACT.addressLine1}</span>
                  <span className="channel-sub">{ATELIER_CONTACT.addressLine2}</span>
                </div>
              </div>
            </div>

            <a
              href={ATELIER_CONTACT.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-text"
            >
              <Facebook size={15} strokeWidth={1.5} />
              Follow Serenity by Gayathri Dias on Facebook
            </a>
          </div>

          {/* Right Bespoke Order Inquiry Form */}
          <div className="inquiry-card">
            <span className="eyebrow eyebrow-gold" style={{ display: 'block', marginBottom: '0.45rem' }}>
              Bespoke Order Request
            </span>
            <h3>Send Your Piece Inquiry</h3>
            <p>
              Select the piece you have in mind and your preferred size. Submitting opens a
              pre-filled order message directly with our concierge via WhatsApp or Email.
            </p>

            <form className="form-grid" onSubmit={handleWhatsAppSubmit}>
              <div className="form-field">
                <label htmlFor="inq-name">Your Name</label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  placeholder="Full name"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="inq-phone">WhatsApp / Phone Number</label>
                <input
                  id="inq-phone"
                  type="tel"
                  required
                  placeholder="+94 7X XXX XXXX"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                />
              </div>

              <div className="form-field is-full">
                <label htmlFor="inq-piece">Piece or Collection</label>
                <select
                  id="inq-piece"
                  value={selectedPiece}
                  onChange={(e) => setSelectedPiece(e.target.value)}
                >
                  <option value="General Order / Multiple Pieces">
                    General Order / Multiple Pieces
                  </option>
                  {savedPieceNames.length > 0 && (
                    <option value="My Saved Looklist">
                      My Saved Looklist ({savedPieceNames.length} pieces)
                    </option>
                  )}
                  <optgroup label="Serenity by Gayathri Dias">
                    {PRODUCTS.filter((p) => p.maison === 'gayathri').map((p) => (
                      <option key={p.id} value={`${p.name} (By Gayathri Dias)`}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Serenity by Maleesha">
                    {PRODUCTS.filter((p) => p.maison === 'maleesha').map((p) => (
                      <option key={p.id} value={`${p.name} (By Maleesha)`}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="inq-size">Preferred Size</label>
                <select
                  id="inq-size"
                  value={preferredSize}
                  onChange={(e) => setPreferredSize(e.target.value)}
                >
                  <option value="XS">XS</option>
                  <option value="S">S</option>
                  <option value="M">M</option>
                  <option value="L">L</option>
                  <option value="XL">XL</option>
                  <option value="Custom Fit / Made-to-Measure">Custom Fit / Made-to-Measure</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="inq-city">Delivery City / Country</label>
                <input
                  id="inq-city"
                  type="text"
                  placeholder="e.g., Colombo, Kandy, Toronto, London"
                  value={deliveryLocation}
                  onChange={(e) => setDeliveryLocation(e.target.value)}
                />
              </div>

              <div className="form-field is-full">
                <label htmlFor="inq-notes">Tailoring Notes or Questions (Optional)</label>
                <textarea
                  id="inq-notes"
                  rows={3}
                  placeholder="Share custom length preferences, trouser pairing requests, or occasion dates..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" style={{ flex: '1 1 220px' }}>
                  <MessageCircle size={15} strokeWidth={1.6} />
                  Send Order via WhatsApp
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ flex: '1 1 180px' }}
                  onClick={handleEmailSend}
                >
                  <Mail size={15} strokeWidth={1.6} />
                  Send via Email
                </button>
              </div>

              {submittedChannel && (
                <div className="form-status-note" role="status">
                  Your order inquiry has been prepared for <strong>{submittedChannel}</strong>. If
                  your app did not open automatically, please reach us directly at{' '}
                  <strong>{ATELIER_CONTACT.phonePrimaryDisplay}</strong> or{' '}
                  <strong>{ATELIER_CONTACT.email}</strong>.
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
