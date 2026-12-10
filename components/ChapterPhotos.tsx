import Image from "next/image";

// Photos of the chapter at events, each with what a member gets out of it. Add a photo: put it in public/images/events
// and add a line here.
const PHOTOS = [
  { src: "/images/events/danger-zone-summit.jpg", caption: "Danger Zone Summit conference", benefit: "Get career-ready", alt: "A large group of NSBE members in business attire posed on a wide indoor staircase" },
  { src: "/images/events/afrotech.jpg", caption: "AfroTech", benefit: "Meet employers", alt: "Chapter members with conference badges taking a group selfie outside the AfroTech venue" },
  { src: "/images/events/cookout.jpg", caption: "Chapter cookout", benefit: "Find your people", alt: "Members gathered under a white tent around tables of food at the NSBE cookout" },
  { src: "/images/events/volunteering.jpg", caption: "Volunteer events every month", benefit: "Give back", alt: "Two members raking and leaf-blowing a wooded lot during a volunteer day" },
];

export function ChapterPhotos({ label = "Chapter life" }: { label?: string }) {
  return <ul className="chapter-photos" aria-label={label}>
    {PHOTOS.map((p) => <li key={p.src}>
      <figure>
        <Image src={p.src} alt={p.alt} fill sizes="(max-width: 53.125rem) 50vw, 25vw" />
        <figcaption><strong>{p.benefit}</strong><span>{p.caption}</span></figcaption>
      </figure>
    </li>)}
  </ul>;
}
