import { ArrowRight, Car, MapPin, ShoppingBag, Utensils } from 'lucide-react'
import { useSiteStore } from '../lib/siteStore'
import { Reveal } from './ui'

export default function OurLocation() {
  const { locations } = useSiteStore()
  const loc = locations.find((l) => l.is_primary && l.is_active) ?? locations.find((l) => l.is_active) ?? locations[0]
  const name = loc?.name ?? 'Kalanki, Kathmandu'
  const address = loc?.address ?? 'Ring Road, Kalanki-14 (Opposite to Bus Park)'
  const description = loc?.description
  const mapLink = loc?.map_link || 'https://www.google.com/maps/search/?api=1&query=Kalanki+Kathmandu'
  const image = loc?.image || '/images/interior-1.jpg'
  return (
    <section className="bg-page py-10 md:py-14" aria-labelledby="our-location-heading">
      <div className="container-x grid items-center gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14">
        {/* ---------- left: details ---------- */}
        <Reveal>
          <div className="flex items-center gap-3.5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#FDECEC]">
              <MapPin className="h-6 w-6 text-[#C80000]" strokeWidth={2.4} aria-hidden />
            </span>
            <h2
              id="our-location-heading"
              className="font-sans text-4xl font-extrabold italic tracking-tight text-[#1E1412] sm:text-[44px]"
            >
              Our <span className="text-[#D10000]">Location</span>
            </h2>
          </div>

          <span aria-hidden className="mt-3.5 block h-[3.5px] w-16 rounded-full bg-[#D10000]" />

          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-ink/80">
            {description || (
              <>
                Visit our outlet and enjoy authentic <strong className="font-bold text-[#1E1412]">Koila Sekuwa</strong>, delicious food, and a great dine-in experience.
              </>
            )}
          </p>

          <div className="mt-6 flex max-w-md items-center gap-3.5 rounded-2xl bg-[#FDF0EE] px-5 py-4">
            <MapPin className="h-7 w-7 shrink-0 text-[#C80000]" strokeWidth={2.3} aria-hidden />
            <div>
              <p className="text-[18px] font-extrabold leading-snug text-[#1E1412]">{name}</p>
              <p className="text-sm text-ink/70">{address}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm font-semibold text-[#1E1412] sm:gap-5">
            <span className="inline-flex items-center gap-2">
              <Utensils className="h-4 w-4 text-[#C80000]" strokeWidth={2.2} aria-hidden />
              Dine-in
            </span>
            <span aria-hidden className="h-4 w-px bg-black/15" />
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-[#C80000]" strokeWidth={2.2} aria-hidden />
              Takeaway
            </span>
            <span aria-hidden className="h-4 w-px bg-black/15" />
            <span className="inline-flex items-center gap-2">
              <Car className="h-4 w-4 text-[#C80000]" strokeWidth={2.2} aria-hidden />
              Parking
            </span>
          </div>

          <div className="mt-7">
            <a
              href={mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 rounded-full bg-[#C80000] px-8 py-3.5 text-base font-bold text-white shadow-[0_10px_24px_-8px_rgba(200,0,0,0.55)] transition hover:-translate-y-0.5 hover:bg-[#A80000] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C80000]/30"
            >
              View on Map
              <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2.4} aria-hidden />
            </a>
          </div>
        </Reveal>

        {/* ---------- right: outlet photo with red corner accents ---------- */}
        <Reveal delay={0.12}>
          <div className="relative mx-auto max-w-[640px] p-2.5 sm:p-3">
            {/* top-left red accent */}
            <span
              aria-hidden
              className="absolute left-0 top-0 h-[55%] w-[48%] rounded-tl-[36px] rounded-tr-[14px] rounded-bl-[14px] bg-[#C80000]"
            />
            {/* bottom-right red accent */}
            <span
              aria-hidden
              className="absolute bottom-0 right-0 h-[55%] w-[48%] rounded-br-[36px] rounded-bl-[14px] rounded-tr-[14px] bg-[#C80000]"
            />
            <div className="relative overflow-hidden rounded-[26px] bg-white shadow-[0_24px_50px_-20px_rgba(60,10,0,0.35)] ring-4 ring-white">
              <img
                src={image}
                alt={`Koila Sekuwa dining room in ${name}`}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
