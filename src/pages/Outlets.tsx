import { useSiteStore } from '../lib/siteStore'
import { MAIN_MAP_EMBED } from '../lib/defaultData'

export default function Outlets() {
  const { locations } = useSiteStore()
  const primary = locations.find((l) => l.is_primary && l.is_active) ?? locations.find((l) => l.is_active) ?? locations[0]
  const mapSrc = primary?.map_embed || MAIN_MAP_EMBED
  const title = primary ? `Koila Sekuwa Location - ${primary.name}` : 'Koila Sekuwa Location - Devkota Sadak, Kathmandu'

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
