import type { Metadata } from 'next'
import { ReviewRoute, reviewMetadata, reviewParams } from '@/lib/routes/review'

// Every year with a review is known at build time; anything else is a 404.
export const dynamicParams = false
export const generateStaticParams = reviewParams

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }): Promise<Metadata> {
  return reviewMetadata((await params).year, 'en')
}

export default async function Page({ params }: { params: Promise<{ year: string }> }) {
  return <ReviewRoute year={(await params).year} locale="en" />
}
