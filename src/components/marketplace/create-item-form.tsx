"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Sparkles,
  Upload,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createListing, uploadListingImage } from "@/lib/api"
import {
  CATEGORIES,
  DEFAULT_LOCATION,
  formatPrice,
  getCategoryName,
  isValidCategory,
} from "@/lib/constants"
import {
  normalizeListingInput,
  validateListingInput,
} from "@/lib/validation"

const MAX_IMAGE_SIZE = 5 * 1024 * 1024

export function CreateItemForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const categoryParam = searchParams.get("category") ?? ""
  const initialCategory = isValidCategory(categoryParam) ? categoryParam : ""

  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [category, setCategory] = useState(initialCategory)
  const [location, setLocation] = useState(DEFAULT_LOCATION)
  const [description, setDescription] = useState("")
  const [sellerEmail, setSellerEmail] = useState("")

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  function selectImage(file: File | undefined) {
    setImageError(null)
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setImageError("Please choose an image file.")
      return
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("Image must be 5 MB or smaller.")
      return
    }
    setImageFile(file)
    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview)
    }
    setImagePreview(URL.createObjectURL(file))
  }

  function removeImage() {
    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview)
    }
    setImageFile(null)
    setImagePreview(null)
    setImageError(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragActive(false)
    selectImage(event.dataTransfer.files?.[0])
  }

  function resetForm() {
    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview)
    }
    setTitle("")
    setPrice("")
    setCategory(initialCategory)
    setLocation(DEFAULT_LOCATION)
    setDescription("")
    setSellerEmail("")
    setImageFile(null)
    setImagePreview(null)
    setImageError(null)
    setFieldErrors({})
    setFormError(null)
    setSubmitting(false)
    setDragActive(false)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const numericPrice = Number(price)
    const errors = validateListingInput({
      title,
      price: numericPrice,
      category,
      seller_email: sellerEmail,
      description,
      location,
    })
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }
    setFieldErrors({})
    setSubmitting(true)

    try {
      let imageUrl: string | null = null
      if (imageFile) {
        imageUrl = await uploadListingImage(imageFile)
      }

      const listing = await createListing(
        normalizeListingInput({
          title,
          price: numericPrice,
          category,
          seller_email: sellerEmail,
          description,
          location,
          image_url: imageUrl,
        }),
      )
      resetForm()
      router.push(`/item/${listing.id}`)
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Could not create listing.",
      )
      setSubmitting(false)
    }
  }

  const previewPrice = Number(price)
  const previewLocation = location.trim() || DEFAULT_LOCATION

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Create a listing
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Describe your item, set a price, and add a photo.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Photos</CardTitle>
            <CardDescription>Add up to one photo (5 MB max).</CardDescription>
          </CardHeader>
          <CardContent>
            {imagePreview ? (
              <div className="relative overflow-hidden rounded-lg border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Listing preview"
                  className="aspect-video w-full object-cover"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  aria-label="Remove photo"
                  className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white transition-colors hover:bg-black"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <div
                onDragOver={(event) => {
                  event.preventDefault()
                  setDragActive(true)
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  dragActive
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"
                }`}
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Upload className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-medium">
                    Drag and drop a photo, or click to browse
                  </p>
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG, GIF, or WebP up to 5 MB
                  </p>
                </div>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => selectImage(event.target.files?.[0])}
            />
            {imageError ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="size-3.5" />
                {imageError}
              </p>
            ) : null}
            {!imagePreview ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                <ImagePlus className="size-4" />
                Choose photo
              </button>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Item details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="What are you selling?"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                aria-invalid={Boolean(fieldErrors.title)}
              />
              {fieldErrors.title ? (
                <p className="text-xs text-destructive">{fieldErrors.title}</p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="price">Price (USD)</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.price)}
                />
                {fieldErrors.price ? (
                  <p className="text-xs text-destructive">{fieldErrors.price}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.category)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.category ? (
                  <p className="text-xs text-destructive">
                    {fieldErrors.category}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                placeholder={DEFAULT_LOCATION}
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                aria-invalid={Boolean(fieldErrors.location)}
              />
              {fieldErrors.location ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.location}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={5}
                placeholder="Condition, dimensions, pickup details..."
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                aria-invalid={Boolean(fieldErrors.description)}
              />
              {fieldErrors.description ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.description}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="seller-email">Contact email</Label>
              <Input
                id="seller-email"
                type="email"
                placeholder="you@example.com"
                value={sellerEmail}
                onChange={(event) => setSellerEmail(event.target.value)}
                aria-invalid={Boolean(fieldErrors.seller_email)}
              />
              {fieldErrors.seller_email ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.seller_email}
                </p>
              ) : null}
            </div>
          </CardContent>
        </Card>

        {formError ? (
          <p className="flex items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="size-4" />
            {formError}
          </p>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/")}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={submitting} size="lg">
            {submitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <CheckCircle2 className="size-4" />
            )}
            {submitting ? "Publishing..." : "Publish listing"}
          </Button>
        </div>
      </form>

      <div className="lg:sticky lg:top-24 lg:h-fit">
        <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
          <Sparkles className="size-4 text-primary" />
          Live preview
        </p>
        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <div className="relative aspect-square w-full overflow-hidden bg-muted">
            {imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imagePreview}
                alt=""
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center bg-gradient-to-br from-muted to-secondary text-muted-foreground">
                <ImagePlus className="size-12" />
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2 p-4">
            <p className="text-xl font-bold tracking-tight">
              {previewPrice > 0 && Number.isFinite(previewPrice)
                ? formatPrice(previewPrice)
                : "$0"}
            </p>
            <p className="font-medium leading-snug">
              {title.trim() || "Your listing title"}
            </p>
            <p className="text-xs text-muted-foreground">{previewLocation}</p>
            {category ? (
              <div>
                <Badge>{getCategoryName(category)}</Badge>
              </div>
            ) : null}
            {description.trim() ? (
              <p className="mt-1 line-clamp-4 text-sm text-muted-foreground">
                {description.trim()}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
