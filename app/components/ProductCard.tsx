import { gql, type StorefrontApi } from "@shopify/hydrogen";
import { Link } from "react-router";

import { compareMoney, formatPrice } from "~/lib/money";

export const PRODUCT_CARD_FRAGMENT = gql(`
  fragment ProductCard on Product {
    handle
    title
    featuredImage {
      url
      altText
      width
      height
    }
    images(first: 2) {
      nodes {
        url
        altText
      }
    }
    availableForSale
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
  }
`);

const PRODUCT_CARD_SHAPE_QUERY = gql(
  `query ProductCardShape { products(first: 1) { nodes { ...ProductCard } } }`,
  [PRODUCT_CARD_FRAGMENT],
);

export type ProductCardData = StorefrontApi.ResultOf<
  typeof PRODUCT_CARD_SHAPE_QUERY
>["products"]["nodes"][number];

type ProductCardProps = {
  product: ProductCardData;
  priority?: boolean;
};

// Performance (Assignment 14.4): ask Shopify's CDN for a resized image instead of the
// full-size original, and let the browser pick the smallest one that fits the card.
const CARD_IMAGE_WIDTHS = [200, 300, 400, 600, 800] as const;
const CARD_IMAGE_SIZES = "(min-width: 1024px) 30vw, 50vw";
const CARD_IMAGE_DEFAULT_WIDTH = 400;

// 1x1 transparent GIF: touch screens can't hover, so they get this instead of the hover image.
const TRANSPARENT_PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

function resizedImageUrl(url: string, width: number) {
  try {
    const resized = new URL(url);
    resized.searchParams.set("width", String(width));
    return resized.toString();
  } catch {
    return url;
  }
}

function resizedImageSrcSet(url: string) {
  return CARD_IMAGE_WIDTHS.map((width) => `${resizedImageUrl(url, width)} ${width}w`).join(", ");
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const primaryImage = product.featuredImage ?? product.images.nodes[0] ?? null;
  const hoverImage = product.images.nodes[1] ?? null;
  const price = product.priceRange.minVariantPrice;
  const compareAt = product.compareAtPriceRange.minVariantPrice;
  const onSale = compareMoney(compareAt, price) > 0;
  const badge = !product.availableForSale ? "Sold out" : onSale ? "Sale" : null;
  const badgeClass = !product.availableForSale ? "badge-soldout" : "badge-sale";

  return (
    <article
      className="group card flex flex-col gap-2"
      aria-label={product.title}
      data-testid="product-card"
    >
      <div className="rounded-card bg-surface-secondary relative block aspect-square overflow-hidden">
        {primaryImage ? (
          <div className="h-full w-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.04]">
            <img
              src={resizedImageUrl(primaryImage.url, CARD_IMAGE_DEFAULT_WIDTH)}
              srcSet={resizedImageSrcSet(primaryImage.url)}
              sizes={CARD_IMAGE_SIZES}
              width={CARD_IMAGE_DEFAULT_WIDTH}
              height={CARD_IMAGE_DEFAULT_WIDTH}
              alt={primaryImage.altText ?? product.title}
              className="h-full w-full object-cover"
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              decoding={priority ? "sync" : "async"}
            />
          </div>
        ) : null}
        {hoverImage ? (
          <div className="pointer-events-none absolute inset-0 opacity-0 motion-safe:transition-opacity motion-safe:duration-300 motion-safe:group-hover:opacity-100">
            <picture className="block h-full w-full">
              <source media="(hover: none)" srcSet={TRANSPARENT_PIXEL} />
              <img
                src={resizedImageUrl(hoverImage.url, CARD_IMAGE_DEFAULT_WIDTH)}
                srcSet={resizedImageSrcSet(hoverImage.url)}
                sizes={CARD_IMAGE_SIZES}
                width={CARD_IMAGE_DEFAULT_WIDTH}
                height={CARD_IMAGE_DEFAULT_WIDTH}
                alt={hoverImage.altText ?? ""}
                className="h-full w-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </picture>
          </div>
        ) : null}
        {badge ? (
          <span
            className={`${badgeClass} absolute start-2 top-2 inline-flex items-center rounded-full font-medium`}
          >
            {badge}
          </span>
        ) : null}
      </div>
      <div className="flex flex-col gap-0.5 text-left">
        <h3 className="type-body-sm text-on-surface line-clamp-2 font-medium">
          <Link to={`/products/${product.handle}`} className="card-link text-on-surface">
            {product.title}
          </Link>
        </h3>
        <div className="inline-flex flex-wrap items-baseline gap-2 text-sm">
          {onSale ? (
            <>
              <span className="text-sale font-medium">
                <span className="sr-only">Sale price: </span>
                {formatPrice(price)}
              </span>
              <s className="text-compare text-sm">
                <span className="sr-only">Regular price: </span>
                {formatPrice(compareAt)}
              </s>
            </>
          ) : (
            <span className="text-on-surface font-medium">
              <span className="sr-only">Price: </span>
              {formatPrice(price)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}