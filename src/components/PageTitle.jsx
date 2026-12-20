
import { useEffect } from "react";
import { useLocation, matchPath } from "react-router-dom";

const PageTitle = () => {
    const location = useLocation();

    useEffect(() => {
        const routes = [
            { path: "/", title: "Home" },
            { path: "/shop", title: "Shop" },
            { path: "/cart", title: "Shopping Cart" },
            { path: "/checkout", title: "Checkout" },
            { path: "/login", title: "Login" },
            { path: "/signup", title: "Create Account" },
            { path: "/wishlist", title: "Wishlist" },
            { path: "/delivery-information", title: "Delivery Information" },
            { path: "/returns-refunds", title: "Returns & Refunds" },
            { path: "/contact-support", title: "Contact Support" },
            { path: "/privacy-policy", title: "Privacy Policy" },
            { path: "/terms-and-conditions", title: "Terms & Conditions" },
            { path: "/cookies-policy", title: "Cookies Policy" },
            { path: "/payment/verify", title: "Payment Verification" },
            { path: "/review-invitation/:token", title: "Product Review" },

            { path: "/admin/dashboard", title: "Admin Dashboard" },
            { path: "/admin/products", title: "Manage Products" },
            { path: "/admin/orders", title: "Manage Orders" },
            { path: "/admin/customers", title: "Manage Customers" },
            { path: "/admin/categories", title: "Manage Categories" },
            { path: "/admin/brands", title: "Manage Brands" },
            { path: "/admin/staff", title: "Manage Staff" },
            { path: "/admin/settings", title: "Admin Settings" },
        ];

        const currentRoute = routes.find(route =>
            matchPath(
                { path: route.path, end: true },
                location.pathname
            )
        );

        let title = currentRoute?.title || "Anova Technologies";

        if (matchPath("/products/:slug", location.pathname)) {
            title = "Product Details";
        }

        if (matchPath("/admin/products/:id", location.pathname)) {
            title = "Product Details";
        }

        if (matchPath("/admin/products/:id/edit", location.pathname)) {
            title = "Edit Product";
        }

        if (matchPath("/admin/orders/:id", location.pathname)) {
            title = "Order Details";
        }

        if (matchPath("/admin/customers/:id", location.pathname)) {
            title = "Customer Details";
        }

        if (matchPath("/admin/brands/:id", location.pathname)) {
            title = "Brand Details";
        }

        if (matchPath("/admin/staff/:id", location.pathname)) {
            title = "Staff Details";
        }

        if (location.pathname === "/") {
            document.title = "Anova Technologies";
        } else {
            document.title = `${title} | Anova Technologies`;
        }

    }, [location.pathname]);

    return null;
};

export default PageTitle;
