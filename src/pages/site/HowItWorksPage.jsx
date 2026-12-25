import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { FAQS, FaqList, Reveal, usePageTitle } from './shared.jsx'

const STEPS = [
  ['Call or WhatsApp', 'Tell us the car, your dates, and where you need it.'],
  ['We deliver', 'Airport, home or hotel — the car comes to you.'],
  ['Hand over the key', 'Licence, ID and deposit. Then the car is yours.'],
  ['We collect', 'Done driving? We pick it up and return your deposit.'],
]

const NOTES = [
  'Licence + ID proof at handover.',
  'Deposit is refundable, returned at drop-off.',
  'Fuel, tolls and parking are yours, like your own car.',
  'No advance payment to book.',
]

export default function HowItWorksPage() {
  usePageTitle('How it works')
  return (
    <>
      <section className="container-x pb-20 pt-14 md:pt-20">
        <Reveal>
          <h1 className="h1 max-w-2xl">Renting takes one phone call.</h1>
        </Reveal>

        <div className="mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, text], i) => (
            <Reveal key={title} delay={i * 0.06}>
              <p className="num text-5xl font-semibold tracking-tight text-[#c6a15b]">{i + 1}</p>
              <h2 className="mt-4 text-lg font-semibold text-ink">{title}</h2>
              <p className="mt-1.5 text-[15px] leading-relaxed text-neutral-600">{text}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-20 overflow-hidden bg-cream md:mt-24">
          <img
            src="/images/fleet-lineup.webp"
            alt="V4 Cab rental cars lined up, ready for delivery"
            loading="lazy" decoding="async"
            className="aspect-[16/10] w-full object-cover md:aspect-[21/9]"
          />
        </Reveal>

        <div className="mt-20 grid gap-14 md:mt-24 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <h2 className="h2">Good to know</h2>
            <ul className="mt-6 space-y-3">
              {NOTES.map((n) => (
                <li key={n} className="flex gap-3 text-[15px] leading-relaxed text-neutral-700">
                  <span className="mt-[9px] h-1.5 w-1.5 flex-none bg-[#c6a15b]" aria-hidden="true" />
                  {n}
                </li>
              ))}
            </ul>
            <Link to="/cars" className="text-link mt-8 inline-flex min-h-11 items-center gap-2 text-[15px]">
              See cars <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="h2">Questions</h2>
            <div className="mt-6">
              <FaqList items={FAQS} />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
