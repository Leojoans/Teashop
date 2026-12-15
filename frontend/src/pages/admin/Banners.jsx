// D:\tea\frontend\src\pages\admin\Banners.jsx
import ImageCrud from "../../components/admin/ImageCrud";

export default function Banners() {
  return (
    <ImageCrud
      title="Banners"
      base="/banners"
      nameKey="title"
      imageRequired
      empty={{ title: "", subtitle: "", buttonText: "", buttonLink: "", displayOrder: 0, status: "active" }}
      fields={[
        ["title", "Title", "text"],
        ["subtitle", "Subtitle", "text"],
        ["buttonText", "Button text (optional)", "text"],
        ["buttonLink", "Button link (example: /categories or https://...)", "text"],
        ["displayOrder", "Display order (small number shows first)", "number"],
        ["status", "Status", "status"],
      ]}
    />
  );
}