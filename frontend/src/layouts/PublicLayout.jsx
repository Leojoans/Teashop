// D:\tea\frontend\src\layouts\PublicLayout.jsx  (REPLACES the previous file)
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import useScrollReveal from "../hooks/useScrollReveal";

export default function PublicLayout() {
  useScrollReveal(".section");
  return (
    <>
      <Navbar />
      <main className="page-main">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}