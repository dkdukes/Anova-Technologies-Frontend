
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import api from "../services/api";

function ReviewInvitation() {
    const { token } = useParams();

    const [product, setProduct] = useState(null);
    const [orderNumber, setOrderNumber] = useState("");

    const [rating, setRating] = useState(5);
    const [title, setTitle] = useState("");
    const [comment, setComment] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        let active = true;

        const validateInvitation = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(
                    `review-invitations/${encodeURIComponent(token)}/`
                );

                if (!active) return;

                if (!response.data.valid) {
                    setError("This review invitation is invalid.");
                    return;
                }

                setProduct(response.data.product);
                setOrderNumber(response.data.order_number);

            } catch (err) {
                if (!active) return;

                const status = err.response?.status;

                if (status === 404) {
                    setError(
                        "This review invitation is invalid or no longer exists."
                    );
                } else if (status === 410) {
                    setError(
                        err.response?.data?.detail ||
                        "This review invitation has expired or has already been used."
                    );
                } else {
                    setError(
                        err.response?.data?.detail ||
                        "Unable to validate your review invitation. Please try again."
                    );
                }

            } finally {
                if (active) setLoading(false);
            }
        };

        validateInvitation();

        return () => {
            active = false;
        };
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!rating || rating < 1 || rating > 5) {
            setError("Please select a rating.");
            return;
        }

        if (!comment.trim()) {
            setError("Please enter your review comment.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");

            const response = await api.post(
                `review-invitations/${encodeURIComponent(token)}/submit/`,
                {
                    rating,
                    title: title.trim(),
                    comment: comment.trim(),
                }
            );

            setSuccess(true);

        } catch (err) {
            const status = err.response?.status;

            if (status === 410) {
                setError(
                    "This invitation has expired or has already been used."
                );
            } else if (status === 409) {
                setError(
                    err.response?.data?.detail ||
                    "A review already exists for this product."
                );
            } else {
                const data = err.response?.data;

                setError(
                    data?.detail ||
                    data?.comment?.[0] ||
                    data?.rating?.[0] ||
                    "Unable to submit your review. Please try again."
                );
            }

        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-700" />
                    <p className="text-gray-600">
                        Validating your review invitation...
                    </p>
                </div>
            </div>
        );
    }

    if (error && !product) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50 px-5">
                <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                    <div className="mb-4 text-4xl text-red-500">
                        !
                    </div>

                    <h1 className="mb-3 text-xl font-semibold text-gray-900">
                        Review Invitation Unavailable
                    </h1>

                    <p className="text-sm leading-6 text-gray-600">
                        {error}
                    </p>

                    <a
                        href="/"
                        className="mt-6 inline-block rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                    >
                        Return to Anova Technologies
                    </a>
                </div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50 px-5">
                <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                    <div className="mb-4 text-5xl text-green-600">
                        ✓
                    </div>

                    <h1 className="mb-3 text-2xl font-semibold text-gray-900">
                        Thank You for Your Review!
                    </h1>

                    <p className="text-sm leading-6 text-gray-600">
                        Your review has been submitted successfully.
                        Our team will review it before it appears on
                        the product page.
                    </p>

                    <p className="mt-4 text-sm font-medium text-gray-800">
                        {product?.name}
                    </p>

                    <a
                        href="/"
                        className="mt-7 inline-block rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                    >
                        Continue Shopping
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-10 sm:py-16">
            <div className="mx-auto max-w-2xl">

                {/* Brand */}
                <div className="mb-8 text-center">
                    <a
                        href="/"
                        className="text-2xl font-bold tracking-tight text-gray-900"
                    >
                        Anova{" "}
                        <span className="text-blue-700">
                            Technologies
                        </span>
                    </a>

                    <p className="mt-2 text-sm text-gray-500">
                        Your experience matters to us.
                    </p>
                </div>

                {/* Review Card */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                    <div className="border-b border-gray-200 px-6 py-6 sm:px-8">
                        <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                            Verified purchase invitation
                        </span>

                        <h1 className="mt-4 text-2xl font-semibold text-gray-900">
                            How was your purchase?
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-gray-500">
                            Share your experience with this product
                            and help other customers make informed
                            purchasing decisions.
                        </p>
                    </div>

                    <div className="px-6 py-6 sm:px-8">

                        {/* Product */}
                        <div className="mb-7 rounded-lg bg-gray-50 p-4">
                            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                Product purchased
                            </p>

                            <h2 className="mt-2 font-semibold text-gray-900">
                                {product?.name}
                            </h2>

                            <p className="mt-2 text-xs text-gray-500">
                                Order: {orderNumber}
                            </p>
                        </div>

                        <form onSubmit={handleSubmit}>

                            {/* Rating */}
                            <div className="mb-7">
                                <label className="mb-3 block text-sm font-semibold text-gray-800">
                                    Your Rating
                                </label>

                                <div className="flex items-center gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setRating(star)}
                                            aria-label={`Rate ${star} out of 5`}
                                            aria-pressed={rating === star}
                                            className={`text-4xl transition ${
                                                star <= rating
                                                    ? "text-amber-400"
                                                    : "text-gray-300"
                                            } hover:scale-110`}
                                        >
                                            ★
                                        </button>
                                    ))}
                                </div>

                                <p className="mt-2 text-xs text-gray-500">
                                    {rating} out of 5 stars
                                </p>
                            </div>

                            {/* Title */}
                            <div className="mb-6">
                                <label
                                    htmlFor="review-title"
                                    className="mb-2 block text-sm font-semibold text-gray-800"
                                >
                                    Review Title
                                    <span className="ml-1 font-normal text-gray-400">
                                        (Optional)
                                    </span>
                                </label>

                                <input
                                    id="review-title"
                                    type="text"
                                    maxLength={150}
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Excellent product"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            {/* Comment */}
                            <div className="mb-6">
                                <label
                                    htmlFor="review-comment"
                                    className="mb-2 block text-sm font-semibold text-gray-800"
                                >
                                    Your Review
                                </label>

                                <textarea
                                    id="review-comment"
                                    rows={6}
                                    maxLength={2000}
                                    required
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="Tell us about your experience with this product..."
                                    className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                                />

                                <p className="mt-2 text-right text-xs text-gray-400">
                                    {comment.length}/2000 characters
                                </p>
                            </div>

                            {/* Error */}
                            {error && (
                                <div
                                    role="alert"
                                    className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                                >
                                    {error}
                                </div>
                            )}

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={submitting || !comment.trim()}
                                className="w-full rounded-lg bg-blue-700 px-6 py-4 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                            >
                                {submitting
                                    ? "Submitting Review..."
                                    : "Submit Review"}
                            </button>

                            <p className="mt-4 text-center text-xs leading-5 text-gray-500">
                                No account is required. Your review
                                will be submitted for approval before
                                appearing publicly.
                            </p>

                        </form>
                    </div>
                </div>

                <p className="mt-6 text-center text-xs text-gray-400">
                    © {new Date().getFullYear()} Anova Technologies
                </p>
            </div>
        </div>
    );
}

export default ReviewInvitation;
