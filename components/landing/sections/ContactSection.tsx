import { WhatsAppIcon } from "@/components/landing/LandingIcons";
import { LeadContactForm } from "@/components/landing/LeadContactForm";

export function ContactSection() {
  return (
    <section className="ct" id="contacto">
      <div className="w cgr">
        <div>
          <div className="eyebrow">Contacto</div>
          <h2>
            Hablemos de tu <span className="lime">proyecto.</span>
          </h2>
          <div className="info">
            <div>
              <span className="i">
                <WhatsAppIcon size={22} fill="#B8FF1F" />
              </span>
              WhatsApp: +54 9 381 240 9083
            </div>
            <div>
              <span className="i">
                <svg
                  viewBox="0 0 24 24"
                  width={22}
                  height={22}
                  fill="none"
                  stroke="#B8FF1F"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M3 7l9 6 9-6" />
                </svg>
              </span>
              contacto@agenciapiso11.com.ar
            </div>
            <div>
              <span className="i">
                <svg
                  viewBox="0 0 24 24"
                  width={22}
                  height={22}
                  fill="none"
                  stroke="#B8FF1F"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </span>
              San Miguel de Tucumán, Argentina
            </div>
          </div>
        </div>
        <LeadContactForm />
      </div>
    </section>
  );
}
