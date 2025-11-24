import React from "react";
import Layout from "@/components/layout/Layout";
import AdminPanel from "@/components/AdminPanel/AdminPanel";

export default function AdminPage() {
  return (
    <Layout title="Admin - AI Interview Generator">
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-gray-700">Open the Admin Panel using the floating button in the bottom-right corner.</p>
        <AdminPanel />
      </div>
    </Layout>
  );
}