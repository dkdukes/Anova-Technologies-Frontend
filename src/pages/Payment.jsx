
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";

export default function Payment() {
    const [searchParams] = useSearchParams();
    const reference =
        searchParams.get("reference") ||
        searchParams.get("trxref");

    const [status, setStatus] = useState("verifying");
    const [message, setMessage] = useState(
        "Please wait while we confirm your payment."
    );
    const [orderNumber, setOrderNumber] = useState("");

    const verificationStarted = useRef(false);

    const verifyPayment = async () => {
        if (!reference) {
            setStatus("error");
            setMessage("No payment reference was received.");
            return;
        }

        try {
            setStatus("verifying");
            setMessage("Verifying your payment with Paystack...");

            const response = await api.get(
                `payments/paystack/verify/${encodeURIComponent(reference)}/`
            );

            if (response.data.success) {
                setStatus("success");
                setMessage(
                    "Your payment has been confirmed successfully."
                );
                setOrderNumber(response.data.order_number || "");
            } else {
                setStatus("error");
                setMessage(
                    response.data.message ||
                    "We could not confirm your payment."
                );
            }
        } catch (error) {
            console.error("Payment verification error:", error);

            setStatus("error");
            setMessage(
                error.response?.data?.error ||
                error.response?.data?.message ||
                "We could not verify your payment. Please try again."
            );
        }
    };

    useEffect(() => {
        if (!verificationStarted.current) {
            verificationStarted.current = true;
            verifyPayment();
        }
    }, [reference]);

    return (
        <section className="mx-auto flex min-h-[65vh] max-w-2xl items-center justify-center px-6 py-16">
            <div className="w-full rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">

                {status === "verifying" && (
                    <>
                        <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

                        <h1 className="mt-6 text-2xl font-bold text-gray-900">
                            Verifying Payment
                        </h1>
                    </>
                )}

                {status === "success" && (
                    <>
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">
                            ✓
                        </div>

                        <h1 className="mt-6 text-2xl font-bold text-gray-900">
                            Payment Successful!
                        </h1>

                        {orderNumber && (
                            <p className="mt-3 font-semibold text-blue-700">
                                Order: {orderNumber}
                            </p>
                        )}
                    </>
                )}

                {status === "error" && (
                    <>
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl text-red-600">
                            !
                        </div>

                        <h1 className="mt-6 text-2xl font-bold text-gray-900">
                            Payment Not Confirmed
                        </h1>
                    </>
                )}

                <p className="mt-4 text-gray-600">
                    {message}
                </p>

                {status === "error" && (
                    <button
                        onClick={verifyPayment}
                        className="mt-7 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                    >
                        Retry Verification
                    </button>
                )}

                {status === "success" && (
                    <Link
                        to="/shop"
                        className="mt-7 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                    >
                        Continue Shopping
                    </Link>
                )}

                {status === "error" && (
                    <Link
                        to="/contact-support"
                        className="mt-5 block text-sm font-medium text-blue-600 hover:underline"
                    >
                        Contact Anova Support
                    </Link>
                )}

                <p className="mt-8 text-xs text-gray-400">
                    Anova Technologies · Secure Payments
                </p>
            </div>
        </section>
    );
}
