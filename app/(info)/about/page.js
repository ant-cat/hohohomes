import JsonLd from "../../JsonLd";
import { SITE_URL, SHORT_DESCRIPTION, webAppJsonLd, breadcrumbs } from "../../../lib/seo";
import { PH_LOGO, phLink } from "../../../lib/productHunt";

const title = "How HoHoHomes works · A free map of Christmas lights near you";
const description =
  "HoHoHomes is a free, crowd-sourced map of houses with Christmas lights across the US. Here's how to find lights near you tonight, add a house, and what we keep private.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/about" },
  openGraph: { title, description, url: "/about" },
  twitter: { title, description },
};

const FAQ = [
  [
    "How do I find Christmas lights near me?",
    "Open hohohomes.app on your phone. It starts on the whole country with glowing Hot Zones where houses with lights are clustered. Pinch in, or tap Lights near me. Tap a Hot Zone to fly in, then tap any light to see that house. Tap 🤩 to see only Showstoppers.",
  ],
  [
    "Is HoHoHomes free? Do I need an account?",
    "It's free, with no account, no sign-up and nothing to install. On an iPhone or Android phone you can add it to your home screen and open it like an app.",
  ],
  [
    "How do I add a house with Christmas lights?",
    "Tap \"I see lights here\", even while you're driving by. It lights up the block you're on, with no address needed, and you can undo it for 30 minutes. If you know the exact house, tap the glowing block and then \"Know the house? Pin it\". You can also search an address or tap the map.",
  ],
  [
    "How do I know the lights are on tonight?",
    "Anyone passing by can tap \"Lit Tonight\" on a house, and each card says when someone last did. Every house stays lit on the map, and each Lit Tonight or Worth the Drive vote makes it shine a little brighter.",
  ],
  [
    "What is a Showstopper?",
    "A house that three or more people have voted \"Worth the Drive\". Showstoppers get a bigger starburst on the map. Nothing ever ranks a house down.",
  ],
  [
    "Can I add a farm, park or business light show?",
    "Yes. After you add it, pick \"Public display\" and give it a name, like Sunny Acres Farm. Public displays get a gold star on the map and their own ⭐ filter. It shows on the map right away. Homes never get a name, so please only name a place that welcomes visitors.",
  ],
  [
    "Where does HoHoHomes work?",
    "Across the United States: the lower 48, Alaska, Hawaii and Puerto Rico. It started in Jacksonville, Florida in 2026.",
  ],
  [
    "What does HoHoHomes know about me?",
    "Nothing that identifies you. There are no accounts and no IP addresses are stored. A house is just a spot on the map with tags and timestamps. A public display also keeps a scrambled, one-way code for each person who named or confirmed it, so it can tell the second person from the first; the code can't be turned back into an address. Shared links and previews point at an area about 1 km across and never show a count under 3 houses. To see how many people visit and which features get used, the site runs Vercel Web Analytics, which uses no cookies, and Google Analytics, which does use cookies. Neither gets your exact location or anything you type.",
  ],
  [
    "When does the map reset?",
    "Each season starts fresh on January 15, so the map only shows this year's displays.",
  ],
];

export default function About() {
  const faqLd = {
    "@type": "FAQPage",
    mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            ...webAppJsonLd()["@graph"],
            { "@type": "AboutPage", "@id": `${SITE_URL}/about`, name: title, url: `${SITE_URL}/about`, about: { "@id": `${SITE_URL}/#app` } },
            faqLd,
            breadcrumbs([
              ["HoHoHomes", "/"],
              ["How it works", "/about"],
            ]),
          ],
        }}
      />
      <h1>How HoHoHomes works</h1>
      <p className="info-lead">{SHORT_DESCRIPTION}</p>
      <a className="info-button" href="/">
        Find lights near me
      </a>

      <h2>Find lights tonight</h2>
      <ul>
        <li>The map opens on the whole country. Pinch in, or tap Lights near me. Zoomed out, houses gather into glowing neighborhood Hot Zones.</li>
        <li>Zoom in and every house is a twinkling light. Tap one for its vibe tags and when it was last seen lit.</li>
        <li>Tap 🤩 for Showstoppers only, the displays people say are worth the drive.</li>
        <li>Tap ⭐ for public displays only: farms, parks, businesses and churches putting on a show.</li>
        <li>Share the map, or the area you're looking at, with the Share button.</li>
      </ul>

      <h2>Add the lights you spot</h2>
      <ul>
        <li>Tap &quot;I see lights here&quot; to light up the block you're on. One tap, no address, no sign-up.</li>
        <li>Know the exact house? Tap the glowing block and pin it.</li>
        <li>Tag the vibe: 🎶 Music Sync, 🎈 Inflatable Jungle, ✨ Clark Griswold, 🕯️ Classic &amp; Cozy.</li>
        <li>Passing a house that's already on the map? Tap &quot;Lit Tonight&quot; or &quot;Worth the Drive&quot;.</li>
      </ul>

      <aside className="ph-card" aria-label="HoHoHomes on Product Hunt">
        <div className="ph-card-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PH_LOGO} alt="HoHoHomes" width="56" height="56" />
          <div>
            <p className="ph-card-name">HoHoHomes</p>
            <p className="ph-card-tag">A crowd-sourced map of Christmas lights near you</p>
          </div>
        </div>
        <a className="ph-card-go" href={phLink("about_card")} target="_blank" rel="noopener">
          Check it out on Product Hunt →
        </a>
      </aside>

      <h2>Questions</h2>
      <dl className="info-faq">
        {FAQ.map(([q, a]) => (
          <div key={q}>
            <dt>{q}</dt>
            <dd>{a}</dd>
          </div>
        ))}
      </dl>

      <h2>Looking for a city?</h2>
      <p>
        See <a href="/lights">Christmas lights by city</a>, or just <a href="/">open the map</a>.
      </p>
    </>
  );
}
