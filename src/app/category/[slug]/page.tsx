import { Suspense } from "react"
import { notFound } from "next/navigation"
import { BrowsePage } from "@/components/marketplace/browse-page"
import { ItemGridSkeleton } from "@/components/marketplace/item-grid"
import { getCategoryName, isValidCategory } from "@/lib/constants"

export default function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <div className="h-9 w-64 animate-pulse rounded bg-muted" />
          <ItemGridSkeleton />
        </div>
      }
    >
      <CategoryContent params={params} />
    </Suspense>
  )
}

async function CategoryContent({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  if (!isValidCategory(slug)) notFound()

  return (
    <BrowsePage
      title={getCategoryName(slug)}
      subtitle={`Browse ${getCategoryName(slug).toLowerCase()} listings near you.`}
      category={slug}
    />
  )
}
