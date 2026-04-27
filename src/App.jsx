import { useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { parseSakfraga, parseAffisch, fargMap } from "./lib/content";
import SakfragaView from "./SakfragaView";

const affischModules = import.meta.glob("/affischer/*.md", { query: "?raw", import: "default", eager: true });
const sakfragorModules = import.meta.glob("/sakfragor/*.md", { query: "?raw", import: "default", eager: true });

// ---------------------------------------------------------------------------
// Designkonstanter — pappersestetik, valaffisch-typografi
// ---------------------------------------------------------------------------
const PAPPER = "#FAF8F3";
const PAPPER_MORK = "#F1EFE8";
const PAPPER_KANT = "#E8E2D0";
const TEXT_PRIMAR = "#1A1A1A";
const TEXT_DAMP = "#5F5E5A";
const TEXT_LJUS = "#8A8275";
const TEXT_HINT = "#B4B2A9";
const PANEL_MORK = "#2C2C2A";

const FONT_SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";

// Max-bredd för innehållssektioner. Wrapparna centreras horisontellt.
const MAX_BREDD = "1100px";
const WRAPPER_STYLE = {
  maxWidth: MAX_BREDD,
  margin: "0 auto",
  width: "100%",
  boxSizing: "border-box",
};

// Partifärger — dämpade versioner anpassade för stora ytor.
// Bakgrund (bg) är affischens fyllnadsfärg; text är ljus pappersfärg på den.
const PARTIFARG = {
  S:  { bg: "#B5263B", text: "#FFF8F0", kort: "S" },
  M:  { bg: "#1F4E7A", text: "#F0F4FA", kort: "M" },
  SD: { bg: "#C49A1D", text: "#1F1604", kort: "SD" },
  V:  { bg: "#8E1D2C", text: "#FFF8F0", kort: "V" },
  C:  { bg: "#2E7B45", text: "#F0F8F2", kort: "C" },
  MP: { bg: "#4A7B2E", text: "#F2F8EA", kort: "MP" },
  KD: { bg: "#1B4D6B", text: "#F0F4F8", kort: "KD" },
  L:  { bg: "#3577B5", text: "#F0F4FA", kort: "L" },
  // Fallback om partifärg saknas — pappersbrun.
  default: { bg: "#3A2E1E", text: "#FAF0E0", kort: "" },
};

function getPartifarg(meta) {
  const parti = (meta?.parti || "").toUpperCase().trim();
  return PARTIFARG[parti] || PARTIFARG.default;
}

const TYP_LABEL = {
  citat: "Verkligt citat",
  fraga: "Fråga",
  slogan: "Slogan",
};

// ---------------------------------------------------------------------------
// Komponenter
// ---------------------------------------------------------------------------

function parseAll() {
  const affischer = Object.entries(affischModules).map(([path, raw]) => {
    const slug = path.split("/").pop().replace(".md", "");
    return { slug, ...parseAffisch(raw) };
  });
  const sakfragor = Object.entries(sakfragorModules).map(([path, raw]) => {
    const slug = path.split("/").pop().replace(".md", "");
    return { slug, ...parseSakfraga(raw) };
  });
  return { affischer, sakfragor };
}

function Navbar() {
  return (
    <div style={{
      borderBottom: `1px solid ${PAPPER_KANT}`,
      background: PAPPER,
      position: "sticky",
      top: 0,
      zIndex: 100,
      fontFamily: FONT_SANS,
    }}>
      <div style={{
        ...WRAPPER_STYLE,
        padding: "0 clamp(20px, 5vw, 40px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: "60px",
      }}>
        <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "baseline", gap: "14px", flexWrap: "wrap" }}>
          <span style={{
            fontSize: "15px",
            fontWeight: 700,
            color: TEXT_PRIMAR,
            letterSpacing: "-0.2px",
          }}>Du gamla, du fria</span>
          <span style={{
            fontSize: "12px",
            color: TEXT_LJUS,
            fontStyle: "italic",
          }}>Du vet, men du tror.</span>
        </Link>
        <div style={{ display: "flex", gap: "24px" }}>
          {[
            { label: "Partikartan", to: "/partikarta" },
            { label: "Citat", to: "/citat" },
          ].map((l) => (
            <Link key={l.to} to={l.to} style={{
              textDecoration: "none",
              fontSize: "11px",
              letterSpacing: "1.5px",
              textTransform: "uppercase",
              color: TEXT_DAMP,
              fontFamily: FONT_SANS,
            }}>
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function HeroAffisch({ affischer }) {
  const [index, setIndex] = useState(0);
  const current = affischer[index];
  if (!current) return null;

  const farg = getPartifarg(current.meta);
  const typLabel = TYP_LABEL[current.meta?.typ] || "Affisch";
  const ar = current.meta?.publicerad ? new Date(current.meta.publicerad).getFullYear() : null;

  return (
    <div style={{ padding: "clamp(28px, 5vw, 48px) clamp(20px, 5vw, 40px) clamp(20px, 4vw, 32px)" }}>
      <div style={{
        background: farg.bg,
        padding: "clamp(32px, 5vw, 48px) clamp(24px, 4vw, 36px)",
        borderRadius: "8px",
        position: "relative",
        fontFamily: FONT_SANS,
      }}>
        <div style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          marginBottom: "28px",
          gap: "16px",
        }}>
          <div style={{
            fontSize: "10px",
            letterSpacing: "3px",
            textTransform: "uppercase",
            color: farg.text,
            opacity: 0.65,
          }}>
            {typLabel}{affischer.length > 1 ? ` · ${index + 1} av ${affischer.length}` : ""}
          </div>
          {farg.kort && (
            <div style={{
              fontSize: "10px",
              letterSpacing: "2px",
              textTransform: "uppercase",
              color: farg.text,
              opacity: 0.5,
            }}>
              {farg.kort}
            </div>
          )}
        </div>

        <div style={{
          fontSize: "clamp(34px, 5.5vw, 56px)",
          fontWeight: 800,
          color: farg.text,
          lineHeight: 0.98,
          letterSpacing: "-1px",
          marginBottom: "24px",
        }}>
          {current.huvudtext}
        </div>

        {current.kalla && (
          <div style={{
            fontSize: "clamp(14px, 1.6vw, 17px)",
            fontWeight: 500,
            color: farg.text,
            opacity: 0.92,
            marginBottom: current.spegling ? "28px" : "0",
          }}>
            {current.kalla}
          </div>
        )}

        {current.spegling && (
          <div style={{
            display: "flex",
            gap: "14px",
            alignItems: "flex-start",
            paddingTop: "18px",
            borderTop: `1px solid ${farg.text}33`,
          }}>
            <div style={{
              fontSize: "10px",
              letterSpacing: "2.5px",
              textTransform: "uppercase",
              color: farg.text,
              opacity: 0.55,
              paddingTop: "4px",
              minWidth: "28px",
            }}>
              Om
            </div>
            <div style={{
              fontSize: "clamp(13px, 1.5vw, 15px)",
              color: farg.text,
              opacity: 0.88,
              lineHeight: 1.55,
            }}>
              {current.spegling}
            </div>
          </div>
        )}

        {affischer.length > 1 && (
          <div style={{
            display: "flex",
            gap: "10px",
            marginTop: "32px",
          }}>
            <button
              onClick={() => setIndex((i) => (i - 1 + affischer.length) % affischer.length)}
              style={{
                background: "transparent",
                border: `1px solid ${farg.text}55`,
                color: farg.text,
                opacity: 0.85,
                width: "36px",
                height: "36px",
                cursor: "pointer",
                fontFamily: FONT_SANS,
                fontSize: "16px",
                borderRadius: "4px",
              }}
            >←</button>
            <button
              onClick={() => setIndex((i) => (i + 1) % affischer.length)}
              style={{
                background: "transparent",
                border: `1px solid ${farg.text}55`,
                color: farg.text,
                opacity: 0.85,
                width: "36px",
                height: "36px",
                cursor: "pointer",
                fontFamily: FONT_SANS,
                fontSize: "16px",
                borderRadius: "4px",
              }}
            >→</button>
          </div>
        )}
      </div>
    </div>
  );
}

function SakfragorGrid({ sakfragor }) {
  return (
    <div style={{ padding: "clamp(20px, 4vw, 32px) clamp(20px, 5vw, 40px)", fontFamily: FONT_SANS }}>
      <div style={{
        fontSize: "11px",
        letterSpacing: "3px",
        textTransform: "uppercase",
        color: TEXT_DAMP,
        marginBottom: "18px",
      }}>
        Sakfrågor — <span style={{
          fontStyle: "italic",
          textTransform: "none",
          letterSpacing: "1.5px",
          color: TEXT_HINT,
        }}>välj din egen frustration</span>
      </div>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))",
        gap: "12px",
      }}>
        {sakfragor.map((sf) => {
          const farg = fargMap[sf.meta?.farg] || fargMap.gray;
          return (
            <Link key={sf.slug} to={`/sakfraga/${sf.slug}`} style={{ textDecoration: "none" }}>
              <div
                style={{
                  background: farg.bg,
                  padding: "24px 22px 22px",
                  borderTop: `3px solid ${farg.accent}`,
                  borderRadius: "0 0 8px 8px",
                  minHeight: "180px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "filter 0.15s",
                  fontFamily: FONT_SANS,
                  boxSizing: "border-box",
                }}
                onMouseEnter={(e) => e.currentTarget.style.filter = "brightness(0.97)"}
                onMouseLeave={(e) => e.currentTarget.style.filter = "brightness(1)"}
              >
                <div>
                  <div style={{
                    fontSize: "20px",
                    fontWeight: 700,
                    color: farg.text,
                    lineHeight: 1.2,
                    letterSpacing: "-0.3px",
                    marginBottom: "14px",
                  }}>
                    {sf.meta?.titel}
                  </div>
                  <div style={{
                    fontSize: "13px",
                    color: farg.accent,
                    lineHeight: 1.55,
                  }}>
                    {sf.meta?.intro}
                  </div>
                </div>
                <div style={{
                  fontSize: "10px",
                  letterSpacing: "1.5px",
                  textTransform: "uppercase",
                  color: farg.accent,
                  marginTop: "16px",
                }}>
                  Läs vidare →
                </div>
              </div>
            </Link>
          );
        })}

        {/* Tom plats — synlig påminnelse om att sajten lever */}
        <div style={{
          background: PAPPER,
          border: `1px dashed ${TEXT_HINT}`,
          padding: "24px 22px 22px",
          borderRadius: "8px",
          minHeight: "180px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          fontFamily: FONT_SANS,
        }}>
          <div style={{
            fontSize: "11px",
            letterSpacing: "2px",
            textTransform: "uppercase",
            color: TEXT_HINT,
            marginBottom: "8px",
          }}>
            Tom plats
          </div>
          <div style={{
            fontSize: "12px",
            color: TEXT_LJUS,
            lineHeight: 1.5,
            fontStyle: "italic",
          }}>
            Nästa sakfråga dyker upp här
          </div>
        </div>
      </div>
    </div>
  );
}

