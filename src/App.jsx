import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import AdminLayout from "./layouts/AdminLayout";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";

import Login from "./pages/Login";
import Signup from "./pages/Signup";

import AdminDashboard from "./pages/Admin/AdminDashboard";
import Products from "./pages/Admin/Products";
import AdminProductDetails from "./pages/Admin/AdminProductDetails";
import EditProduct from "./pages/Admin/EditProduct";
import CreateProduct from "./pages/Admin/CreateProduct";
import Orders from "./pages/Admin/Orders";
import OrderDetails from "./pages/Admin/OrderDetails";
import Customers from "./pages/Admin/Customers";
import CustomerDetails from "./pages/Admin/CustomerDetails";
import Categories from "./pages/Admin/Categories";
import Brands from "./pages/Admin/Brands";
import BrandDetails from "./pages/Admin/BrandDetails";
import Settings from "./pages/Admin/Settings";
import StaffAdmin from "./pages/Admin/StaffAdmin";
import StaffAdminDetails from "./pages/Admin/StaffAdminDetails";
import StaffAdminCreate from "./pages/Admin/StaffAdminCreate";
import DeliveryInformation from "./pages/DeliveryInformation";
import ReturnsRefunds from "./pages/ReturnsRefunds";
import ContactSupport from "./pages/ContactSupport";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsAndConditions from "./pages/TermsAndConditions";
import CookiesPolicy from "./pages/CookiesPolicy";
import Wishlist from "./pages/Wishlist";
import Payment from "./pages/Payment";
import ReviewInvitation from "./pages/ReviewInvitation";

import ProtectedRoute from "./components/ProtectedRoute";

import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import PageTitle from "./components/PageTitle";


function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <BrowserRouter>
                 <PageTitle />
                    <Routes>

                        {/* =================================
                            PUBLIC AUTHENTICATION ROUTES
                        ================================= */}

                        <Route
                            path="/login"
                            element={<Login />}
                        />

                        

                        <Route
                            path="/signup"
                            element={<Signup />}
                        />


                        {/* =================================
                            PUBLIC STORE
                        ================================= */}

                        <Route
                            path="/review-invitation/:token"
                            element={<ReviewInvitation />}
                        />

                        <Route element={<MainLayout />}>

                            <Route
                                path="/"
                                element={<Home />}
                            />

                            <Route
                                path="/shop"
                                element={<Shop />}
                            />

                            <Route
                                path="/products/:slug"
                                element={<ProductDetails />}
                            />

                            <Route
                                path="/cart"
                                element={<Cart />}
                            />

                            {/* Guest and authenticated customers can both check out. */}
                            <Route
                                path="/checkout"
                                element={<Checkout />}
                            />

                            <Route
                                path="/payment/verify"
                                element={<Payment />}
                            />

                            <Route path="/delivery-information" element={<DeliveryInformation />} />

                            <Route path="/wishlist" element={<Wishlist />} />

                            <Route
                                path="/returns-refunds"
                                element={<ReturnsRefunds />}
                            />

                            <Route
                                path="/contact-support"
                                element={<ContactSupport />}
                            />

                            <Route
                                path="/privacy-policy"
                                element={<PrivacyPolicy />}
                            />

                            <Route
                                path="/terms-and-conditions"
                                element={<TermsAndConditions />}
                            />

                            <Route
                                path="/cookies-policy"
                                element={<CookiesPolicy />}
                            />

                        </Route>


                        {/* =================================
                            STAFF + ADMIN AREA
                        ================================= */}

                        <Route
                            element={
                                <ProtectedRoute
                                    allowedRoles={[
                                        "staff",
                                        "admin",
                                    ]}
                                />
                            }
                        >

                            <Route
                                path="/admin"
                                element={<AdminLayout />}
                            >

                                {/* =================================
                                    DASHBOARD
                                ================================= */}

                                <Route
                                    path="dashboard"
                                    element={<AdminDashboard />}
                                />


                                {/* =================================
                                    PRODUCTS
                                ================================= */}

                                <Route
                                    path="products"
                                    element={<Products />}
                                />

                                <Route
                                    path="products/:id"
                                    element={
                                        <AdminProductDetails />
                                    }
                                />

                                <Route
                                    path="products/:id/edit"
                                    element={<EditProduct />}
                                />

                                <Route
                                    path="products/create"
                                    element={<CreateProduct />}
                                />


                                {/* =================================
                                    ORDERS
                                ================================= */}

                                <Route
                                    path="orders"
                                    element={<Orders />}
                                />

                                <Route
                                    path="orders/:id"
                                    element={<OrderDetails />}
                                />


                                {/* =================================
                                    CUSTOMERS
                                ================================= */}

                                <Route
                                    path="customers"
                                    element={<Customers />}
                                />

                                <Route
                                    path="customers/:id"
                                    element={<CustomerDetails />}
                                />


                                {/* =================================
                                    CATEGORIES
                                ================================= */}

                                <Route
                                    path="categories"
                                    element={<Categories />}
                                />


                                {/* =================================
                                    BRANDS
                                ================================= */}

                                <Route
                                    path="brands"
                                    element={<Brands />}
                                />

                                <Route
                                    path="brands/:id"
                                    element={<BrandDetails />}
                                />


                                {/* =================================
                                    STAFF & ADMINS
                                    ADMIN ONLY
                                ================================= */}

                                <Route
                                    element={
                                        <ProtectedRoute
                                            allowedRoles={["admin"]}
                                        />
                                    }
                                >
                                    <Route
                                        path="staff"
                                        element={<StaffAdmin />}
                                    />

                                    <Route
                                        path="staff/create"
                                        element={<StaffAdminCreate />}
                                    />

                                    <Route
                                        path="staff/:id"
                                        element={<StaffAdminDetails />}
                                    />
                                </Route>


                                {/* =================================
                                    SETTINGS
                                ================================= */}

                                <Route
                                    path="settings"
                                    element={<Settings />}
                                />

                            </Route>

                        </Route>

                    </Routes>
                </BrowserRouter>
            </CartProvider>
        </AuthProvider>
    );
}


export default App;
