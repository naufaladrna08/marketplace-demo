import Link from "next/link"
import {
  BookOpen,
  Car,
  Dumbbell,
  Gamepad2,
  Home,
  Laptop,
  Shapes,
  Shirt,
  Sofa,
  Store,
  type LucideIcon,
} from "lucide-react"
import { CATEGORIES } from "@/lib/constants"

const ICONS: Record<string, LucideIcon> = {
  laptop: Laptop,
  sofa: Sofa,
  shirt: Shirt,
  car: Car,
  book: BookOpen,
  dumbbell: Dumbbell,
  gamepad: Gamepad2,
  home: Home,
  shapes: Shapes,
}

export function Sidebar() {
  return (
    <>
      <nav
        aria-label="Categories"
        className="flex gap-2 overflow-x-auto border-b px-4 py-3 md:hidden"
      >
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-sm font-medium hover:bg-muted"
        >
          <Store className="size-4" />
          All
        </Link>
        {CATEGORIES.map((category) => {
          const Icon = ICONS[category.icon] ?? Shapes
          return (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-sm font-medium hover:bg-muted"
            >
              <Icon className="size-4" />
              {category.name}
            </Link>
          )
        })}
      </nav>

      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 flex-col gap-1 overflow-y-auto border-r p-4 md:flex">
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Categories
        </p>
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Store className="size-4" />
          All categories
        </Link>
        {CATEGORIES.map((category) => {
          const Icon = ICONS[category.icon] ?? Shapes
          return (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Icon className="size-4" />
              {category.name}
            </Link>
          )
        })}
      </aside>
    </>
  )
}
