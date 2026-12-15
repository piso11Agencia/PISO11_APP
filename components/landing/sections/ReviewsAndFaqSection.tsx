import { GoogleReviewsCarousel } from "@/components/landing/GoogleReviewsCarousel";
import { FAQ_ITEMS } from "@/constants/landing";

export function ReviewsAndFaqSection() {
  return (
    <section className="light">
      <div className="w tf">
        <div>
          <div className="eyebrow">Lo que dicen nuestros clientes</div>
          <GoogleReviewsCarousel />
        </div>
        <div>
          <div className="eyebrow">Preguntas frecuentes</div>
          <div className="fq">
            {FAQ_ITEMS.map((item) => (
              <details key={item.question} name="faq">
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
