import { copy } from "../copy";

export function SampleAnnotation() {
  return (
    <section aria-labelledby="sample-annotation-title" className="rounded-md border border-[#cfe0ea] bg-white/70 p-3">
      <h2 id="sample-annotation-title" className="text-sm font-extrabold text-[#172033]">
        {copy.sampleAnnotationTitle}
      </h2>
      <p className="mt-2 text-sm leading-6 text-[#4e5c73]">{copy.sampleExpected}</p>
    </section>
  );
}
