// D:\tea\frontend\src\pages\admin\Account.jsx
import { useAuth } from "../../context/AuthContext";
import ChangePasswordForm from "../../components/ChangePasswordForm";

export default function Account() {
  const { admin } = useAuth();
  return (
    <>
      <h2>My admin account</h2>
      <p>Logged in as {admin?.email}</p>
      <div className="crud-form" style={{ maxWidth: 460 }}>
        <ChangePasswordForm role="admin" />
      </div>
    </>
  );
}