function HurFungerar() {
  return (
    <div style={{ padding: "clamp(20px, 4vw, 32px) clamp(20px, 5vw, 40px)", borderTop: `1px solid ${PAPPER_KANT}` }}>
      <div style={{
        background: PANEL_MORK,
        padding: "clamp(24px, 4vw, 36px) clamp(24px, 4vw, 32px)",
        borderRadius: "8px",
        fontFamily: FONT_SANS,
      }}>
        <div style={{
          fontSize: "10px",
          letterSpacing: "3px",
          textTransform: "uppercase",
          color: "#888780",
          marginBottom: "14px",
        }}>
          Hur fungerar det egentligen
        </div>
        <div style={{
          fontSize: "clamp(20px, 2.8vw, 26px)",
          fontWeight: 700,
          color: "#F1EFE8",
          lineHeight: 1.2,
          letterSpacing: "-0.4px",
          marginBottom: "12px",
        }}>
          Konkreta fall som lär dig systemet.
        </div>
        <div style={{
          fontSize: "13px",
          color: "#888780",
          lineHeight: 1.6,
          fontStyle: "italic",
        }}>
          Kommer snart — börjar med upprustningen.
        </div>
      </div>
    </div>
  );
}

function Fotnot() {
  return (
    <div style={{
      padding: "clamp(28px, 4vw, 40px) clamp(20px, 5vw, 40px)",
      background: PAPPER_MORK,
      borderTop: `1px solid ${PAPPER_KANT}`,
      fontFamily: FONT_SANS,
    }}>
      <div style={{
        fontSize: "12px",
        color: TEXT_DAMP,
        lineHeight: 1.7,
        maxWidth: "640px",
        margin: "0 auto",
      }}>
        <p style={{ margin: "0 0 12px" }}>
          Den här sajten byggs av en 30-årig pappa i Högsbo, Göteborg. Driver eget i byggbranschen. Röstade Vänsterpartiet förra valet, mest av "balans-tanke". Ville förstå politiken bättre inför valet — råkade bygga den här sajten.
        </p>
        <p style={{ margin: "0 0 12px" }}>
          Texterna skrivs med hjälp av Claude (Anthropic). Både AI och byggaren av den här sajten är vinklade, såklart. Som vi alla är. Claude och byggaren försöker båda påminna varandra om att vi är vinklade — men vi lyckas inte alltid.
        </p>
        <p style={{ margin: "0" }}>
          Hittar du ett fel eller en formulering som bara träffar ena sidan — säg till. Sajten lever på korrigeringar. Skickar du ett skrikigt mejl med din åsikt — var beredd på att få samma skit tillbaka. <span style={{ fontFamily: "monospace", color: TEXT_PRIMAR }}>hittepåmail at dugamlafria.se</span>
        </p>
      </div>
    </div>
  );
}

