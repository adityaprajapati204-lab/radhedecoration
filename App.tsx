import { Route, Routes } from "react-router-dom";
import Home from "@/pages/Home";
import CategoryPage from "@/pages/Category";
import { LoginPage, SignupPage } from "@/pages/Login";
import AccountPage from "@/pages/Account";
import AdminPage from "@/pages/Admin";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/category/:slug" element={<CategoryPage />} />
      <Route path="/login/*" element={<LoginPage />} />
      <Route path="/signup/*" element={<SignupPage />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/admin/*" element={<AdminPage />} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
