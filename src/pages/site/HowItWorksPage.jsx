import { Link } from 'react-router-dom'
import {
  BadgeCheck, CalendarClock, Fuel, IdCard, KeyRound, MapPin, Phone, Plane, ShieldCheck, Wallet,
} from 'lucide-react'
import { AREAS, CtaBand, Eyebrow, FAQS, FaqList, Reveal, SectionHead, useSite, usePageTitle } from './shared.jsx'

const STEPS = [
  { n: '1', icon: Phone, title: 'Call or WhatsApp us',
    text: 'Pick a car from the fleet page, then call or WhatsApp with three things: the car, the date and time you need it, and where to bring it. There is no app, no sign-up and no advance payment just to reserve.' },
  { n: '2', icon: Plane, title: 'We bring the car to you',
    text: 'Landing at Calicut International Airport? Share your flight number and we wait outside arrivals with the car. In the city, we deliver to your home, hotel or office at the time agreed on the call.' },
  { n: '3', icon: IdCard, title: 'Quick paperwork at handover',
    text: 'Show your valid driving licence and one ID proof. We walk around the car together, note the fuel level and odometer, you pay the rent and refundable deposit, and sign a simple rental note. It takes a few minutes.' },
  { n: '4', icon: KeyRound, title: 'Drive, then we collect',
    text: 'The car is yours for the rental period — one day or many. When you are done, we collect it from the airport or wherever you say, check it with you, settle any extra-km or toll amount, and return your deposit.' },
]

const RULES = [
  { icon: IdCard, title: 'Documents needed',
    text: 'A valid driving licence (Indian, or an international driving permit along with your home licence) and one government ID proof such as Aadhaar or passport. The person driving must be the person named on the licence. Carry the originals while driving.' },
  { icon: Wallet, title: 'Deposit and refund',
    text: 'Every car has a refundable security deposit, printed on its page. You pay it at handover. When the car returns in the same condition, the deposit is returned to you at drop-off, after settling any agreed amount such as extra kilometres or Fastag tolls.' },
  { icon: Fuel, title: 'Fuel, toll and parking',
    text: 'Like your own car, fuel, tolls and parking during the rental are yours. We note the fuel level together at handover and again at return, so there is no argument about it later.' },
  { icon: MapPin, title: 'Delivery areas',
    text: 'Standard delivery and collection cover Calicut city and Calicut International Airport. Need the car delivered outside the city, or planning a long trip? Tell us on the call and we will work out the details with you.' },
  { icon: ShieldCheck, title: 'Kilometres included',
    text: 'Each rental day includes a set number of kilometres, shown on the car (usually 200–250 km). Drive more and the extra kilometres are charged at the small per-km rate listed on the car page — agreed before you start, never a surprise.' },
  { icon: CalendarClock, title: 'Extensions and late return',
    text: 'Need the car longer? Call before your return time and extend at the same per-day rate, subject to the next booking. Running late, tell us as early as you can — short delays are usually fine, longer ones are charged pro-rata or as an extra day, confirmed on the call.' },
  { icon: BadgeCheck, title: 'Cancellation and changes',
    text: 'No advance is taken, so cancelling is simple: call or WhatsApp as early as possible so we can release the car for someone else. Changing the date or switching cars is fine subject to availability.' },
  { icon: ShieldCheck, title: 'Insurance and papers',
    text: 'Cars are handed over with valid insurance and registration papers kept in the vehicle. If anything happens on the road, call us immediately and we will guide you on the next steps before you move the car.' },
]

