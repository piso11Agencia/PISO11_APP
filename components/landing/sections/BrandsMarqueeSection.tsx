import { BRAND_LOGOS } from "@/constants/landing";

export function BrandsMarqueeSection() {
  return (
    <div className="brands">
      <div className="w bi">
        <small>
          Marcas
          <br />
          que ya confían
        </small>
        <div className="mq">
          <div className="mtrack">
            <div className="half">
              {BRAND_LOGOS.map((b) => (
                <img
                  key={b.alt}
                  loading="lazy"
                  decoding="async"
                  src={b.src}
                  style={{ height: b.height }}
                  alt={b.alt}
                />
              ))}
            </div>
            <div className="half" aria-hidden="true">
              {BRAND_LOGOS.map((b) => (
                <img
                  key={`dup-${b.alt}`}
                  loading="lazy"
                  decoding="async"
                  src={b.src}
                  style={{ height: b.height }}
                  alt={b.alt}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
