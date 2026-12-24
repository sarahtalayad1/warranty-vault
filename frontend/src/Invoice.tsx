import type { CSSProperties } from "react";

type Props = {
  product: { id: number; attachments?: { id: number }[] };
  onDone: () => void;
};

const chip: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "4px 10px",
  borderRadius: 999,
  border: "1px solid #dbe3f0",
  background: "#f5f8fd",
  fontSize: 12,
  whiteSpace: "nowrap",
};

export default function Invoice({ product, onDone }: Props) {
  async function upload(file: File) {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch(`/api/products/${product.id}/attachments`, {
      method: "POST",
      body,
    });
    if (res.ok) onDone();
    else alert("تعذر الرفع. الملف لازم PDF أو صورة وأقل من 5MB");
  }

  async function remove(id: number) {
    if (!window.confirm("هل تريدين حذف هذه الفاتورة؟")) return;
    const res = await fetch(`/api/attachments/${id}`, { method: "DELETE" });
    if (res.ok) onDone();
  else alert("تعذر الحذف، رقم الخطأ: " + res.status);
  }

  return (
    <span style={{ display: "inline-flex", gap: 6, flexWrap: "wrap" }}>
      {product.attachments?.map((a, i) => (
        <span key={a.id} style={chip}>
          <a
            href={`/api/attachments/${a.id}`}
            target="_blank"
            style={{ color: "#1b2a4a", textDecoration: "none" }}
          >
            📄 فاتورة {i + 1}
          </a>
          <button
            type="button"
            onClick={() => remove(a.id)}
            title="حذف الفاتورة"
            aria-label="حذف الفاتورة"
            style={{
              border: "none",
              background: "transparent",
              color: "#b42318",
              cursor: "pointer",
              padding: 0,
              fontSize: 14,
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </span>
      ))}
      <label style={{ ...chip, borderStyle: "dashed", color: "#2563eb", cursor: "pointer" }}>
        + رفع فاتورة
        <input
          type="file"
          hidden
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload(file);
            e.target.value = "";
          }}
        />
      </label>
    </span>
  );
}