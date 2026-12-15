// D:\tea\frontend\src\pages\admin\Categories.jsx
import ImageCrud from "../../components/admin/ImageCrud";

export default function Categories() {
  return (
    <ImageCrud
      title="Categories"
      base="/categories"
      nameKey="name"
      imageRequired={false}
      empty={{ name: "", description: "", displayOrder: 0, status: "active" }}
      fields={[
        ["name", "Category name", "text"],
        ["description", "Description", "textarea"],
        ["displayOrder", "Display order (small number shows first)", "number"],
        ["status", "Status", "status"],
      ]}
    />
  );
}