function Forsida({ affischer, sakfragor }) {
  return (
    <div>
      <HeroAffisch affischer={affischer} />
      <SakfragorGrid sakfragor={sakfragor} />
      <HurFungerar />
      <Fotnot />
    </div>
  );
}

export default function App() {
  const { affischer, sakfragor } = parseAll();

  return (
    <BrowserRouter>
      <div style={{
        background: PAPPER,
        minHeight: "100vh",
        color: TEXT_PRIMAR,
        fontFamily: FONT_SANS,
      }}>
        <Navbar />
        <div style={WRAPPER_STYLE}>
          <Routes>
            <Route path="/" element={<Forsida affischer={affischer} sakfragor={sakfragor} />} />
            <Route path="/sakfraga/:slug" element={<SakfragaView sakfragor={sakfragor} />} />
            <Route path="/partikarta" element={
              <div style={{
                padding: "60px 40px",
                fontFamily: FONT_SANS,
                color: TEXT_LJUS,
                fontStyle: "italic",
              }}>
                Partikartan — kommer snart.
              </div>
            } />
            <Route path="/citat" element={
              <div style={{
                padding: "60px 40px",
                fontFamily: FONT_SANS,
                color: TEXT_LJUS,
                fontStyle: "italic",
              }}>
                Citat-arkivet — kommer snart.
              </div>
            } />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
