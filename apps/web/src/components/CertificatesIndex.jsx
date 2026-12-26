import CertificateCard from "./CertificateCard";
import PageHead from "./site/PageHead";

export default function CertificatesIndex({ certificates, copy, onNavigate, cardEffects = {} }) {
  return (
    <main id="main" className="lab-main lab-certificates-index">
      <PageHead
        className="lab-certificates-hero"
        gridClassName="lab-certificates-hero-grid"
        title={copy.title}
        accent={copy.titleAccent}
        lead={`${certificates.length} ${copy.description}`}
        back={{ href: "/", label: copy.backHome }}
        onNavigate={onNavigate}
      />

      <section className="lab-section lab-certificates-section" aria-label={copy.title}>
        <div className="lab-workspace-wide">
          <div className="lab-certificate-grid">
            {certificates.map((certificate, index) => (
              <CertificateCard
                key={certificate.slug}
                certificate={certificate}
                copy={copy}
                onNavigate={onNavigate}
                fx={cardEffects}
                headingLevel={2}
                first={index === 0}
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
