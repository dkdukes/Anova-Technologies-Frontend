
import { useEffect } from "react";
import { useLocation, matchPath } from "react-router-dom";

const pageMetadata = [
  { path: "/", title: "Anova Technologies", description: "Shop quality laptops, desktops, smartphones, printers and accessories in Kenya. Discover trusted brands and great deals at Anova Technologies." },
  { path: "/shop", title: "Shop Computers & Technology", description: "Explore laptops, desktops, smartphones, printers and accessories from trusted brands at Anova Technologies Kenya." },
  { path: "/cart", title: "Shopping Cart", private: true },
  { path: "/checkout", title: "Checkout", private: true },
  { path: "/login", title: "Login", private: true },
  { path: "/signup", title: "Create Account", private: true },
  { path: "/wishlist", title: "Wishlist", private: true },
  { path: "/payment/verify", title: "Payment Verification", private: true },
  { path: "/review-invitation/:token", title: "Product Review", private: true },
  { path: "/delivery-information", title: "Delivery Information", description: "Learn about delivery options and shipping information from Anova Technologies Kenya." },
  { path: "/returns-refunds", title: "Returns & Refunds", description: "Read the Anova Technologies returns and refunds policy." },
  { path: "/contact-support", title: "Contact Anova Technologies", description: "Get assistance with orders, products and technical support from Anova Technologies." },
  { path: "/privacy-policy", title: "Privacy Policy" },
  { path: "/terms-and-conditions", title: "Terms & Conditions" },
  { path: "/cookies-policy", title: "Cookies Policy" },
];

const PageTitle = () => {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;

    const currentPage = pageMetadata.find(page =>
      matchPath({ path: page.path, end: true }, path)
    );

    let title = currentPage?.title || "Anova Technologies";
    let description = currentPage?.description ||
      "Shop quality computing products in Kenya at Anova Technologies.";

    let isPrivate = Boolean(currentPage?.private);

    if (matchPath("/products/:slug", path)) {
      title = "Product Details";
      description = "Explore product specifications, prices and availability at Anova Technologies.";
    }

    if (path.startsWith("/admin")) {
      title = "Admin Dashboard";
      isPrivate = true;
    }

    const adminTitles = [
      ["/admin/dashboard", "Admin Dashboard"],
      ["/admin/products", "Manage Products"],
      ["/admin/products/:id", "Product Details"],
      ["/admin/products/:id/edit", "Edit Product"],
      ["/admin/products/create", "Create Product"],
      ["/admin/orders", "Manage Orders"],
      ["/admin/orders/:id", "Order Details"],
      ["/admin/customers", "Manage Customers"],
      ["/admin/customers/:id", "Customer Details"],
      ["/admin/categories", "Manage Categories"],
      ["/admin/brands", "Manage Brands"],
      ["/admin/brands/:id", "Brand Details"],
      ["/admin/staff", "Manage Staff"],
      ["/admin/staff/create", "Create Staff Account"],
      ["/admin/staff/:id", "Staff Details"],
      ["/admin/settings", "Admin Settings"],
    ];

    const adminPage = adminTitles.find(([route]) =>
      matchPath({ path: route, end: true }, path)
    );

    if (adminPage) title = adminPage[1];

    document.title =
      path === "/"
        ? "Anova Technologies"
        : `${title} | Anova Technologies`;

    // Update description
    let descriptionTag = document.querySelector(
      'meta[name="description"]'
    );

    if (!descriptionTag) {
      descriptionTag = document.createElement("meta");
      descriptionTag.name = "description";
      document.head.appendChild(descriptionTag);
    }

    descriptionTag.content = description;

    // Update indexing instructions
    let robotsTag = document.querySelector(
      'meta[name="robots"]'
    );

    if (!robotsTag) {
      robotsTag = document.createElement("meta");
      robotsTag.name = "robots";
      document.head.appendChild(robotsTag);
    }

    robotsTag.content = isPrivate
      ? "noindex, nofollow"
      : "index, follow";

  }, [location.pathname]);

  return null;
};

export default PageTitle;
