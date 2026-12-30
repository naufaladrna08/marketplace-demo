import Link from "next/link"
import { Car, ChevronRight, Home, Package } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const listingTypes = [
  {
    title: "Item for sale",
    description: "Electronics, furniture, clothes, books, and more.",
    href: "/create/item",
    icon: Package,
  },
  {
    title: "Vehicle for sale",
    description: "Cars, motorcycles, bikes, and parts.",
    href: "/create/item?category=vehicles",
    icon: Car,
  },
  {
    title: "Home & Garden",
    description: "Furniture, decor, tools, and outdoor gear.",
    href: "/create/item?category=home",
    icon: Home,
  },
]

export default function CreatePage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          What are you listing?
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a listing type to get started.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {listingTypes.map((type) => {
          const Icon = type.icon
          return (
            <Link key={type.title} href={type.href} className="group">
              <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:shadow-md">
                <CardHeader className="flex flex-row items-start justify-between gap-3">
                  <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon className="size-6" />
                  </span>
                  <ChevronRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </CardHeader>
                <CardContent className="flex flex-col gap-1">
                  <CardTitle className="text-lg">{type.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {type.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
