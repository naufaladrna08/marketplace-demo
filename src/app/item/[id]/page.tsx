import { Suspense } from "react"
import {
  ItemDetail,
  ItemDetailSkeleton,
} from "@/components/marketplace/item-detail"

export default function ItemPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<ItemDetailSkeleton />}>
      <ItemContent params={params} />
    </Suspense>
  )
}

async function ItemContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ItemDetail id={id} />
}
