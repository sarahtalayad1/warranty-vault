import { useEffect, useState, type FormEvent } from "react";
import Invoice from "./Invoice";
import Export from "./Export";

type Product = {
  id: number;
  name: string;
  brand: string | null;
  purchaseDate: string;
  purchasePrice: string | null;
  warranty: { durationMonths: number; expiryDate: string } | null;
};

const emptyForm = {
  name: "",
  brand: "",
  purchaseDate: "",
  purchasePrice: "",
  warrantyMonths: "",
};

function formatDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

function formatPrice(value: string | null) {
  if (value === null || value === "") return "—";
  return `${Number(value).toLocaleString("en-US")} ر.س`;
}

function warrantyStatus(expiryDate: string) {
  const today = new Date().toLocaleDateString("en-CA");
  const days = (Date.parse(expiryDate.slice(0, 10)) - Date.parse(today)) / 86400000;
  if (days < 0) return "🔴 منتهي";
  if (days <= 30) return "🟡 ينتهي قريباً";
  return "🟢 ساري";
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const res = await fetch("/api/products");
      if (!res.ok) throw new Error();
      setProducts(await res.json());
      setError("");
    } catch {
      setError("تعذر تحميل المنتجات. حاولي مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      brand: product.brand || "",
      purchaseDate: product.purchaseDate.slice(0, 10),
      purchasePrice: product.purchasePrice ?? "",
      warrantyMonths: product.warranty ? String(product.warranty.durationMonths) : "",
    });
    document.querySelector(".product-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const url = editingId === null ? "/api/products" : `/api/products/${editingId}`;
      const res = await fetch(url, {
        method: editingId === null ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      resetForm();
      await load();
    } catch {
      setError("تعذر حفظ المنتج. تحققي من البيانات وحاولي مجدداً.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(product: Product) {
    if (!window.confirm(`هل تريدين حذف "${product.name}"؟`)) return;
    try {
      const res = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      if (editingId === product.id) resetForm();
      await load();
    } catch {
      setError("تعذر حذف المنتج. حاولي مرة أخرى.");
    }
  }

  const term = search.trim().toLowerCase();
  const filteredProducts = products.filter(
    (p) =>
      (p.name.toLowerCase().includes(term) ||
        (p.brand || "").toLowerCase().includes(term)) &&
      (!status ||
        (p.warranty !== null && warrantyStatus(p.warranty.expiryDate).includes(status)))
  );
  const expiringSoon = products.filter(
    (p) => p.warranty && warrantyStatus(p.warranty.expiryDate).includes("قريباً")
  );
  const expired = products.filter(
    (p) => p.warranty && warrantyStatus(p.warranty.expiryDate).includes("منتهي")
  );
  const totalSpent = products.reduce((total, p) => total + Number(p.purchasePrice || 0), 0);
  const totalBrands = new Set(
    products.map((p) => p.brand?.trim().toLowerCase()).filter(Boolean)
  ).size;

  const field = (key: keyof typeof emptyForm, label: string, type: string, required = false) => (
    <label className="form-field">
      <span>{label}</span>
      <input
        type={type}
        required={required}
        min={type === "number" ? (key === "warrantyMonths" ? 1 : 0) : undefined}
        max={key === "warrantyMonths" ? 600 : undefined}
        step={key === "purchasePrice" ? "0.01" : undefined}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </label>
  );

  return (
    <main className="app-container" dir="rtl">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">W</div>
          <div>
            <h1>Warranty Vault</h1>
            <p>إدارة منتجاتك ومشترياتك في مكان واحد</p>
          </div>
        </div>
        <div className="header-label">
          <span className="online-dot"></span>
          مساحة المنتجات
        </div>
      </header>

      <section className="page-heading">
        <div>
          <span className="eyebrow">نظرة عامة</span>
          <h2>لوحة التحكم</h2>
          <p>تابعي منتجاتك ومعلومات الشراء بسهولة.</p>
        </div>
      </section>

      {(expiringSoon.length > 0 || expired.length > 0) && (
        <section
          style={{
            background: "#fff8e6",
            border: "1px solid #f5d98b",
            borderRadius: 14,
            padding: "16px 20px",
            marginBottom: 20,
            color: "#1b2a4a",
          }}
        >
          <strong>🔔 تنبيهات الضمان</strong>
          {expiringSoon.length > 0 && (
            <p style={{ margin: "8px 0 0" }}>
              🟡 ينتهي خلال 30 يوم ({expiringSoon.length}):{" "}
              {expiringSoon.map((p) => p.name).join("، ")}
            </p>
          )}
          {expired.length > 0 && (
            <p style={{ margin: "8px 0 0" }}>
              🔴 منتهي ({expired.length}): {expired.map((p) => p.name).join("، ")}
            </p>
          )}
        </section>
      )}

      <section className="stats-grid">
        <article className="stat-card">
          <div className="stat-top">
            <span>إجمالي المنتجات</span>
            <div className="stat-icon blue">▦</div>
          </div>
          <strong>{products.length}</strong>
          <small>المنتجات المسجلة</small>
        </article>
        <article className="stat-card">
          <div className="stat-top">
            <span>عدد العلامات التجارية</span>
            <div className="stat-icon purple">◇</div>
          </div>
          <strong>{totalBrands}</strong>
          <small>علامات تجارية مختلفة</small>
        </article>
        <article className="stat-card">
          <div className="stat-top">
            <span>إجمالي المشتريات</span>
            <div className="stat-icon green">﷼</div>
          </div>
          <strong>{totalSpent.toLocaleString("en-US")}</strong>
          <small>القيمة الإجمالية بالريال السعودي</small>
        </article>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h3>{editingId === null ? "إضافة منتج جديد" : "تعديل المنتج"}</h3>
            <p>أدخلي معلومات المنتج ثم احفظيها.</p>
          </div>
          <span className="section-number">01</span>
        </div>

        <form onSubmit={save} className="product-form">
          {field("name", "اسم المنتج *", "text", true)}
          {field("brand", "العلامة التجارية", "text")}
          {field("purchaseDate", "تاريخ الشراء *", "date", true)}
          {field("purchasePrice", "السعر (ر.س)", "number")}
          {field("warrantyMonths", "مدة الضمان (بالأشهر)", "number")}
          <div className="form-actions">
            <button type="submit" disabled={saving}>
              {saving ? "جارٍ الحفظ..." : editingId === null ? "+ إضافة المنتج" : "حفظ التعديل"}
            </button>
            {editingId !== null && (
              <button type="button" onClick={resetForm}>
                إلغاء
              </button>
            )}
          </div>
        </form>

        {error && <div className="error-message">{error}</div>}
      </section>

      <section className="panel products-panel">
        <div className="section-heading">
          <div>
            <h3>المنتجات المسجلة</h3>
            <p>جميع المنتجات التي تمت إضافتها.</p>
          </div>
          <span className="count-badge">{products.length} منتج</span>
        </div>

        <div className="table-toolbar" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <div className="search-box">
            <span>⌕</span>
            <input
              type="search"
              placeholder="ابحثي عن منتج أو علامة تجارية..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="تصفية حسب الضمان"
            style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #dbe3f0", font: "inherit" }}
          >
            <option value="">كل الحالات</option>
            <option value="ساري">ساري</option>
            <option value="قريباً">ينتهي قريباً</option>
            <option value="منتهي">منتهي</option>
          </select>
          <Export products={filteredProducts} />
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>المنتج</th>
                <th>العلامة التجارية</th>
                <th>تاريخ الشراء</th>
                <th>الضمان</th>
                <th>السعر</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {loading || filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    {loading ? "جارٍ تحميل المنتجات..." : "لا توجد منتجات للعرض."}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-name">
                        <div className="product-avatar">
                          {product.name.charAt(0).toUpperCase()}
                        </div>
                        <strong>{product.name}</strong>
                        <Invoice product={product} onDone={load} />
                      </div>
                    </td>
                    <td>{product.brand || "—"}</td>
                    <td>{formatDate(product.purchaseDate)}</td>
                    <td>
                      {product.warranty ? (
                        <>
                          {warrantyStatus(product.warranty.expiryDate)}
                          <br />
                          <small>حتى {formatDate(product.warranty.expiryDate)}</small>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="price-cell">{formatPrice(product.purchasePrice)}</td>
                    <td>
                      <button type="button" onClick={() => startEdit(product)}>
                        تعديل
                      </button>{" "}
                      <button type="button" onClick={() => remove(product)}>
                        حذف
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          عرض {filteredProducts.length} من أصل {products.length} منتجات
        </div>
      </section>

      <footer className="app-footer">Warranty Vault · Product Management System</footer>
    </main>
  );
}