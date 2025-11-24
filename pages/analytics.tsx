import React from "react";
import Layout from "@/components/layout/Layout";
import ScoreDashboard from "@/components/ScoreDashboard/ScoreDashboard";

export default function AnalyticsPage() {
  return (
    <Layout title="Analytics - AI Interview Generator">
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScoreDashboard />
        </div>
      </div>
    </Layout>
  );
}