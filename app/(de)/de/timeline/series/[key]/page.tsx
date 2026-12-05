import type { Metadata } from 'next'
import { SeriesRoute, seriesMetadata, seriesParams } from '@/lib/routes/series'

// Every series page is known at build time; anything else is a 404.
export const dynamicParams = false
export const generateStaticParams = seriesParams

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  return seriesMetadata((await params).key, 'de')
}

export default async function Page({ params }: { params: Promise<{ key: string }> }) {
  return <SeriesRoute seriesKey={(await params).key} locale="de" />
}
