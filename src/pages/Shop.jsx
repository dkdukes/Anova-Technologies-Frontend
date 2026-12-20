import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import api from "../services/api";

function getResults(data) {
  if (Array.isArray(data)) return data;
  return data?.results || [];
}

const inputClass =
  "mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelClass = "text-sm font-semibold text-gray-700";

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const saleFromUrl = searchParams.get("sale") === "true";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [usages, setUsages] = useState([]);
  const [courses, setCourses] = useState([]);

  const [brand, setBrand] = useState(searchParams.get("brand") || "");
  const [usage, setUsage] = useState(searchParams.get("usage") || "");
  const [course, setCourse] = useState(searchParams.get("course") || "");
  const [saleOnly, setSaleOnly] = useState(saleFromUrl);
  const [ordering, setOrdering] = useState(
    searchParams.get("ordering") || "-created_at"
  );

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalProducts, setTotalProducts] = useState(0);

  // Load filter choices independently so one unavailable endpoint
  // does not prevent the product list from loading.
  useEffect(() => {
    let active = true;

    const loadOptions = async () => {
      const requests = [
        ["categories/", setCategories],
      ];

      await Promise.all(
        requests.map(async ([endpoint, setter]) => {
          try {
            const response = await api.get(endpoint);
            if (active) setter(getResults(response.data));
          } catch (optionError) {
            console.warn(`Unable to load ${endpoint}`, optionError);
          }
        })
      );
    };

    loadOptions();

    return () => {
      active = false;
    };
  }, []);

  // Load only brands associated with the selected category.
  // With no category selected, the API returns all available brands.
  useEffect(() => {
    let active = true;

    const loadBrands = async () => {
      try {
        const response = await api.get("brands/", {
          params: category ? { category } : {},
        });

        if (!active) return;

        const results = getResults(response.data);
        setBrands(results);

        // Clear a selected brand if it is not available in this category.
        if (brand && !results.some((item) => item.slug === brand)) {
          setBrand("");
          const next = new URLSearchParams(searchParams);
          next.delete("brand");
          setSearchParams(next, { replace: true });
        }
      } catch (optionError) {
        console.warn("Unable to load brands/", optionError);
        if (active) setBrands([]);
      }
    };

    loadBrands();

    return () => {
      active = false;
    };
  }, [category]);

  // Load usage options that have active products in the selected category.
  useEffect(() => {
    let active = true;

    const loadUsages = async () => {
      try {
        const response = await api.get("usage/", {
          params: category ? { category } : {},
        });

        if (!active) return;

        const results = getResults(response.data);
        setUsages(results);

        // Clear a usage selection that is not available in this category.
        if (usage && !results.some((item) => item.slug === usage)) {
          setUsage("");
          setCourse("");
          const next = new URLSearchParams(searchParams);
          next.delete("usage");
          next.delete("course");
          setSearchParams(next, { replace: true });
        }
      } catch (optionError) {
        console.warn("Unable to load usage/", optionError);
        if (active) setUsages([]);
      }
    };

    loadUsages();

    return () => {
      active = false;
    };
  }, [category]);

  // Load courses for the selected category and, when chosen, usage type.
  useEffect(() => {
    let active = true;

    const loadCourses = async () => {
      try {
        const params = {};
        if (category) params.category = category;
        if (usage) params.usage = usage;

        const response = await api.get("courses/", { params });

        if (!active) return;

        const results = getResults(response.data);
        setCourses(results);

        // Clear a course selection that is no longer available.
        if (course && !results.some((item) => item.slug === course)) {
          setCourse("");
          const next = new URLSearchParams(searchParams);
          next.delete("course");
          setSearchParams(next, { replace: true });
        }
      } catch (optionError) {
        console.warn("Unable to load courses/", optionError);
        if (active) setCourses([]);
      }
    };

    loadCourses();

    return () => {
      active = false;
    };
  }, [category, usage]);

  // Keep controls in sync with links such as /shop?category=phones
  useEffect(() => {
    setBrand(searchParams.get("brand") || "");
    setUsage(searchParams.get("usage") || "");
    setCourse(searchParams.get("course") || "");
    setSaleOnly(searchParams.get("sale") === "true");
    setOrdering(searchParams.get("ordering") || "-created_at");
  }, [searchParams]);

  // Reset pagination whenever a filter or sort changes.
  useEffect(() => {
    setPage(1);
  }, [search, category, brand, usage, course, saleOnly, ordering, pageSize]);

  // Fetch products from the API.
  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page,
          page_size: pageSize,
          ordering,
        };

        if (search) params.search = search;
        if (category) params.category = category;
        if (brand) params.brand = brand;
        if (usage) params.usage = usage;
        if (course) params.course = course;
        if (saleOnly) params.sale = "true";

        const response = await api.get("products/", { params });

        if (!active) return;

        setProducts(getResults(response.data));
        setTotalProducts(
          response.data?.count ?? getResults(response.data).length
        );
      } catch (fetchError) {
        if (!active) return;

        console.error("Product API error:", fetchError);
        setError("Unable to load products. Please try again.");
        setProducts([]);
        setTotalProducts(0);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };
  }, [
    search,
    category,
    brand,
    usage,
    course,
    saleOnly,
    ordering,
    page,
    pageSize,
    reloadKey,
  ]);

  const totalPages = Math.max(1, Math.ceil(totalProducts / pageSize));
  const startProduct =
    totalProducts === 0 ? 0 : (page - 1) * pageSize + 1;
  const endProduct = Math.min(page * pageSize, totalProducts);

  const activeFilters = useMemo(
    () =>
      [
        brand && { key: "brand", label: "Brand", value: brand },
        usage && { key: "usage", label: "Usage", value: usage },
        course && { key: "course", label: "Course", value: course },
        saleOnly && { key: "sale", label: "Sale", value: "On sale" },
      ].filter(Boolean),
    [brand, usage, course, saleOnly]
  );

  const updateUrlFilters = (updates) => {
    const next = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });

    setSearchParams(next);
  };

  const handleBrandChange = (value) => {
    setBrand(value);
    updateUrlFilters({ brand: value });
  };

  const handleUsageChange = (value) => {
    setUsage(value);
    setCourse("");
    updateUrlFilters({ usage: value, course: "" });
  };

  const handleCourseChange = (value) => {
    setCourse(value);
    updateUrlFilters({ course: value });
  };

  const handleSaleChange = (checked) => {
    setSaleOnly(checked);
    updateUrlFilters({ sale: checked ? "true" : "" });
  };

  const handleOrderingChange = (value) => {
    setOrdering(value);
    updateUrlFilters({ ordering: value === "-created_at" ? "" : value });
  };

  const clearFilters = () => {
    setBrand("");
    setUsage("");
    setCourse("");
    setSaleOnly(false);
    setOrdering("-created_at");

    const next = new URLSearchParams(searchParams);
    ["brand", "usage", "course", "sale", "ordering"].forEach((key) =>
      next.delete(key)
    );
    setSearchParams(next);
  };

  // The API already filters courses by category and selected usage.
  const visibleCourses = courses;

  const categoryTitle = category
    ? categories.find((item) => item.slug === category)?.name ||
      category.replace(/-/g, " ")
    : "Shop";

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Page heading */}
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          Anova Technologies
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl capitalize">
          {categoryTitle}
        </h1>

        {search ? (
          <p className="mt-3 text-gray-600">
            Search results for{" "}
            <span className="font-semibold text-gray-900">"{search}"</span>
          </p>
        ) : (
          <p className="mt-3 text-gray-600">
            Explore computers, phones, printers and accessories.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[250px_minmax(0,1fr)]">
        {/* Filters */}
        <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Filters</h2>
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Clear all
            </button>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <label className={labelClass} htmlFor="shop-category">
                Category
              </label>
              <select
                id="shop-category"
                value={category}
                onChange={(event) => {
                  const nextCategory = event.target.value;
                  setBrand("");
                  setUsage("");
                  setCourse("");
                  updateUrlFilters({
                    category: nextCategory,
                    brand: "",
                    usage: "",
                    course: "",
                  });
                }}
                className={inputClass}
              >
                <option value="">All categories</option>
                {categories.map((item) => (
                  <option key={item.id || item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="shop-brand">
                Brand
              </label>
              <select
                id="shop-brand"
                value={brand}
                onChange={(event) => handleBrandChange(event.target.value)}
                className={inputClass}
              >
                <option value="">All brands</option>
                {brands.map((item) => (
                  <option key={item.id || item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="shop-usage">
                Usage
              </label>
              <select
                id="shop-usage"
                value={usage}
                onChange={(event) => handleUsageChange(event.target.value)}
                className={inputClass}
              >
                <option value="">All usage types</option>
                {usages.map((item) => (
                  <option key={item.id || item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-gray-500">
                Find products suited to your needs.
              </p>
            </div>

            <div>
              <label className={labelClass} htmlFor="shop-course">
                Course
              </label>
              <select
                id="shop-course"
                value={course}
                onChange={(event) => handleCourseChange(event.target.value)}
                className={inputClass}
              >
                <option value="">All courses</option>
                {visibleCourses.map((item) => (
                  <option key={item.id || item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={saleOnly}
                  onChange={(event) => handleSaleChange(event.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                Show sale products only
              </label>
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="min-w-0">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              {loading
                ? "Loading products..."
                : `Showing ${startProduct}–${endProduct} of ${totalProducts} products`}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="shop-sort" className="text-sm text-gray-600">
                  Sort by:
                </label>
                <select
                  id="shop-sort"
                  value={ordering}
                  onChange={(event) => handleOrderingChange(event.target.value)}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="-created_at">Newest</option>
                  <option value="price">Price: low to high</option>
                  <option value="-price">Price: high to low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="pageSize" className="text-sm text-gray-600">
                  Show:
                </label>
                <select
                  id="pageSize"
                  value={pageSize}
                  onChange={(event) => setPageSize(Number(event.target.value))}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active filter chips */}
          {activeFilters.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Active:
              </span>
              {activeFilters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => {
                    if (filter.key === "brand") handleBrandChange("");
                    if (filter.key === "usage") handleUsageChange("");
                    if (filter.key === "course") handleCourseChange("");
                    if (filter.key === "sale") handleSaleChange(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100"
                >
                  {filter.label}: {filter.value}
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="flex min-h-[300px] flex-col items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
              <p className="mt-4 text-gray-500">Loading products...</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="font-medium text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((current) => current + 1)}
                className="mt-3 text-sm font-semibold text-red-700 underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && products.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-12 text-center sm:p-16">
              <div className="text-5xl" aria-hidden="true">
                🔍
              </div>
              <h2 className="mt-4 text-xl font-bold text-gray-900">
                No products found
              </h2>
              <p className="mt-2 text-gray-500">
                Try changing your filters or browsing another category.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Clear filters
              </button>
            </div>
          )}

          {/* Product grid */}
          {!loading && !error && products.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id || product.slug} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    disabled={page === 1}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="text-sm text-gray-600">
                    Page {page} of {totalPages}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setPage((current) => Math.min(totalPages, current + 1))
                    }
                    disabled={page >= totalPages}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
