import { useSiteStore } from '../lib/siteStore'

export default function Outlets() {
  const { locations } = useSiteStore()
  const primary = locations.find((l) => l.is_primary && l.is_active) ?? locations.find((l) => l.is_active) ?? locations[0]
  const mapSrc = primary?.map_embed || 'https://maps.google.com/maps?q=Kalanki,Kathmandu,Nepal&z=15&output=embed'
  const title = primary ? `Koila Sekuwa Location - ${primary.name}` : 'Koila Sekuwa Location - Kalanki, Kathmandu'

  return (
    <div className="bg-page pt-[84px]">
      {/* Full height map */}
      <section className="relative h-[calc(100vh-84px)] min-h-[600px]">
        <iframe
          title={title}
          src={mapSrc}
          className="h-full w-full border-0"
          loading="lazy"
          allowFullScreen
        />
      </section>
    </div>
  )
}
