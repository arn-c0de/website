import type { Metadata } from 'next'
import { TagRoute, tagMetadata, tagParams } from '@/lib/routes/tag'

// Every tag page is known at build time; anything else is a 404.
export const dynamicParams = false
export const generateStaticParams = tagParams

export async function generateMetadata({ params }: { params: Promise<{ tag: string }> }): Promise<Metadata> {
  return tagMetadata((await params).tag, 'en')
}

export default async function Page({ params }: { params: Promise<{ tag: string }> }) {
  return <TagRoute tag={(await params).tag} locale="en" />
}
