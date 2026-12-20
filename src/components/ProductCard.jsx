import { Link, useNavigate } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";

// Resolve local Django media paths and preserve existing absolute image URLs.
const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null;

    if (/^https?:\/\//i.test(imageUrl)) {
        return imageUrl;
    }

    const mediaBaseUrl =
        import.meta.env.VITE_MEDIA_BASE_URL ||
        "http://127.0.0.1:8000";

    return `${mediaBaseUrl.replace(/\/+$/, "")}/${imageUrl.replace(/^\/+/, "")}`;
};

export default function ProductCard({ product }) {
    const navigate = useNavigate();

    const { isAuthenticated, isCustomer } = useAuth();

    const {
        wishlist,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
    } = useWishlist();

    const primaryImage = product.images?.find?.((image) => image.is_primary) || product.images?.[0];
    const imageUrl = getImageUrl(primaryImage?.image_url);
    const hasImage = Boolean(imageUrl);

    const isFavorite = isInWishlist(product.id);

    // Pricing
    const price = Number(product.price || 0);
    const salePrice = Number(product.sale_price || 0);
    const hasSale = salePrice > 0 && salePrice < price;
    const currentPrice = hasSale ? salePrice : price;

    // Stock availability
    // Stock availability (backend is the source of truth)
    const stock = Number(product.stock_quantity ?? product.stock ?? 0);

    const isInStock = product.is_in_stock ?? stock > 0;

    const isLowStock = product.is_low_stock ?? (
        isInStock &&
        stock <= Number(product.low_stock_threshold ?? 3)
    );
    // Wishlist action
    const handleWishlistClick = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!isAuthenticated || !isCustomer) {
            navigate("/login", {
                state: {
                    from: `/products/${product.slug}`,
                },
            });
            return;
        }

        try {
            if (isFavorite) {
                const savedItem = wishlist.find(
                    (item) => Number(item.product?.id) === Number(product.id)
                );

                if (savedItem) {
                    await removeFromWishlist(savedItem.id);
                }
            } else {
                await addToWishlist(product);
            }
        } catch (error) {
            console.error("Wishlist action failed:", error);
        }
    };

    const reviewCount = Number(product.review_count || 0);
    const rating = Math.max(0, Math.min(5, Number(product.average_rating || 0)));

    return (
        <article className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition duration-200 hover:-translate-y-1 hover:shadow-lg">
            {/* Product Image */}
            <div className="relative flex h-44 items-center justify-center overflow-hidden bg-gray-50 p-4">
                <Link
                    to={`/products/${product.slug}`}
                    className="flex h-full w-full items-center justify-center"
                >
                    {hasImage ? (
                        <img
                            src={imageUrl}
                            alt={primaryImage?.alt_text || product.name}
                            className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                            onError={(e) => {
                                console.error("Product image failed to load:", e.currentTarget.src);
                            }}
                        />
                    ) : (
                        <p className="text-xs text-gray-400">Product image coming soon</p>
                    )}
                </Link>

                {/* Wishlist Button */}
                <button
                    type="button"
                    onClick={handleWishlistClick}
                    aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
                    aria-pressed={isFavorite}
                    className="absolute right-3 top-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110"
                >
                    <span className={`text-xl ${isFavorite ? "text-red-500" : "text-gray-400"}`}>
                        {isFavorite ? "♥" : "♡"}
                    </span>
                </button>

                {/* Sale Badge */}
                {hasSale && (
                    <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-red-500 px-2 py-1 text-[10px] font-normal text-white">
                        Sale
                    </span>
                )}

                {/* Featured Badge */}
                {product.is_featured && (
                    <span className="pointer-events-none absolute left-2 bottom-2 rounded-full bg-blue-600 px-2 py-1 text-[10px] font-normal text-white">
                        Featured
                    </span>
                )}
            </div>

            {/* Product Information */}
            <div className="p-3">
                {/* Product Name */}
                <Link to={`/products/${product.slug}`} className="block">
                    <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-normal text-gray-800 transition group-hover:text-blue-600">
                        {product.name}
                    </h3>
                </Link>

                {/* Price */}
                <div className="mt-3">
                    {hasSale ? (
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-normal text-gray-900">
                                KSh {currentPrice.toLocaleString()}
                            </span>
                            <span className="text-xs font-normal text-gray-400 line-through">
                                KSh {price.toLocaleString()}
                            </span>
                        </div>
                    ) : (
                        <span className="text-base font-normal text-gray-900">
                            KSh {currentPrice.toLocaleString()}
                        </span>
                    )}
                </div>

                {/* Stock Status */}
                <div className="mt-2 min-h-5" aria-live="polite">
                    {isInStock ? (
                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${isLowStock ? "text-amber-700" : "text-green-700"}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${isLowStock ? "bg-amber-500" : "bg-green-500"}`} />
                            {isLowStock ? `Only ${stock} left in stock` : "In Stock"}
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                            Out of Stock
                        </span>
                    )}
                </div>

                {/* Reviews */}
                <div className="mt-1 flex items-center gap-1.5 text-sm">
                    {reviewCount > 0 ? (
                        <>
                            <span className="text-amber-500" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
                                {"★".repeat(Math.round(rating))}
                                {"☆".repeat(5 - Math.round(rating))}
                            </span>
                            <span className="font-normal text-gray-700">{rating.toFixed(1)}</span>
                            <span className="text-gray-500">
                                ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                            </span>
                        </>
                    ) : (
                        <span className="text-xs text-gray-500">Not yet rated</span>
                    )}
                </div>

                {/* View Product */}
                <Link
                    to={`/products/${product.slug}`}
                    className="mt-3 block rounded-lg bg-gray-900 px-3 py-2 text-center text-xs font-normal text-white transition hover:bg-blue-600"
                >
                    View Product
                </Link>
            </div>
        </article>
    );
}
