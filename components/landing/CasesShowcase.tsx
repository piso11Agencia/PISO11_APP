"use client";

import Link from "next/link";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  GlobeIcon,
  InstagramIcon,
  WhatsAppIcon,
} from "@/components/landing/LandingIcons";
import { CASES, FEATURED_CASES, WA_NUMBER } from "@/constants/landing";
import { useCasesShowcase } from "@/hooks/useCasesShowcase";

export function CasesShowcase() {
  const {
    sliderRef,
    modalRef,
    activeIndex,
    canPrev,
    canNext,
    openCaseIndex,
    currentCase,
    prevCase,
    nextCase,
    handleScroll,
    slideBy,
    openCaseById,
    closeCase,
    showPrevCase,
    showNextCase,
  } = useCasesShowcase();

  return (
    <>
      <section className="casos" id="casos">
        <div className="w">
          <div className="chead">
            <div>
              <div className="eyebrow">Casos de éxito</div>
              <h2>
                Marcas que crecieron
                <br />
                <span className="lime">con nosotros.</span>
              </h2>
              <p>
                Mirá qué hicimos con cada una. Hacé clic en el caso y conocé el
                trabajo completo.
              </p>
            </div>
            <div className="carr">
              <button
                type="button"
                className={canPrev ? "on" : undefined}
                aria-label="Caso anterior"
                onClick={() => slideBy(-1)}
              >
                <ArrowLeftIcon size={20} />
              </button>
              <button
                type="button"
                className={canNext ? "on" : undefined}
                aria-label="Siguiente caso"
                onClick={() => slideBy(1)}
              >
                <ArrowRightIcon size={20} />
              </button>
            </div>
          </div>

          <div
            className="cslider"
            ref={sliderRef}
            onScroll={handleScroll}
          >
            {FEATURED_CASES.map((item) => (
              <div
                key={item.id}
                className="kc"
                tabIndex={0}
                role="button"
                onClick={() => openCaseById(item.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openCaseById(item.id);
                  }
                }}
              >
                <div className="kt">
                  {item.featured && <span className="bdg">Destacado</span>}
                  <img
                    loading="lazy"
                    decoding="async"
                    src={item.logo}
                    alt={item.name}
                  />
                </div>
                <div className="kb">
                  <div className="chips">
                    <span>{item.sector}</span>
                  </div>
                  <h3>{item.name}</h3>
                  <div className="km">
                    <b className={item.cardMetricSmall ? "sm" : undefined}>
                      {item.cardMetric}
                    </b>
                    <span>{item.cardMetricLabel}</span>
                  </div>
                  <div className="ksv">{item.cardServices}</div>
                  <div className="kgo">
                    <span>Ver caso</span>
                    <i>
                      <ArrowRightIcon size={20} />
                    </i>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="cfoot">
            <div className="dots" style={{ margin: 0 }}>
              {FEATURED_CASES.map((item, idx) => (
                <i
                  key={item.id}
                  className={idx === activeIndex ? "on" : undefined}
                />
              ))}
            </div>
            <Link className="btn bb2" href="/casos-de-exito/">
              Ver todos los casos <ArrowRightIcon size={20} />
            </Link>
          </div>
        </div>
      </section>

      {currentCase && prevCase && nextCase && openCaseIndex !== null && (
        <div
          className="ovl"
          role="dialog"
          aria-modal="true"
          aria-label={`Caso de éxito: ${currentCase.name}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCase();
          }}
        >
          <div className="mdl" ref={modalRef}>
            <button
              type="button"
              className="mx"
              aria-label="Cerrar"
              onClick={closeCase}
            >
              <CloseIcon size={22} />
            </button>
            <div className="ml">
              <div className="tile">
                <img
                  loading="lazy"
                  decoding="async"
                  src={currentCase.logo}
                  alt={currentCase.name}
                />
              </div>
              <div className="meta">
                <div>
                  <span>
                    <b>Rubro</b>
                    {currentCase.sector}
                  </span>
                </div>
              </div>
              {(currentCase.instagram || currentCase.website) && (
                <>
                  <div className="meta">
                    <div>
                      <span>
                        <b>Referencias</b>
                      </span>
                    </div>
                  </div>
                  <div className="rfs">
                    {currentCase.instagram && (
                      <div className="rf">
                        <InstagramIcon size={20} stroke="#B8FF1F" />
                        <span>{currentCase.instagram}</span>
                      </div>
                    )}
                    {currentCase.website && (
                      <div className="rf">
                        <GlobeIcon size={20} stroke="#B8FF1F" />
                        <span>{currentCase.website}</span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="mr">
              <div>
                <div className="eyebrow" style={{ marginBottom: 12 }}>
                  Caso de éxito
                </div>
                <h3>{currentCase.name}</h3>
              </div>
              <div>
                <h4>Qué hicimos</h4>
                <p className="t">{currentCase.summary}</p>
              </div>
              <div>
                <h4>Servicios</h4>
                <ul>
                  {currentCase.services.map((srv) => (
                    <li key={srv}>{srv}</li>
                  ))}
                </ul>
              </div>
              {currentCase.results && currentCase.results.length > 0 && (
                <div>
                  <h4>
                    {currentCase.resultsNote === "Entregables del trabajo." ||
                    !currentCase.resultsNote
                      ? "Entregables"
                      : "Resultados"}
                  </h4>
                  <div
                    className={`rs ${currentCase.results.length === 1 ? "rs1" : "rs2"}`}
                  >
                    {currentCase.results.map((res) => (
                      <div key={res.label}>
                        <b className={res.small ? "sm" : undefined}>
                          {res.value}
                        </b>
                        <span>{res.label}</span>
                      </div>
                    ))}
                  </div>
                  {currentCase.resultsNote && (
                    <div className="rsn">{currentCase.resultsNote}</div>
                  )}
                </div>
              )}
              <div className="mcta">
                <a
                  className="btn bl"
                  href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
                    `Hola vengo de su página web, quiero info de un resultado como el de ${currentCase.name}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon size={22} /> Quiero un resultado así
                </a>
                <Link
                  className="btn bg"
                  href="/casos-de-exito/"
                  onClick={closeCase}
                >
                  Ver todos los casos
                </Link>
              </div>
              <div className="mnav">
                <button type="button" onClick={showPrevCase}>
                  <ArrowLeftIcon size={20} /> {prevCase.name}
                </button>
                <span>
                  {openCaseIndex + 1} / {CASES.length}
                </span>
                <button type="button" onClick={showNextCase}>
                  {nextCase.name} <ArrowRightIcon size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