export default function HowItWorksPage() {
  usePageTitle('How it works')
  const { settings } = useSite()
  return (
    <>
      <section className="border-b border-neutral-200 bg-white">
        <div className="container-x py-8 lg:py-10">
          <Reveal>
            <Eyebrow>How it works</Eyebrow>
            <h1 className="h1 mt-2">Call, we deliver, you drive</h1>
            <p className="lead mt-2 max-w-2xl">
              Renting a self-drive car in Calicut takes one phone call. No rental counter,
              no queue, no advance payment. Here is exactly how it works, what you need,
              and the rules in plain words.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="container-x py-12 lg:py-14">
        <div className="grid items-start gap-10 lg:grid-cols-[1.5fr_1fr]">
          <ol className="grid gap-px border border-neutral-200 bg-neutral-200 sm:grid-cols-2">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.05} className="bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="flex h-7 w-7 items-center justify-center bg-ink text-sm font-bold text-white">{s.n}</span>
                  <s.icon className="h-5 w-5 text-[#9a7a3f]" strokeWidth={1.7} />
                </div>
                <h2 className="h3 mt-4">{s.title}</h2>
                <p className="body-text mt-1.5">{s.text}</p>
              </Reveal>
            ))}
          </ol>
          <Reveal delay={0.08}>
            <img src="/images/key-handover.webp" width="1280" height="720"
              alt="Key in your hand — we deliver, you drive" loading="lazy" decoding="async"
              className="aspect-[16/10] w-full border border-neutral-200 object-cover" />
            <div className="mt-4 border border-neutral-200 bg-white p-5">
              <h2 className="h3">Keep handy when you call</h2>
              <ul className="tick-list mt-3">
                <li>Which car, and for how many days</li>
                <li>Delivery place and time (flight number if airport)</li>
                <li>Your driving licence and one ID proof</li>
                <li>Rent + refundable deposit for handover</li>
              </ul>
              <Link to="/cars" className="btn btn-dark btn-sm mt-5">See cars &amp; prices</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-neutral-200 bg-white">
        <div className="container-x py-12 lg:py-14">
          <SectionHead eyebrow="The fine print, in plain words" title="Documents, deposit and rules"
            text="Everything that matters, written the way we would explain it on the phone. If anything is unclear, ask us before you book." />
          <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {RULES.map((r, i) => (
              <Reveal key={r.title} delay={(i % 2) * 0.05}>
                <div className="flex gap-3.5">
                  <r.icon className="mt-0.5 h-5 w-5 flex-none text-[#9a7a3f]" strokeWidth={1.7} />
                  <div>
                    <h3 className="h3">{r.title}</h3>
                    <p className="body-text mt-1.5">{r.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 grid gap-8 border border-neutral-200 bg-paper p-5 sm:p-6 lg:grid-cols-2">
            <div>
              <h3 className="h3">Where we deliver</h3>
              <p className="body-text mt-1.5">{settings.serviceArea} as standard, including:</p>
              <ul className="mt-3 grid gap-y-2 sm:grid-cols-2">
                {AREAS.map((a) => (
                  <li key={a} className="flex items-start gap-2 text-sm text-neutral-700">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 flex-none text-[#9a7a3f]" /> {a}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="h3">At a glance</h3>
              <div className="mt-3 overflow-x-auto border border-neutral-200 bg-white">
                <table className="data-table">
                  <tbody>
                    <tr><td className="text-neutral-600">Advance to book</td><td className="font-semibold text-ink">None</td></tr>
                    <tr><td className="text-neutral-600">Documents</td><td className="font-semibold text-ink">Licence + 1 ID</td></tr>
                    <tr><td className="text-neutral-600">Km included</td><td className="font-semibold text-ink">200–250 km/day</td></tr>
                    <tr><td className="text-neutral-600">Deposit</td><td className="font-semibold text-ink">Refundable</td></tr>
                    <tr><td className="text-neutral-600">Airport delivery</td><td className="font-semibold text-ink">24×7, pre-booked</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-12 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <Reveal>
            <SectionHead eyebrow="Questions" title="Frequently asked questions"
              text="Anything else on your mind? One call answers everything — no question is too small before you book." />
            <img src="/images/fleet-lineup.webp" width="1280" height="720"
              alt="V4 rental fleet with per-day pricing" loading="lazy" decoding="async"
              className="mt-6 aspect-[16/10] w-full border border-neutral-200 object-cover" />
          </Reveal>
          <Reveal delay={0.08}>
            <FaqList items={FAQS} />
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
