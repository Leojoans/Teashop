
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div style={{ minHeight: "100vh", background: "#f5f6fa" }}>
      <header
        style={{
          background: "#ffffff",
          padding: "20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        }}
      >
        <h2 style={{ margin: 0, color: "#166534" }}>Tea Shop</h2>

        <button
          onClick={logout}
          style={{
            background: "#dc2626",
            color: "white",
            border: "none",
            padding: "10px 18px",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </header>

      <main style={{ padding: "24px" }}>
        <h1>Welcome, {user?.name || "Customer"}!</h1>

        <p>Welcome to your Tea Shop customer dashboard.</p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "20px",
            marginTop: "25px",
          }}
        >
          <div style={cardStyle}>
            <h3>Products</h3>
            <p>Explore our tea products.</p>
          </div>

          <div style={cardStyle}>
            <h3>My Orders</h3>
            <p>Track your orders.</p>
          </div>

          <div style={cardStyle}>
            <h3>My Profile</h3>
            <p>Manage your account.</p>
          </div>

          <div style={cardStyle}>
            <h3>Cart</h3>
            <p>View your shopping cart.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

const cardStyle = {
  background: "#ffffff",
  padding: "24px",
  borderRadius: "12px",
  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
};

export default Dashboard;
