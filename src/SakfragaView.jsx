import { useParams, Link } from "react-router-dom";
import { fargMap } from "./lib/content";

export default function SakfragaView({ sakfragor }) {
  const { slug } = useParams();
  const sf = sakfragor.find((s) => s.slug === slug);

  if (!sf) {
    return (
      <div style={{ padding: "80px", fontFamily: "system-ui, sans-serif" }}>
        <p>Sakfrågan hittades inte.</p>
        <Link to="/">← Tillbaka</Link>
      </div>
    );
  }

  const farg = fargMap[sf.meta?.farg] || fargMap.gray;

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>

      {/* Hero */}
      <div style={{
        background: farg.bg,
        borderBottom: `4px solid ${farg.accent}`,
        padding: "clamp(40px, 8vw, 80px) clamp(24px, 6vw, 80px)",
      }}>
        <div style={{ maxWidth: "860px", margin: "0 auto" }}>
          <Link to="/" style={{
            fontSize: "11px",
            letterSpacing: "2px",
            textTransform: "uppercase",
            color: farg.accent,
            textDecoration: "none",
            fontFamily: "system-ui, sans-serif",
            display: "block",
            marginBottom: "32px",
          }}>← Alla sakfrågor</Link>

          <h1 style={{
            fontSize: "clamp(24px, 4vw, 52px)",
            fontWeight: "800",
            fontFamily: "system-ui, -apple-system, sans-serif",
            color: farg.text,
            lineHeight: "1.1",
            margin: "0 0 20px",
            maxWidth: "760px",
          }}>
            {sf.meta?.titel}
          </h1>

          <p style={{
            fontSize: "clamp(15px, 2vw, 19px)",
            color: farg.accent,
            fontFamily: "system-ui, sans-serif",
            lineHeight: "1.5",
            margin: 0,
            maxWidth: "620px",
          }}>
            {sf.meta?.intro}
          </p>
        </div>
      </div>

      <div style={{
        maxWidth: "860px",
        margin: "0 auto",
        padding: "clamp(32px, 6vw, 64px) clamp(24px, 6vw, 80px)",
      }}>

        {/* Det här vet vi */}
        {sf.vetVi?.length > 0 && (
          <section style={{ marginBottom: "56px" }}>
            <div style={{
              fontSize: "10px",
              letterSpacing: "4px",
              textTransform: "uppercase",
              color: "#999",
              marginBottom: "24px",
              fontFamily: "system-ui, sans-serif",
            }}>
              Det här vet vi
            </div>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
              gap: "2px",
            }}>
              {sf.vetVi.map((v, i) => (
                <div key={i} style={{
                  background: farg.bg,
                  padding: "24px",
                  borderTop: `3px solid ${farg.accent}`,
                }}>
                  <div style={{
                    fontSize: "clamp(24px, 4vw, 36px)",
                    fontWeight: "800",
                    fontFamily: "system-ui, sans-serif",
                    color: farg.text,
                    lineHeight: "1",
                    marginBottom: "8px",
                  }}>
                    {v.siffra}
                  </div>
                  <div style={{
                    fontSize: "13px",
                    color: farg.accent,
                    fontFamily: "system-ui, sans-serif",
                    lineHeight: "1.5",
                  }}>
                    {v.forklaring.split("\n")[0]}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Vad partierna säger */}
        {sf.partier?.length > 0 && (
          <section style={{ marginBottom: "56px" }}>
            <div style={{
              fontSize: "10px",
              letterSpacing: "4px",
              textTransform: "uppercase",
              color: "#999",
              marginBottom: "24px",
              fontFamily: "system-ui, sans-serif",
            }}>
              Vad partierna säger
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              {sf.partier.map((p, i) => (
                <div key={i} style={{
                  borderLeft: `3px solid ${farg.accent}`,
                  paddingLeft: "20px",
                  paddingTop: "16px",
                  paddingBottom: "16px",
                  background: i % 2 === 0 ? "#fafafa" : "#fff",
                }}>
                  <div style={{
                    fontSize: "12px",
                    fontWeight: "700",
                    letterSpacing: "1px",
                    textTransform: "uppercase",
                    color: farg.text,
                    fontFamily: "system-ui, sans-serif",
                    marginBottom: "4px",
                  }}>
                    {p.namn}
                    {p.position && (
                      <span style={{
                        fontWeight: "400",
                        color: "#999",
                        marginLeft: "8px",
                        textTransform: "none",
                        letterSpacing: "0",
                      }}>— {p.position}</span>
                    )}
                  </div>
                  {p.citat && (
                    <div style={{
                      fontSize: "15px",
                      fontStyle: "italic",
                      color: "#333",
                      fontFamily: "system-ui, sans-serif",
                      lineHeight: "1.6",
                      margin: "8px 0",
                    }}>
                      "{p.citat}"
                    </div>
                  )}
                  {p.kallUrl && (
                    <a href={p.kallUrl} target="_blank" rel="noopener noreferrer" style={{
                      fontSize: "11px",
                      color: farg.accent,
                      textDecoration: "none",
                      fontFamily: "system-ui, sans-serif",
                    }}>
                      {p.kallLabel || "Källa"} →
                    </a>
                  )}
                  {p.notering && (
                    <div style={{
                      fontSize: "12px",
                      color: "#999",
                      fontFamily: "system-ui, sans-serif",
                      marginTop: "6px",
                      fontStyle: "italic",
                    }}>
                      {p.notering}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Två händer, två fötter */}
        {(sf.vanster || sf.hoger) && (
          <section style={{ marginBottom: "56px" }}>
            <div style={{
              fontSize: "10px",
              letterSpacing: "4px",
              textTransform: "uppercase",
              color: "#999",
              marginBottom: "24px",
              fontFamily: "system-ui, sans-serif",
            }}>
              Två händer, två fötter
            </div>
            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "2px",
            }}>
              {sf.vanster && (
                <div style={{
                  background: "#f5f5f5",
                  padding: "24px",
                  borderTop: "3px solid #555",
                }}>
                  <div style={{
                    fontSize: "10px",
                    letterSpacing: "3px",
                    textTransform: "uppercase",
                    color: "#777",
                    marginBottom: "12px",
                    fontFamily: "system-ui, sans-serif",
                  }}>
                    Vänster säger
                  </div>
                  <p style={{
                    fontSize: "14px",
                    lineHeight: "1.7",
                    color: "#222",
                    fontFamily: "system-ui, sans-serif",
                    margin: 0,
                  }}>
                    {sf.vanster}
                  </p>
                </div>
              )}
              {sf.hoger && (
                <div style={{
                  background: "#f5f5f5",
                  padding: "24px",
                  borderTop: "3px solid #555",
                }}>
                  <div style={{
                    fontSize: "10px",
                    letterSpacing: "3px",
                    textTransform: "uppercase",
                    color: "#777",
                    marginBottom: "12px",
                    fontFamily: "system-ui, sans-serif",
                  }}>
                    Höger säger
                  </div>
                  <p style={{
                    fontSize: "14px",
                    lineHeight: "1.7",
                    color: "#222",
                    fontFamily: "system-ui, sans-serif",
                    margin: 0,
                  }}>
                    {sf.hoger}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Gräv vidare */}
        {sf.gravLinks?.length > 0 && (
          <section>
            <div style={{
              fontSize: "10px",
              letterSpacing: "4px",
              textTransform: "uppercase",
              color: "#999",
              marginBottom: "24px",
              fontFamily: "system-ui, sans-serif",
            }}>
              Gräv vidare själv
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {sf.gravLinks.map((l, i) => (
                <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" style={{
                  textDecoration: "none",
                  display: "flex",
                  gap: "12px",
                  alignItems: "baseline",
                }}>
                  {l.kalla && (
                    <span style={{
                      fontSize: "10px",
                      fontWeight: "700",
                      letterSpacing: "1px",
                      textTransform: "uppercase",
                      color: farg.accent,
                      fontFamily: "system-ui, sans-serif",
                      whiteSpace: "nowrap",
                    }}>
                      {l.kalla}
                    </span>
                  )}
                  <span style={{
                    fontSize: "14px",
                    color: "#333",
                    fontFamily: "system-ui, sans-serif",
                    borderBottom: "1px solid #e0e0e0",
                  }}>
                    {l.beskrivning} →
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
