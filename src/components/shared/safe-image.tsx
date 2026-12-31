import Image, { type ImageProps } from "next/image";

const DATA_OR_BLOB_URL = /^(data|blob):/i;

export function isDataOrBlobUrl(src: string) {
  return DATA_OR_BLOB_URL.test(src.trim());
}

export function isSafeRemoteImageUrl(src: string) {
  return /^https?:\/\//i.test(src.trim());
}

export function isValidImageSrc(src: unknown): src is string {
  if (typeof src !== "string") return false;
  const value = src.trim();
  if (!value) return false;
  if (value.startsWith("/")) return true; // local/static path
  if (isDataOrBlobUrl(value)) return /^data:image\/[a-z0-9.+-]+;base64,/i.test(value) || value.startsWith("blob:");
  return isSafeRemoteImageUrl(value);
}

export function sanitizeImageSrc(src: unknown, fallback: string): string {
  if (typeof src !== "string") return fallback;
  const value = src.trim();
  if (!value) return fallback;
  if (value.startsWith("/")) return value;
  if (isDataOrBlobUrl(value)) {
    // Only allow well-formed image data URIs or blob URLs for previews.
    if (/^data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=\s]+$/i.test(value) || value.startsWith("blob:")) {
      return value;
    }
    return fallback;
  }
  if (isSafeRemoteImageUrl(value)) return value;
  return fallback;
}

type SafeImageProps = Omit<ImageProps, "src" | "alt"> & {
  src: unknown;
  alt: string;
  fallbackSrc: string;
};

export function SafeImage({ src, alt, fallbackSrc, fill, className, sizes, priority, style, ...rest }: SafeImageProps) {
  const resolved = sanitizeImageSrc(src, fallbackSrc);
  const useNativeImg = isDataOrBlobUrl(resolved);

  if (useNativeImg) {
    // Data/blob URLs (e.g. local previews) must not go through Next.js image optimization.
    // next/image rejects/ mis-handles data: URLs via the optimizer; a plain <img> renders them safely.
    if (fill) {
      return (
        // eslint-disable-next-line @next/next/no-img-element -- intentional: data/blob preview URLs must bypass next/image optimization
        <img
          src={resolved}
          alt={alt}
          className={className}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          style={{ position: "absolute", height: "100%", width: "100%", inset: 0, ...style }}
        />
      );
    }
    const width = typeof rest.width === "number" ? rest.width : undefined;
    const height = typeof rest.height === "number" ? rest.height : undefined;
    return (
      // eslint-disable-next-line @next/next/no-img-element -- intentional: data/blob preview URLs must bypass next/image optimization
      <img
        src={resolved}
        alt={alt}
        className={className}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        style={style}
      />
    );
  }

  return (
    <Image
      src={resolved}
      alt={alt}
      fill={fill}
      className={className}
      sizes={sizes}
      priority={priority}
      style={style}
      {...rest}
    />
  );
}
