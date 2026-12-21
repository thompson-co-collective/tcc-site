const exhibits = {
  media: {
    title:"Enterprise media strategy", file:"enterprise-media-strategy",
    caption:"Candice managed $16.3M in annual recruitment media. The team reallocated budget weekly as hiring priorities changed. Selected programs reported 20–60% more qualified applicants and an 18% reduction in cost per hire. These results apply to selected programs only.",
    alt:"Weekly media decisions moved from forecasts to priority roles and markets, channel activation and performance reviews."
  },
  attribution: {
    title:"Attribution & measurement", file:"attribution-measurement",
    caption:"The team rebuilt about 70,000 weekly reporting rows across 25 fields to connect spend to requisitions, applications and hires. The team could then report source of hire and cost per hire against media spend.",
    alt:"Six measurement layers connect the ATS, requisition distribution, media, candidate experience, tracking and reporting."
  }
};
export function WorkExhibit({type}:{type:keyof typeof exhibits}) {
  const work=exhibits[type];
  const path="/assets/work/"+work.file+".webp";
  return <figure className="mt-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
    <a href={path} target="_blank" rel="noopener noreferrer" className="block">
      <img src={path} alt={work.alt} loading="lazy" decoding="async" width="1920" height="1080" className="w-full rounded" />
      <span className="inline-block underline text-[#0E5A6A] mt-4">Open {work.title} at full size (new tab)</span>
    </a>
    <figcaption className="max-w-3xl mt-3 text-[#384655]"><strong>Candice Thompson · Prior agency work at Shaker Recruitment Marketing.</strong> {work.caption}</figcaption>
    {type === "attribution" && <a href="https://candice.thompsoncollective.co/hr-tech/" className="inline-block underline text-[#0E5A6A] mt-3">Read the source-to-hire case study</a>}
  </figure>;
}
