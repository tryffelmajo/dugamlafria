// Enkel frontmatter-parser som fungerar i webbläsaren (ingen Node.js krävs)
function parseFrontmatter(raw) {
  const match = raw.match(/^---\n([\s\S]+?)\n---\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };

  const yamlStr = match[1];
  const body = match[2];

  const meta = {};
  for (const line of yamlStr.split("\n")) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    const val = line.slice(colonIdx + 1).trim().replace(/^["']|["']$/g, "");
    meta[key] = val;
  }

  return { meta, body };
}

function extractSection(body, heading) {
  const regex = new RegExp(`## ${heading}\\n([\\s\\S]*?)(?=\\n## |$)`);
  const match = body.match(regex);
  return match ? match[1].trim() : "";
}

// Plockar ut en sektion från body och matchar antingen nästa ## -rubrik
// eller slutet av filen. Används av parseAffisch där sektioner kan vara sist.
function extractAffischSection(body, heading) {
  const regex = new RegExp(`## ${heading}\\n([\\s\\S]+?)(?=\\n## |$)`);
  const match = body.match(regex);
  return match ? match[1].trim() : "";
}

export function parseSakfraga(raw) {
  const { meta, body } = parseFrontmatter(raw);

  const vetViRaw = extractSection(body, "Det här vet vi");
  const vetVi = vetViRaw
    .split("\n")
    .filter((l) => l.startsWith("- "))
    .map((l) => {
      const text = l.replace(/^- /, "");
      const boldMatch = text.match(/\*\*(.+?)\*\*\s*—\s*(.+)/);
      if (boldMatch) return { siffra: boldMatch[1], forklaring: boldMatch[2] };
      return { siffra: "", forklaring: text };
    });

  const partiRaw = extractSection(body, "Vad partierna säger");
  const partiBlocks = partiRaw.split(/\n(?=### )/).filter(Boolean);
  const partier = partiBlocks.map((block) => {
    const headerMatch = block.match(/### (.+?) — (.+)/);
    const citatMatch = block.match(/> "(.+?)"/s);
    const kallMatch = block.match(/— \[(.+?)\]\((.+?)\)/);
    const notMatch = block.match(/Notering: (.+)/);
    return {
      namn: headerMatch ? headerMatch[1] : "",
      position: headerMatch ? headerMatch[2] : "",
      citat: citatMatch ? citatMatch[1] : "",
      kallLabel: kallMatch ? kallMatch[1] : "",
      kallUrl: kallMatch ? kallMatch[2] : "",
      notering: notMatch ? notMatch[1] : "",
    };
  });

  const handerRaw = extractSection(body, "Två händer, två fötter");
  const vansterMatch = handerRaw.match(/\*\*Vänster säger:\*\*\n([\s\S]+?)(?=\n\*\*Höger säger)/);
  const hogerMatch = handerRaw.match(/\*\*Höger säger:\*\*\n([\s\S]+?)$/);

  const gravRaw = extractSection(body, "Gräv vidare själv");
  const gravLinks = gravRaw
    .split("\n")
    .filter((l) => l.startsWith("- "))
    .map((l) => {
      const linkMatch = l.match(/\*\*(.+?)\*\*.*?:\s*(.+?)\s*—\s*\[.+?\]\((.+?)\)/);
      if (linkMatch) return { kalla: linkMatch[1], beskrivning: linkMatch[2], url: linkMatch[3] };
      const simpleLink = l.match(/\[(.+?)\]\((.+?)\)/);
      if (simpleLink) return { kalla: "", beskrivning: simpleLink[1], url: simpleLink[2] };
      return null;
    })
    .filter(Boolean);

  return { meta, vetVi, partier,
    vanster: vansterMatch ? vansterMatch[1].trim() : "",
    hoger: hogerMatch ? hogerMatch[1].trim() : "",
    gravLinks,
  };
}

export function parseAffisch(raw) {
  const { meta, body } = parseFrontmatter(raw);

  // Plocka ut huvudsektioner. Använder extractAffischSection som
  // fungerar även för sista sektionen i filen.
  const huvudtext = extractAffischSection(body, "Huvudtext");
  const spegling = extractAffischSection(body, "Spegling");
  const underrad = extractAffischSection(body, "Underrad");
  const kallaRaw = extractAffischSection(body, "Källa");

  // "Källa"-sektionen kan ha flera rader. Vi snyggar till den till en
  // läsbar enradskälla genom att slå ihop till ett mellanslag och rensa
  // markdown-fettstil. Långa flerstycken-källor får renderas som de är.
  const kalla = kallaRaw
    .replace(/\*\*/g, "")          // ta bort fetstil
    .replace(/\n+/g, " · ")        // mellanrum mellan rader till bullets
    .replace(/\s+/g, " ")          // normalisera mellanslag
    .trim();

  return {
    meta,
    huvudtext,
    spegling,
    underrad,
    kalla,
  };
}

export const fargMap = {
  amber:  { bg: "#FFF8ED", accent: "#BA7517", text: "#412402" },
  teal:   { bg: "#E1F5EE", accent: "#0F6E56", text: "#04342C" },
  purple: { bg: "#EEEDFE", accent: "#534AB7", text: "#26215C" },
  pink:   { bg: "#FBEAF0", accent: "#993556", text: "#4B1528" },
  gray:   { bg: "#F1EFE8", accent: "#5F5E5A", text: "#2C2C2A" },
  blue:   { bg: "#E6F1FB", accent: "#185FA5", text: "#042C53" },
  green:  { bg: "#EAF3DE", accent: "#3B6D11", text: "#173404" },
  red:    { bg: "#FCEBEB", accent: "#A32D2D", text: "#501313" },
  coral:  { bg: "#FAECE7", accent: "#993C1D", text: "#4A1B0C" },
};
