type Props = {
  products: {
    name: string;
    brand: string | null;
    purchaseDate: string;
    purchasePrice: string | null;
    warranty: { expiryDate: string } | null;
  }[];
};

export default function Export({ products }: Props) {
  function download() {
    const rows = [
      ["المنتج", "الماركة", "تاريخ الشراء", "السعر", "انتهاء الضمان"],
      ...products.map((p) => [
        p.name,
        p.brand ?? "",
        p.purchaseDate.slice(0, 10),
        p.purchasePrice ?? "",
        p.warranty?.expiryDate.slice(0, 10) ?? "",
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\r\n");

    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" })
    );
    link.download = "warranty-report.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <button
      type="button"
      onClick={download}
      style={{ padding: "10px 16px", borderRadius: 10, border: "1px solid #dbe3f0", background: "#eef3fb", font: "inherit", cursor: "pointer" }}
    >
      ⬇️ تصدير التقرير
    </button>
  );
}