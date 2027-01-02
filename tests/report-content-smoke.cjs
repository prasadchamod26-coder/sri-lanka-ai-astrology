const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  getKundli,
  Observer
} = require("@prisri/jyotish");

const source = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
assert.match(source, /const gregorianMonths\s*=\s*\{/);
assert.match(source, /si:\s*\["ජනවාරි".*"දෙසැම්බර්"\]/);
assert.match(source, /ta:\s*\["ஜனவரி".*"டிசம்பர்"\]/);
assert.match(source, /const formatDate=value=>/);
assert.match(source, /const formatMonth=value=>/);
assert.match(source, /const lifeFocus\s*=\s*\{/);
assert.match(source, /lord=signLords\[houseSignIndex\]/);
assert.ok(source.indexOf("const signLords=") < source.indexOf("const lifeRows="), "house rulers must be initialised before life readings are built");
assert.match(source, /const simpleLifeRows=/, "main report should use plain-language life summaries");
const pageStart = source.indexOf(" const pages=[");
const pageEnd = source.indexOf("\n ];\n const win=window.open", pageStart);
assert.ok(pageStart >= 0 && pageEnd > pageStart, "plain-language report pages should be present");
const reportPages = source.slice(pageStart, pageEnd);
assert.match(reportPages, /simpleLifeRows/);
assert.match(reportPages, /Exact ascendant degree/);
assert.match(reportPages, /Planet positions and dasha periods normally stay the same/);
assert.match(source, /ග්‍රහයන්ගේ පිහිටීම්, චන්ද්‍ර රාශිය සහ දශා කාල සාමාන්‍යයෙන් වෙනස් වෙන්නේ නැහැ/);
assert.match(reportPages, /මුදල් සහ රැකියාව ගැන මඟපෙන්වීම/);
assert.match(reportPages, /සැලකිලිමත් විය යුතු දේ සහ ඔබට කළ හැකි දේ/);
assert.doesNotMatch(reportPages, /planetDetails|positionRows|transitHtml/, "technical planetary tables and transit calculations must not appear in the main reader report");
assert.match(source, /දශා කාලය කියන්නේ උපන් වේලාව අනුව/);
assert.match(source, /A dasha is a time period calculated from the birth details/);
assert.match(source, /தசைக் காலம் என்பது பிறந்த நேரத்தின் அடிப்படையில்/);
assert.match(source, /මෙම ග්‍රහයා සම්ප්‍රදායිකව සම්බන්ධ කරන ජීවිත අංශ/);
assert.match(source, /Life areas traditionally linked with this planet/);
assert.match(source, /இந்த கிரகம் பாரம்பரியமாகத் தொடர்புடைய வாழ்க்கைப் பகுதிகள்/);
assert.match(source, /ග්‍රහයන්ගේ පිහිටීම ගණනය කිරීමට ශ්‍රී ලංකාවේ බහුලව භාවිත වන ලහිරි/);
assert.match(source, /Planet positions use the commonly used Lahiri calculation/);
assert.match(source, /கிரக நிலைகள் பொதுவாகப் பயன்படுத்தப்படும் லஹிரி/);
assert.doesNotMatch(source, /Rules houses:/, "technical house-ruler list must be replaced with plain-language life areas");

assert.doesNotMatch(source, /DateTimeFormat\(v==="si"\?"si-LK"/, "legacy locale month formatting must not return");

const birth = new Date("1997-06-06T04:50:00.000Z");
const chart = getKundli(birth, new Observer(6.9271, 79.8612, 0), {
  ayanamsa: "lahiri",
  houseSystem: "whole_sign"
});
const signLords = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
const rulerHouse = house => {
  const houseSign = ((chart.ascendant.rashi + house - 2 + 12) % 12) + 1;
  const ruler = signLords[houseSign - 1];
  const planet = chart.planets[ruler];
  assert.ok(planet, `missing ruler planet ${ruler} for house ${house}`);
  return ((planet.rashi - chart.ascendant.rashi + 12) % 12) + 1;
};
assert.equal(rulerHouse(10), 3, "10th-house ruler Mars should be in the 3rd house for the reference chart");
assert.equal(rulerHouse(2), 11, "2nd-house ruler Sun should be in the 11th house for the reference chart");
assert.equal(rulerHouse(7), 9, "7th-house ruler Saturn should be in the 9th house for the reference chart");
assert.equal(rulerHouse(4), 12, "4th-house ruler Venus should be in the 12th house for the reference chart");
assert.equal(rulerHouse(5), 3, "5th-house ruler Mars should be in the 3rd house for the reference chart");

const monthNames = {
  si: ["ජනවාරි", "පෙබරවාරි", "මාර්තු", "අප්‍රේල්", "මැයි", "ජූනි", "ජූලි", "අගෝස්තු", "සැප්තැම්බර්", "ඔක්තෝබර්", "නොවැම්බර්", "දෙසැම්බර්"],
  ta: ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
};
for (const months of Object.values(monthNames)) assert.equal(months.length, 12);
process.stdout.write("Personalised report content and Gregorian month smoke test passed.\\n");

assert.match(source, /buildGuidance\(\{chart:c,activeMaha,activeAntar,futureAntars\}\)/);
assert.match(source, /ඔබේ ආර්ථිකය සහ රැකියාව සඳහා කාල මඟපෙන්වීම/);
assert.match(source, /தற்போதைய தசைக் காலங்களின் கருப்பொருள்கள்/);
assert.match(source, /Timing guidance for money and career/);
assert.match(source, /දැනට පවතින ග්‍රහ කාලයට අදාළ කැමැත්තෙන් කළ හැකි ආගමික පිළිවෙත්/);

assert.match(source, /financeSupport:/, "finance periods need a distinct supportive label");
assert.match(source, /careerSupport:/, "career periods need a distinct supportive label");
assert.match(source, /levelText\(guidance\.current\?\.financeScore\?\?null,"finance"\)/);
assert.match(source, /levelText\(guidance\.current\?\.careerScore\?\?null,"career"\)/);
assert.match(source, /periodList\(guidance\.financialWindows,"finance"\)/);
assert.match(source, /periodList\(guidance\.careerWindows,"career"\)/);
assert.match(source, /const periodList=\(items,area\)/, "each upcoming period should include area-specific practical advice");
