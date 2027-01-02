import { JsonLd } from '@/components/seo/JsonLd'
import { FAQ_ITEMS, faqPageSchema } from '@/lib/seo'

export function FaqSection() {
  return (
    <section id="faq" className="py-16 sm:py-24 px-5 sm:px-8 lg:px-12">
      <JsonLd data={faqPageSchema(FAQ_ITEMS)} />
      <div className="max-w-[960px] mx-auto">
        <p className="radar-kicker mb-4">
          <span className="dot" aria-hidden />
          Questions
        </p>
        <h2 className="type-section-title mb-2">Frequently asked questions</h2>
        <span className="radar-rule mb-8" aria-hidden />
        <p className="type-lead-sm text-ink-500 mb-8">
          Quick answers about Art Radar, Dubai exhibitions, UAE galleries, and regional art prizes.
        </p>
        <dl className="border-t border-ink-300">
          {FAQ_ITEMS.map((item) => (
            <div key={item.question} className="border-b border-ink-300 py-6">
              <dt className="font-display text-xl font-bold text-ink-900 mb-2">{item.question}</dt>
              <dd className="type-body text-ink-600 max-w-[70ch]">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
